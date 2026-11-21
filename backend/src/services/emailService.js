const nodemailer = require('nodemailer');
const config = require('../config/env');
const logger = require('../utils/logger');

let transporter = null;

const createTransporter = async () => {
  if (transporter) return transporter;

  // If real SMTP credentials are provided
  if (
    config.email.user &&
    config.email.pass &&
    !config.email.user.includes('demo_user')
  ) {
    transporter = nodemailer.createTransport({
      host: config.email.host,
      port: config.email.port,
      secure: config.email.port === 465,
      auth: {
        user: config.email.user,
        pass: config.email.pass,
      },
    });
    logger.info(`[EmailService] Configured with SMTP host: ${config.email.host}`);
  } else {
    // Development fallback using Ethereal test transporter
    try {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      logger.info(`[EmailService] SMTP credentials not set. Using Ethereal simulated test inbox: ${testAccount.user}`);
    } catch (err) {
      logger.warn(`[EmailService] Could not connect to test mail provider: ${err.message}. Emails will be logged to console.`);
      transporter = {
        sendMail: async (options) => {
          logger.info(`[EmailService - Mock Dispatch] To: ${options.to} | Subject: ${options.subject}`);
          return { messageId: `mock_${Date.now()}` };
        },
      };
    }
  }

  return transporter;
};

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const client = await createTransporter();
    const mailOptions = {
      from: config.email.from,
      to,
      subject,
      text: text || html.replace(/<[^>]*>?/gm, ''),
      html,
    };

    const info = await client.sendMail(mailOptions);
    logger.info(`[EmailService] Email sent successfully to ${to}. MessageId: ${info.messageId}`);
    if (nodemailer.getTestMessageUrl && info) {
      const previewUrl = nodemailer.getTestMessageUrl(info);
      if (previewUrl) {
        logger.info(`[EmailService] Preview simulated email at: ${previewUrl}`);
      }
    }
    return info;
  } catch (error) {
    logger.error(`[EmailService] Error dispatching email to ${to}:`, error.message);
    return null;
  }
};

const sendVerificationEmail = async (user, token) => {
  const verifyUrl = `${config.frontendUrl}/verify-email?token=${token}&email=${encodeURIComponent(user.email)}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #2563eb;">Welcome to AI Job Portal, ${user.name}!</h2>
      <p>Thank you for creating an account on our intelligent recruitment platform. Please verify your email address to unlock all platform features.</p>
      <div style="margin: 25px 0;">
        <a href="${verifyUrl}" style="background-color: #2563eb; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; display: inline-block;">Verify Email Address</a>
      </div>
      <p style="color: #64748b; font-size: 14px;">Or copy and paste this link in your browser:</p>
      <p style="color: #2563eb; font-size: 13px; word-break: break-all;">${verifyUrl}</p>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="color: #94a3b8; font-size: 12px;">This verification link will expire in 24 hours. If you did not create this account, please ignore this email.</p>
    </div>
  `;
  return sendEmail({ to: user.email, subject: 'Verify Your AI Job Portal Account', html });
};

const sendPasswordResetEmail = async (user, token) => {
  const resetUrl = `${config.frontendUrl}/reset-password?token=${token}&email=${encodeURIComponent(user.email)}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #2563eb;">Password Reset Request</h2>
      <p>Hello ${user.name}, we received a request to reset your password for your AI Job Portal account.</p>
      <div style="margin: 25px 0;">
        <a href="${resetUrl}" style="background-color: #dc2626; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; display: inline-block;">Reset Password</a>
      </div>
      <p style="color: #64748b; font-size: 14px;">Or copy and paste this link in your browser:</p>
      <p style="color: #2563eb; font-size: 13px; word-break: break-all;">${resetUrl}</p>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="color: #94a3b8; font-size: 12px;">This reset link will expire in 1 hour. If you did not request a password reset, please secure your account immediately.</p>
    </div>
  `;
  return sendEmail({ to: user.email, subject: 'Password Reset Instructions - AI Job Portal', html });
};

module.exports = {
  sendEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
};
