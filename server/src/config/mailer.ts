import nodemailer, { Transporter } from 'nodemailer';
import { env, isSmtpConfigured } from './env';

let transporter: Transporter | null = null;

if (isSmtpConfigured) {
  transporter = nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpSecure,
    auth: {
      user: env.smtpUser,
      pass: env.smtpPass,
    },
  });
}

export const getMailer = (): Transporter | null => transporter;
