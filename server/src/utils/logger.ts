export const logger = {
  info(message: string, meta?: unknown) {
    const time = new Date().toISOString();
    if (meta !== undefined) {
      console.log(`[${time}] INFO: ${message}`, meta);
    } else {
      console.log(`[${time}] INFO: ${message}`);
    }
  },
  warn(message: string, meta?: unknown) {
    const time = new Date().toISOString();
    if (meta !== undefined) {
      console.warn(`[${time}] WARN: ${message}`, meta);
    } else {
      console.warn(`[${time}] WARN: ${message}`);
    }
  },
  error(message: string, meta?: unknown) {
    const time = new Date().toISOString();
    if (meta !== undefined) {
      console.error(`[${time}] ERROR: ${message}`, meta);
    } else {
      console.error(`[${time}] ERROR: ${message}`);
    }
  },
};
