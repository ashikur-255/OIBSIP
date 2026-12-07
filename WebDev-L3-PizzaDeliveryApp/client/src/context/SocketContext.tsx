import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { socketService } from '@/services';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  applySocketOrderCreated,
  applySocketOrderUpdate,
} from '@/features/orders/orderSlice';
import { setStockAlerts } from '@/features/inventory/inventorySlice';
import { useToast } from './ToastContext';
import { USE_MOCK_API } from '@/utils/constants';

interface SocketContextValue {
  connected: boolean;
  isMockRealtime: boolean;
}

const SocketContext = createContext<SocketContextValue>({
  connected: true,
  isMockRealtime: USE_MOCK_API,
});

export function SocketProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const { token, actor } = useAppSelector((s) => s.auth);
  const { showToast } = useToast();
  const [connected, setConnected] = useState(USE_MOCK_API);

  useEffect(() => {
    if (!token) {
      socketService.disconnect();
      setConnected(USE_MOCK_API);
      return;
    }

    socketService.connect(token);
    setConnected(true);

    const offCreated = socketService.on('order:created', (order) => {
      dispatch(applySocketOrderCreated(order));
      if (actor?.role === 'admin') {
        showToast({
          title: `New Order ${order.orderNumber}`,
          description: `${order.customerName} placed an order ($${order.totalAmount.toFixed(2)})`,
          variant: 'info',
        });
      }
    });

    const offStatus = socketService.on('order:statusUpdated', (order) => {
      dispatch(applySocketOrderUpdate(order));
      if (actor?.id === order.userId) {
        const statusMessages: Record<string, { title: string; description: string }> = {
          ORDER_RECEIVED: {
            title: `Order ${order.orderNumber} Received`,
            description: 'Your ticket is confirmed at our dough bench.',
          },
          IN_KITCHEN: {
            title: `Order ${order.orderNumber} In the Kitchen`,
            description: 'Hand-stretched and firing in our 850°F stone oven!',
          },
          SENT_TO_DELIVERY: {
            title: `Order ${order.orderNumber} Out for Delivery`,
            description: 'Piping hot and on the way with our courier!',
          },
          DELIVERED: {
            title: `Order ${order.orderNumber} Delivered!`,
            description: 'Enjoy your Paradise of Pizza order. Buon appetito!',
          },
          CANCELLED: {
            title: `Order ${order.orderNumber} Cancelled`,
            description: 'This order was cancelled before dispatch and stock was restored.',
          },
        };
        const msg = statusMessages[order.status] ?? {
          title: `Order ${order.orderNumber} Updated`,
          description: `Status is now ${order.status.replace(/_/g, ' ')}`,
        };
        showToast({
          title: msg.title,
          description: msg.description,
          variant: 'success',
        });
      }
    });

    const offLowStock = socketService.on('inventory:lowStock', (alerts) => {
      dispatch(setStockAlerts(alerts));
      if (actor?.role === 'admin' && alerts.length > 0) {
        showToast({
          title: `${alerts.length} Low-Stock Alert${alerts.length > 1 ? 's' : ''}`,
          description: `${alerts[0].name} is at ${alerts[0].currentStock} units`,
          variant: 'warning',
        });
      }
    });

    return () => {
      offCreated();
      offStatus();
      offLowStock();
    };
  }, [token, actor?.id, actor?.role, dispatch, showToast]);

  return (
    <SocketContext.Provider value={{ connected, isMockRealtime: USE_MOCK_API }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocketContext(): SocketContextValue {
  return useContext(SocketContext);
}
