import { io, type Socket } from 'socket.io-client';
import { SOCKET_URL, USE_MOCK_API } from '@/utils/constants';
import type { Order, StockAlert } from '@/types';

type SocketEventMap = {
  'order:created': (order: Order) => void;
  'order:statusUpdated': (order: Order) => void;
  'inventory:lowStock': (alerts: StockAlert[]) => void;
};

type EventKey = keyof SocketEventMap;

class SocketService {
  private socket: Socket | null = null;
  private listeners: { [K in EventKey]: Set<SocketEventMap[K]> } = {
    'order:created': new Set(),
    'order:statusUpdated': new Set(),
    'inventory:lowStock': new Set(),
  };

  connect(token?: string | null): void {
    if (USE_MOCK_API) {
      return;
    }
    if (this.socket?.connected) return;

    this.socket = io(SOCKET_URL, {
      auth: token ? { token } : undefined,
      transports: ['websocket', 'polling'],
    });

    this.socket.on('order:created', (order: Order) => {
      this.emitLocal('order:created', order);
    });
    this.socket.on('order:statusUpdated', (order: Order) => {
      this.emitLocal('order:statusUpdated', order);
    });
    this.socket.on('inventory:lowStock', (alerts: StockAlert[]) => {
      this.emitLocal('inventory:lowStock', alerts);
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  on<K extends EventKey>(event: K, handler: SocketEventMap[K]): () => void {
    this.listeners[event].add(handler);
    return () => {
      this.listeners[event].delete(handler);
    };
  }

  emitLocal<K extends EventKey>(event: K, payload: Parameters<SocketEventMap[K]>[0]): void {
    this.listeners[event].forEach((handler) => {
      (handler as (arg: Parameters<SocketEventMap[K]>[0]) => void)(payload);
    });
  }
}

export const socketService = new SocketService();
