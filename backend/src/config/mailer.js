import nodemailer from 'nodemailer';
import { env } from './env.js';
import logger from './logger.js';

let transporter = null;

function getTransporter() {
  if (!env.SMTP_HOST || !env.SMTP_USER) {
    logger.warn('SMTP not configured — emails will be skipped');
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host:   env.SMTP_HOST,
      port:   parseInt(env.SMTP_PORT),
      secure: parseInt(env.SMTP_PORT) === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

export async function sendEmail({ to, subject, html, text }) {
  const t = getTransporter();
  if (!t) return;

  try {
    await t.sendMail({ from: env.FROM_EMAIL, to, subject, html, text });
    logger.info(`Email sent to ${to}: ${subject}`);
  } catch (err) {
    logger.error(`Email failed to ${to}:`, err.message);
  }
}

export const emailTemplates = {
  passwordReset: (name, link) => ({
    subject: 'Reset Your Password',
    html: `
      <h2>Hello ${name},</h2>
      <p>You requested a password reset. Click the link below (valid 1 hour):</p>
      <a href="${link}" style="background:#4F46E5;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;">
        Reset Password
      </a>
      <p>If you didn't request this, ignore this email.</p>
    `,
  }),

  welcomeEmail: (name) => ({
    subject: 'Welcome!',
    html: `<h2>Welcome, ${name}!</h2><p>Your account has been created successfully.</p>`,
  }),
};
