import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

const candidateEnvPaths = [
  path.resolve(__dirname, '../../.env'),
  path.resolve(__dirname, '../../../.env'),
  path.resolve(process.cwd(), '.env'),
  path.resolve(process.cwd(), 'server/.env'),
];

const foundEnvPath = candidateEnvPaths.find((p) => fs.existsSync(p));
if (foundEnvPath) {
  dotenv.config({ path: foundEnvPath });
} else {
  dotenv.config();
}

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  PORT: Number(process.env.PORT ?? 5000),
  MONGO_URI: process.env.MONGO_URI ?? 'mongodb://127.0.0.1:27017/forno_slice_pizza',
  CLIENT_URL: process.env.CLIENT_URL ?? 'http://localhost:5173',
  JWT_SECRET: process.env.JWT_SECRET ?? 'dev-secret-change-in-production-min-32-chars',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN ?? '7d',
  SMTP_HOST: process.env.SMTP_HOST ?? '',
  SMTP_PORT: Number(process.env.SMTP_PORT ?? 587),
  SMTP_USER: process.env.SMTP_USER ?? '',
  SMTP_PASS: process.env.SMTP_PASS ?? '',
  EMAIL_FROM: process.env.EMAIL_FROM ?? 'Forno & Slice <no-reply@fornoslice.com>',
  ADMIN_ALERT_EMAIL: process.env.ADMIN_ALERT_EMAIL ?? 'admin@fornoslice.com',
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID ?? '',
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET ?? '',
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID ?? '',
  LOW_STOCK_THRESHOLD_DEFAULT: Number(process.env.LOW_STOCK_THRESHOLD_DEFAULT ?? 20),
  INVENTORY_JOB_INTERVAL_MS: Number(process.env.INVENTORY_JOB_INTERVAL_MS ?? 300000),
  AUTO_SEED_DEMO_DATA: (process.env.AUTO_SEED_DEMO_DATA ?? 'true').toLowerCase() !== 'false',
} as const;
