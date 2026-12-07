import http from 'node:http';
import { createApp } from './app';
import { connectDatabase, disconnectDatabase, env } from './config';
import { seedDatabaseIfEmpty } from './config/seed';
import { startInventoryMonitorJob, stopInventoryMonitorJob } from './jobs';
import { initSocketServer } from './sockets';
import { logger } from './utils/logger';

async function bootstrap() {
  await connectDatabase();

  if (env.AUTO_SEED_DEMO_DATA) {
    await seedDatabaseIfEmpty();
  }

  const app = createApp();
  const httpServer = http.createServer(app);
  initSocketServer(httpServer);

  startInventoryMonitorJob();

  httpServer.listen(env.PORT, () => {
    logger.info(`Forno & Slice API listening on http://localhost:${env.PORT}/api/v1`);
    logger.info(`Swagger UI Docs ready at http://localhost:${env.PORT}/api/v1/docs`);
  });

  const shutdown = async (signal: string) => {
    logger.info(`Received ${signal}; shutting down gracefully...`);
    stopInventoryMonitorJob();
    httpServer.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  logger.error('Failed to start server', err);
  process.exit(1);
});
