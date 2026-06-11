import crypto from 'crypto';
import db from '../config/db.js';
import { sendMail } from './notification.service.js';

export const generateOtp = () => crypto.randomInt(100000, 999999).toString();

export const createOtp = async (email) => {
  const otpCode = generateOtp();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await db.query(
    'UPDATE email_otps SET expires_at = NOW() WHERE email = ? AND is_verified = FALSE',
    [email.toLowerCase().trim()]
  );

  await db.query(
    'INSERT INTO email_otps (email, otp_code, expires_at) VALUES (?, ?, ?)',
    [email.toLowerCase().trim(), otpCode, expiresAt]
  );

  return otpCode;
};

export const verifyOtp = async (email, otpCode) => {
  const normalizedEmail = email.toLowerCase().trim();
  const normalizedOtp = String(otpCode).trim();

  const [rows] = await db.query(
    'SELECT * FROM email_otps WHERE email = ? AND otp_code = ? AND is_verified = FALSE AND expires_at > NOW() ORDER BY created_at DESC LIMIT 1',
    [normalizedEmail, normalizedOtp]
  );

  if (rows.length === 0) {
    return false;
  }

  await db.query(
    'UPDATE email_otps SET is_verified = TRUE WHERE id = ?',
    [rows[0].id]
  );

  return true;
};

export const sendOtpEmail = async (email, otpCode) => {
  const subject = 'Verify your email - JThrift';
  const text = `Your verification code is ${otpCode}. This code expires in 10 minutes.`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #333; font-size: 24px;">Verify your email</h2>
      <p style="color: #666; font-size: 16px;">Your verification code is:</p>
      <div style="background: #f5f5f5; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 8px; margin: 20px 0;">
        ${otpCode}
      </div>
      <p style="color: #999; font-size: 14px;">This code expires in 10 minutes. Do not share it with anyone.</p>
    </div>
  `;

  const result = await sendMail({ to: email, subject, text, html });
  
  console.log(`[OTP] Email send result for ${email}:`, {
    accepted: result.accepted,
    rejected: result.rejected,
    response: result.response
  });
  
  if (!result.accepted || result.accepted.length === 0) {
    console.log(`[OTP] SMTP not configured or email not sent. OTP for ${email}: ${otpCode}`);
  }
  
  return result;
};

export const cleanupExpiredOtps = async () => {
  await db.query('DELETE FROM email_otps WHERE expires_at < NOW()');
};
