import crypto from 'crypto';
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { User } from '../models/User';
import { WebsiteSettings } from '../models/WebsiteSettings';
import { logActivity } from '../services/audit.service';
import { passwordResetTemplate, sendEmail } from '../services/email.service';
import { AuthRequest } from '../types';
import { ApiError } from '../utils/ApiError';
import { sendSuccess } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

const signToken = (id: string, role: string): string => {
  return jwt.sign({ id, role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });
};

const formatUser = (user: {
  _id: unknown;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: string;
  isActive: boolean;
  address?: unknown;
  preferences?: unknown;
  lastLogin?: Date;
  createdAt?: Date;
}) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  phone: user.phone,
  avatar: user.avatar,
  role: user.role,
  isActive: user.isActive,
  address: user.address,
  preferences: user.preferences,
  lastLogin: user.lastLogin,
  createdAt: user.createdAt,
});

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name,
    email,
    password,
    phone,
    role: 'customer',
  });

  const token = signToken(user._id.toString(), user.role);

  await logActivity({
    actor: user._id,
    actorName: user.name,
    action: 'REGISTER',
    entityType: 'User',
    entityId: user._id.toString(),
    details: 'New customer registered',
    ipAddress: req.ip,
  });

  sendSuccess(res, 201, 'Registration successful.', {
    token,
    user: formatUser(user),
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Please contact support.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signToken(user._id.toString(), user.role);

  await logActivity({
    actor: user._id,
    actorName: user.name,
    action: 'LOGIN',
    entityType: 'User',
    entityId: user._id.toString(),
    ipAddress: req.ip,
  });

  sendSuccess(res, 200, 'Signed in successfully.', {
    token,
    user: formatUser(user),
  });
});

export const logout = asyncHandler(async (req: AuthRequest, res: Response) => {
  res.clearCookie('token');
  if (req.user) {
    await logActivity({
      actor: req.user.id,
      actorName: req.user.name,
      action: 'LOGOUT',
      entityType: 'User',
      entityId: req.user.id,
      ipAddress: req.ip,
    });
  }
  sendSuccess(res, 200, 'Logged out successfully.');
});

export const getMe = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.user?.id);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }
  sendSuccess(res, 200, 'Profile fetched.', { user: formatUser(user) });
});

export const updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await User.findByIdAndUpdate(
    req.user?.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }
  sendSuccess(res, 200, 'Profile updated successfully.', { user: formatUser(user) });
});

export const changePassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user?.id).select('+password');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  sendSuccess(res, 200, 'Password updated successfully.');
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (user) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(
      Date.now() + env.jwtResetExpiresMinutes * 60 * 1000
    );
    await user.save({ validateBeforeSave: false });

    const settings = await WebsiteSettings.findOne();
    const resetUrl = `${env.clientUrl}/reset-password?token=${rawToken}`;

    await sendEmail({
      to: user.email,
      subject: `${settings?.companyName || 'Aurelia Voyages'} — Password Reset Request`,
      html: passwordResetTemplate({
        companyName: settings?.companyName || 'Aurelia Voyages',
        name: user.name,
        resetUrl,
        expiresMinutes: env.jwtResetExpiresMinutes,
      }),
    });

    if (!env.isProd) {
      return sendSuccess(res, 200, 'If that email exists, password reset instructions were sent.', {
        devResetToken: rawToken,
      });
    }
  }

  sendSuccess(res, 200, 'If that email exists, password reset instructions were sent.');
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const { token, password } = req.body;
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw new ApiError(400, 'Reset token is invalid or has expired.');
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  sendSuccess(res, 200, 'Password has been reset successfully. You may now sign in.');
});
