import type { Server as HttpServer } from 'node:http';
import { Server, type Socket } from 'socket.io';
import { env } from '../config/env';
import { verifyJwt } from '../utils/jwt';
import { logger } from '../utils/logger';
import type { JwtPayload, StockAlert } from '../types';

let ioInstance: Server | null = null;

interface AuthedSocket extends Socket {
  actor?: JwtPayload;
}

export function initSocketServer(httpServer: HttpServer): Server {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: env.CLIENT_URL,
      credentials: true,
    },
  });

  ioInstance.use((socket: AuthedSocket, next) => {
    const token =
      (socket.handshake.auth?.token as string | undefined) ||
      socket.handshake.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return next();
    }

    try {
      socket.actor = verifyJwt(token);
      next();
    } catch {
      next(new Error('Invalid socket authentication token'));
    }
  });

  ioInstance.on('connection', (socket: AuthedSocket) => {
    if (socket.actor) {
      if (socket.actor.role === 'admin') {
        socket.join('admins');
      } else {
        socket.join(`user:${socket.actor.sub}`);
      }
      logger.info(`Socket connected: ${socket.id} (${socket.actor.role}:${socket.actor.sub})`);
    } else {
      logger.info(`Anonymous socket connected: ${socket.id}`);
    }

    socket.on('order:subscribe', (orderId: string) => {
      if (orderId) {
        socket.join(`order:${orderId}`);
      }
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });

  return ioInstance;
}

export function getSocketServer(): Server | null {
  return ioInstance;
}

export function emitOrderCreated(order: { id: string; [key: string]: unknown }): void {
  ioInstance?.to('admins').emit('order:created', order);
}

export function emitOrderStatusUpdated(order: {
  id: string;
  userId: string;
  [key: string]: unknown;
}): void {
  ioInstance?.to(`user:${order.userId}`).emit('order:statusUpdated', order);
  ioInstance?.to(`order:${order.id}`).emit('order:statusUpdated', order);
  ioInstance?.to('admins').emit('order:statusUpdated', order);
}

export function emitLowStockAlerts(alerts: StockAlert[]): void {
  if (alerts.length > 0) {
    ioInstance?.to('admins').emit('inventory:lowStock', alerts);
  }
}
