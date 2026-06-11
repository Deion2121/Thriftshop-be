import { sendOtpEmail, createOtp, verifyOtp } from '../services/otp.service.js';
import * as userService from '../services/user.service.js';

export const sendOtpHandler = async (req, res, next) => {
  try {
    const { email, purpose } = req.body;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'A valid email address is required' });
    }

    const otpCode = await createOtp(email);
    await sendOtpEmail(email, otpCode);

    res.json({ message: 'OTP sent successfully', email });
  } catch (err) {
    console.error('Send OTP error:', err);
    res.status(500).json({ message: 'Failed to send OTP' });
  }
};

export const verifyOtpHandler = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: 'Email and OTP are required' });
    }

    const isValid = await verifyOtp(email, otp);
    if (!isValid) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    res.json({ message: 'OTP verified successfully', email });
  } catch (err) {
    console.error('Verify OTP error:', err);
    res.status(500).json({ message: 'Failed to verify OTP' });
  }
};

export const registerWithOtpHandler = async (req, res, next) => {
  try {
    const { email, password, otp } = req.body;

    if (!email || !password || !otp) {
      return res.status(400).json({ message: 'Email, password, and OTP are required' });
    }

    const isValid = await verifyOtp(email, otp);
    if (!isValid) {
      return res.status(400).json({ message: 'Invalid or expired OTP. Please request a new one.' });
    }

    const user = await userService.registerUser({ email, password });
    res.status(201).json({ message: 'Account created successfully', user });
  } catch (err) {
    console.error('Register with OTP error:', err);
    if (err.message === 'Email already exists') {
      return res.status(409).json({ message: err.message });
    }
    next(err);
  }
};
