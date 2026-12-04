import { getMailer } from '../config/mailer';
import { env, isSmtpConfigured } from '../config/env';

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

export const sendEmail = async ({ to, subject, html }: SendEmailOptions): Promise<{ sent: boolean; mode: 'smtp' | 'log' }> => {
  const transporter = getMailer();
  if (!isSmtpConfigured || !transporter) {
    if (!env.isProd) {
      console.info(`[Email Preview - SMTP not configured] To: ${to} | Subject: ${subject}`);
    }
    return { sent: false, mode: 'log' };
  }

  try {
    await transporter.sendMail({
      from: env.emailFrom,
      to,
      subject,
      html,
    });
    return { sent: true, mode: 'smtp' };
  } catch (error) {
    console.error('Failed to send email:', error);
    return { sent: false, mode: 'log' };
  }
};

export const bookingConfirmationTemplate = (params: {
  companyName: string;
  customerName: string;
  bookingRef: string;
  packageTitle: string;
  travelDate: string;
  travelers: string;
  totalAmount: string;
  status: string;
}) => `
  <div style="font-family: 'Inter', Arial, sans-serif; background:#F8F6F2; padding:32px; color:#152232;">
    <div style="max-width:600px; margin:0 auto; background:#FFFFFF; border:1px solid #E5E2DC; border-radius:12px; overflow:hidden;">
      <div style="background:#112A46; color:#FFFFFF; padding:24px 28px;">
        <h1 style="margin:0; font-size:22px; font-weight:600;">${params.companyName}</h1>
        <p style="margin:6px 0 0; color:#C8A46B; font-size:13px;">Booking Reference: ${params.bookingRef}</p>
      </div>
      <div style="padding:28px;">
        <p style="margin-top:0;">Dear ${params.customerName},</p>
        <p style="line-height:1.6;">Thank you for choosing <strong>${params.companyName}</strong>. We have received your travel booking request and our concierge team is reviewing every detail.</p>
        <div style="background:#F8F6F2; border:1px solid #E5E2DC; border-radius:8px; padding:16px; margin:20px 0;">
          <p style="margin:4px 0;"><strong>Tour Package:</strong> ${params.packageTitle}</p>
          <p style="margin:4px 0;"><strong>Travel Date:</strong> ${params.travelDate}</p>
          <p style="margin:4px 0;"><strong>Travelers:</strong> ${params.travelers}</p>
          <p style="margin:4px 0;"><strong>Total Estimated Value:</strong> ${params.totalAmount}</p>
          <p style="margin:4px 0;"><strong>Current Status:</strong> <span style="text-transform:capitalize;">${params.status}</span></p>
        </div>
        <p style="color:#64707D; font-size:13px; line-height:1.6;">You can track your booking status and download your official confirmation from your customer dashboard at any time.</p>
      </div>
      <div style="background:#F8F6F2; border-top:1px solid #E5E2DC; padding:16px 28px; font-size:12px; color:#64707D;">
        Warm regards,<br/>The ${params.companyName} Concierge Team
      </div>
    </div>
  </div>
`;

export const passwordResetTemplate = (params: {
  companyName: string;
  name: string;
  resetUrl: string;
  expiresMinutes: number;
}) => `
  <div style="font-family: 'Inter', Arial, sans-serif; background:#F8F6F2; padding:32px; color:#152232;">
    <div style="max-width:560px; margin:0 auto; background:#FFFFFF; border:1px solid #E5E2DC; border-radius:12px; overflow:hidden;">
      <div style="background:#112A46; color:#FFFFFF; padding:24px 28px;">
        <h2 style="margin:0; font-size:20px;">${params.companyName} — Password Reset</h2>
      </div>
      <div style="padding:28px;">
        <p>Hello ${params.name},</p>
        <p>We received a request to reset your account password. Click the button below to choose a new password. This link expires in ${params.expiresMinutes} minutes.</p>
        <div style="margin:24px 0;">
          <a href="${params.resetUrl}" style="display:inline-block; background:#112A46; color:#FFFFFF; text-decoration:none; padding:12px 24px; border-radius:8px; font-weight:600;">Reset Password</a>
        </div>
        <p style="font-size:12px; color:#64707D;">If you did not request this change, you can safely ignore this email.</p>
      </div>
    </div>
  </div>
`;
