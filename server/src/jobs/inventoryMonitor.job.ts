import { env } from '../config/env';
import { emailService, inventoryService } from '../services';
import { emitLowStockAlerts } from '../sockets';
import { logger } from '../utils/logger';

let timer: NodeJS.Timeout | null = null;

export function startInventoryMonitorJob(): void {
  if (timer) return;

  const runCheck = async () => {
    try {
      const alerts = await inventoryService.getLowStockAlerts();
      if (alerts.length > 0) {
        emitLowStockAlerts(alerts);
        await emailService.sendLowStockAlertEmail(alerts);
      }
    } catch (err) {
      logger.error('Inventory monitor job failed', err);
    }
  };

  timer = setInterval(runCheck, env.INVENTORY_JOB_INTERVAL_MS);
  logger.info(`Inventory monitor job scheduled every ${env.INVENTORY_JOB_INTERVAL_MS}ms`);
}

export function stopInventoryMonitorJob(): void {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}
