import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '../config/env';
import { logger } from '../utils/logger';
import type { StockAlert } from '../types';

function createTransporter(): Transporter {
  if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS) {
    return nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }

  return nodemailer.createTransport({
    jsonTransport: true,
  });
}

const transporter = createTransporter();

export const emailService = {
  async sendVerificationEmail(to: string, name: string, token: string): Promise<void> {
    const verifyUrl = `${env.CLIENT_URL}/verify-email/${token}`;
    const info = await transporter.sendMail({
      from: env.EMAIL_FROM,
      to,
      subject: 'Verify your Forno & Slice account',
      html: `
        <h2>Welcome to Forno & Slice, ${name}!</h2>
        <p>Please verify your email address by clicking the link below:</p>
        <p><a href="${verifyUrl}">${verifyUrl}</a></p>
      `,
    });
    logger.info(`Verification email dispatched to ${to}`, { messageId: info.messageId });
  },

  async sendPasswordResetEmail(to: string, name: string, token: string): Promise<void> {
    const resetUrl = `${env.CLIENT_URL}/reset-password/${token}`;
    const info = await transporter.sendMail({
      from: env.EMAIL_FROM,
      to,
      subject: 'Reset your Forno & Slice password',
      html: `
        <h2>Hi ${name},</h2>
        <p>Use the link below to reset your password (valid for 1 hour):</p>
        <p><a href="${resetUrl}">${resetUrl}</a></p>
      `,
    });
    logger.info(`Password reset email dispatched to ${to}`, { messageId: info.messageId });
  },

  async sendLowStockAlertEmail(alerts: StockAlert[]): Promise<void> {
    if (alerts.length === 0) return;

    const rows = alerts
      .map(
        (a) =>
          `<li><strong>${a.name}</strong> (${a.category}): ${a.currentStock} left (min threshold: ${a.threshold}) [${a.severity}]</li>`
      )
      .join('');

    const info = await transporter.sendMail({
      from: env.EMAIL_FROM,
      to: env.ADMIN_ALERT_EMAIL,
      subject: `[Forno & Slice Alert] ${alerts.length} Ingredient(s) Low on Stock`,
      html: `
        <h2>Kitchen Inventory Low-Stock Alert</h2>
        <p>The following ingredients have fallen below their configured threshold:</p>
        <ul>${rows}</ul>
      `,
    });
    logger.warn(`Low-stock alert email sent to ${env.ADMIN_ALERT_EMAIL}`, {
      count: alerts.length,
      messageId: info.messageId,
    });
  },
};
