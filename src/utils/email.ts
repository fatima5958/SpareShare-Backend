import nodemailer from "nodemailer";
import { ENV } from "../config/env";
import { logger } from "./logger";

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}): Promise<boolean> {
  const host = ENV.EMAIL_HOST;
  const port = ENV.EMAIL_PORT ? parseInt(ENV.EMAIL_PORT, 10) : 587;
  const user = ENV.EMAIL_USER;
  const pass = ENV.EMAIL_PASS;
  const from = ENV.EMAIL_FROM || '"SpareShare Team" <noreply@sharespare.com>';

  // Fallback to console if SMTP env variables are missing
  if (!host || !user || !pass) {
    logger.warn(
      `SMTP email environment variables are missing (EMAIL_HOST: ${host ? "configured" : "missing"}, EMAIL_USER: ${user ? "configured" : "missing"}, EMAIL_PASS: ${pass ? "configured" : "missing"}). Falling back to console logging.`
    );
    return false;
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465, // true for 465, false for other ports
      auth: {
        user,
        pass,
      },
      // Force IPv4 to avoid ENETUNREACH on IPv6-unconfigured networks
      family: 4,
    } as any);

    await transporter.sendMail({
      from,
      to,
      subject,
      html,
    });

    logger.info(`Email successfully sent to ${to}`);
    return true;
  } catch (error) {
    logger.error(`Error sending email to ${to}:`, error);
    return false;
  }
}

export async function sendVerificationEmail(email: string, code: string): Promise<boolean> {
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 12px; background-color: #ffffff;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h2 style="color: #059669; margin: 0;">SpareShare</h2>
        <p style="color: #6b7280; font-size: 14px; margin: 5px 0 0 0;">Community Share & Care</p>
      </div>
      <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
      <h3 style="color: #111827;">Verify Your Email Address</h3>
      <p style="color: #374151; line-height: 1.5;">
        Thank you for registering on SpareShare! To activate your account and start sharing or claiming items, please use the following 6-digit verification code:
      </p>
      <div style="text-align: center; margin: 30px 0;">
        <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #059669; padding: 10px 20px; background-color: #f0fdf4; border-radius: 8px; border: 1px dashed #059669; display: inline-block;">
          ${code}
        </span>
      </div>
      <p style="color: #ef4444; font-size: 13px; margin-top: 20px;">
        Note: This verification code is valid for 1 hour. Do not share this code with anyone.
      </p>
      <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
      <p style="color: #9ca3af; font-size: 12px; text-align: center; margin: 0;">
        &copy; 2026 SpareShare. All rights reserved.
      </p>
    </div>
  `;

  return sendEmail({
    to: email,
    subject: "Verify Your SpareShare Account",
    html: htmlContent,
  });
}
