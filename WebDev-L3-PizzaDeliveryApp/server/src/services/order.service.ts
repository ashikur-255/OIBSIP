import mongoose from 'mongoose';
import { Inventory } from '../models/Inventory';
import { Order, type IOrderItemSnapshot } from '../models/Order';
import { Payment } from '../models/Payment';
import { Pizza } from '../models/Pizza';
import { AppError } from '../utils/appError';
import { calculateOrderTotals, calculateSizePrice } from '../utils/pricing';
import { buildLowStockAlerts } from './inventory.service';
import { emailService } from './email.service';
import { emitLowStockAlerts, emitOrderCreated, emitOrderStatusUpdated } from '../sockets';
import type { OrderStatus, PizzaSize } from '../types';

interface IncomingCartItem {
  id: string;
  type: 'SIGNATURE' | 'CUSTOM';
  pizzaId?: string;
  name: string;
  size: PizzaSize;
  unitPrice: number;
  quantity: number;
  customConfig?: {
    size: PizzaSize;
    baseId: string;
    sauceId: string;
    cheeseId: string;
    veggieIds: string[];
    meatIds: string[];
    notes?: string;
  };
  customSummary?: {
    baseName: string;
    sauceName: string;
    cheeseName: string;
    toppingNames: string[];
  };
}

export const orderService = {
  async createOrder(
    actor: { sub: string; name: string; email: string },
    payload: {
      items: IncomingCartItem[];
      deliveryAddress: {
        fullName: string;
        phone: string;
        street: string;
        apartment?: string;
        city: string;
        state: string;
        zipCode: string;
        deliveryInstructions?: string;
      };
      promoCode?: string;
      paymentId: string;
    }
  ) {
    if (!payload.items.length) {
      throw new AppError('Cannot place an order with an empty cart.', 400);
    }

    const payment = await Payment.findOne({ _id: payload.paymentId, userId: actor.sub });
    if (!payment || payment.status === 'FAILED') {
      throw new AppError('Valid payment authorization is required to place an order.', 400);
    }

    const snapshots: IOrderItemSnapshot[] = [];
    const deductionCounts = new Map<string, number>();

    for (const item of payload.items) {
      let verifiedUnitPrice = item.unitPrice;
      let resolvedName = item.name;
      let customSummary = item.customSummary;

      if (item.type === 'SIGNATURE') {
        const pizza =
          item.pizzaId && mongoose.isValidObjectId(item.pizzaId)
            ? await Pizza.findById(item.pizzaId)
            : await Pizza.findOne({ name: item.name });
        if (!pizza || !pizza.isAvailable) {
          throw new AppError(`Pizza "${item.name}" is currently unavailable.`, 400);
        }
        verifiedUnitPrice = calculateSizePrice(pizza.basePrice, item.size);
        resolvedName = pizza.name;

        // Deduct 1 portion each of primary base/sauce/cheese if in stock
        const [base, sauce, cheese] = await Promise.all([
          Inventory.findOne({ category: 'BASE', stock: { $gte: item.quantity } }),
          Inventory.findOne({ category: 'SAUCE', stock: { $gte: item.quantity } }),
          Inventory.findOne({ category: 'CHEESE', stock: { $gte: item.quantity } }),
        ]);
        [base, sauce, cheese].forEach((ing) => {
          if (ing) {
            deductionCounts.set(ing.id, (deductionCounts.get(ing.id) ?? 0) + item.quantity);
          }
        });
      } else if (item.type === 'CUSTOM' && item.customConfig) {
        const ids = [
          item.customConfig.baseId,
          item.customConfig.sauceId,
          item.customConfig.cheeseId,
          ...item.customConfig.veggieIds,
          ...item.customConfig.meatIds,
        ].filter((id) => mongoose.isValidObjectId(id));

        if (ids.length < 3) {
          throw new AppError(
            'Your custom pizza contains outdated items. Please remove it and rebuild in Pizza Studio.',
            400
          );
        }

        const ingredients = await Inventory.find({ _id: { $in: ids } });
        const byId = new Map(ingredients.map((i) => [i.id, i]));

        for (const id of ids) {
          const ing = byId.get(id);
          if (!ing) throw new AppError(`Ingredient ${id} not found.`, 400);
          const needed = (deductionCounts.get(id) ?? 0) + item.quantity;
          if (ing.stock < needed) {
            throw new AppError(`Insufficient stock for "${ing.name}".`, 400);
          }
          deductionCounts.set(id, needed);
        }

        const base = byId.get(item.customConfig.baseId)!;
        const sauce = byId.get(item.customConfig.sauceId)!;
        const cheese = byId.get(item.customConfig.cheeseId)!;
        const toppings = [...item.customConfig.veggieIds, ...item.customConfig.meatIds].map(
          (id) => byId.get(id)!
        );

        const rawSum =
          base.retailPrice +
          sauce.retailPrice +
          cheese.retailPrice +
          toppings.reduce((acc, t) => acc + t.retailPrice, 0) +
          3.5;

        verifiedUnitPrice = calculateSizePrice(rawSum, item.size);
        customSummary = {
          baseName: base.name,
          sauceName: sauce.name,
          cheeseName: cheese.name,
          toppingNames: toppings.map((t) => t.name),
        };
      }

      snapshots.push({
        id: item.id,
        type: item.type,
        pizzaId: item.pizzaId,
        name: resolvedName,
        size: item.size,
        quantity: item.quantity,
        unitPrice: verifiedUnitPrice,
        totalPrice: Number((verifiedUnitPrice * item.quantity).toFixed(2)),
        customConfig: item.customConfig,
        customSummary,
      });
    }

    // Apply stock deductions
    await Promise.all(
      Array.from(deductionCounts.entries()).map(([ingId, qty]) =>
        Inventory.findByIdAndUpdate(ingId, { $inc: { stock: -qty } })
      )
    );

    const totals = calculateOrderTotals(
      snapshots.map((s) => s.totalPrice),
      payload.promoCode
    );

    const orderCount = await Order.countDocuments();
    const orderNumber = `FS-${1044 + orderCount}`;

    const created = await Order.create({
      orderNumber,
      userId: actor.sub,
      customerName: payload.deliveryAddress.fullName || actor.name,
      customerEmail: actor.email,
      items: snapshots,
      deliveryAddress: payload.deliveryAddress,
      ...totals,
      promoCode: payload.promoCode?.trim().toUpperCase() || undefined,
      status: 'ORDER_RECEIVED',
      paymentId: payment.id,
      paymentStatus: payment.method === 'CASH_ON_DELIVERY' ? 'PENDING' : 'PAID',
      estimatedDeliveryMinutes: 28,
      deductedIngredients: Array.from(deductionCounts.entries()).map(
        ([ingredientId, quantity]) => ({ ingredientId, quantity })
      ),
      timeline: [
        {
          status: 'ORDER_RECEIVED',
          timestamp: new Date(),
          note: 'Order received and confirmed by Forno & Slice kitchen',
        },
      ],
    });

    payment.orderId = created.id;
    await payment.save();

    const allInventory = await Inventory.find();
    const alerts = buildLowStockAlerts(allInventory);

    const orderJson = created.toJSON();
    emitOrderCreated(orderJson as { id: string; [key: string]: unknown });

    if (alerts.length > 0) {
      emitLowStockAlerts(alerts);
      void emailService.sendLowStockAlertEmail(alerts);
    }

    return { order: orderJson, alerts };
  },

  async getMyOrders(userId: string) {
    const orders = await Order.find({ userId }).sort({ createdAt: -1 });
    return orders.map((o) => o.toJSON());
  },

  async getOrderById(orderId: string, actor: { sub: string; role: 'user' | 'admin' }) {
    const order = await Order.findById(orderId);
    if (!order) throw new AppError('Order not found', 404);
    if (actor.role !== 'admin' && order.userId !== actor.sub) {
      throw new AppError('You do not have permission to view this order.', 403);
    }
    return order.toJSON();
  },

  async getAllOrders(status?: OrderStatus) {
    const query = status ? { status } : {};
    const orders = await Order.find(query).sort({ createdAt: -1 });
    return orders.map((o) => o.toJSON());
  },

  async cancelOrder(
    orderId: string,
    actor: { sub: string; role: 'user' | 'admin' },
    reason?: string
  ) {
    const order = await Order.findById(orderId);
    if (!order) throw new AppError('Order not found', 404);

    if (actor.role !== 'admin' && order.userId !== actor.sub) {
      throw new AppError('You do not have permission to cancel this order.', 403);
    }

    if (
      order.status === 'SENT_TO_DELIVERY' ||
      order.status === 'DELIVERED' ||
      order.status === 'CANCELLED'
    ) {
      throw new AppError(
        'Orders cannot be cancelled once sent to delivery or delivered.',
        400
      );
    }

    // Restore previously deducted stock
    if (order.deductedIngredients && order.deductedIngredients.length > 0) {
      await Promise.all(
        order.deductedIngredients.map((entry) =>
          Inventory.findByIdAndUpdate(entry.ingredientId, {
            $inc: { stock: entry.quantity },
          })
        )
      );
    }

    order.status = 'CANCELLED';
    order.estimatedDeliveryMinutes = 0;
    if (order.paymentStatus === 'PAID') {
      order.paymentStatus = 'REFUNDED';
    }
    order.timeline.push({
      status: 'CANCELLED',
      timestamp: new Date(),
      note:
        reason ||
        (actor.role === 'admin' ? 'Cancelled by kitchen admin' : 'Cancelled by customer'),
    });

    await order.save();
    const orderJson = order.toJSON();
    emitOrderStatusUpdated(
      orderJson as { id: string; userId: string; [key: string]: unknown }
    );

    const allInventory = await Inventory.find();
    const alerts = buildLowStockAlerts(allInventory);
    emitLowStockAlerts(alerts);

    return orderJson;
  },

  async updateOrderStatus(orderId: string, status: OrderStatus, note?: string) {
    if (status === 'CANCELLED') {
      return this.cancelOrder(orderId, { sub: 'admin', role: 'admin' }, note);
    }

    const order = await Order.findById(orderId);
    if (!order) throw new AppError('Order not found', 404);
    if (order.status === 'CANCELLED') {
      throw new AppError('Cancelled orders cannot be transitioned.', 400);
    }

    order.status = status;
    if (status === 'DELIVERED') {
      order.estimatedDeliveryMinutes = 0;
      order.paymentStatus = 'PAID';
    } else if (status === 'SENT_TO_DELIVERY') {
      order.estimatedDeliveryMinutes = 12;
    } else if (status === 'IN_KITCHEN') {
      order.estimatedDeliveryMinutes = 22;
    }

    if (!order.timeline.some((t) => t.status === status)) {
      order.timeline.push({
        status,
        timestamp: new Date(),
        note,
      });
    }

    await order.save();
    const orderJson = order.toJSON();
    emitOrderStatusUpdated(
      orderJson as { id: string; userId: string; [key: string]: unknown }
    );
    return orderJson;
  },
};
