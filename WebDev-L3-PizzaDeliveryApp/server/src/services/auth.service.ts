import crypto from 'node:crypto';
import { Admin } from '../models/Admin';
import { User } from '../models/User';
import { AppError } from '../utils/appError';
import { signJwt } from '../utils/jwt';
import { emailService } from './email.service';

export const authService = {
  async registerUser(payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const verificationToken = crypto.randomBytes(24).toString('hex');
    const user = await User.create({
      name: payload.name.trim(),
      email: normalizedEmail,
      phone: payload.phone.trim(),
      password: payload.password,
      verificationToken,
    });

    await emailService.sendVerificationEmail(user.email, user.name, verificationToken);

    return {
      message: 'Account created! Please check your email to verify your account.',
      user: user.toJSON(),
      verificationToken,
    };
  },

  async loginUser(payload: { email: string; password: string }) {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user || !(await user.comparePassword(payload.password))) {
      throw new AppError('Invalid email or password.', 401);
    }

    const token = signJwt({
      sub: user.id,
      email: user.email,
      role: 'user',
      name: user.name,
    });

    return {
      user: user.toJSON(),
      token,
    };
  },

  async verifyEmail(token: string) {
    const user = await User.findOne({ verificationToken: token });
    if (!user) {
      throw new AppError('Verification link is invalid or already used.', 400);
    }
    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save();

    return { message: 'Your email has been verified successfully.' };
  },

  async forgotPassword(email: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return {
        message: 'If that email is registered, a password reset link has been dispatched.',
      };
    }

    const resetToken = crypto.randomBytes(24).toString('hex');
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    await emailService.sendPasswordResetEmail(user.email, user.name, resetToken);

    return {
      message: 'Password reset instructions sent to your inbox.',
      resetToken,
    };
  },

  async resetPassword(token: string, newPassword: string) {
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      throw new AppError('Reset token is invalid or has expired.', 400);
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return { message: 'Password updated successfully. You can now sign in.' };
  },

  async getUserProfile(userId: string) {
    const user = await User.findById(userId);
    if (!user) throw new AppError('User not found', 404);
    return user.toJSON();
  },

  async updateUserProfile(
    userId: string,
    updates: { name?: string; phone?: string; avatarUrl?: string }
  ) {
    const user = await User.findById(userId);
    if (!user) throw new AppError('User not found', 404);
    if (updates.name) user.name = updates.name.trim();
    if (updates.phone) user.phone = updates.phone.trim();
    if (typeof updates.avatarUrl === 'string') {
      user.avatarUrl = updates.avatarUrl.trim() || undefined;
    }
    await user.save();
    return user.toJSON();
  },

  async loginAdmin(payload: { email: string; password: string }) {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const admin = await Admin.findOne({ email: normalizedEmail });
    if (!admin || !(await admin.comparePassword(payload.password))) {
      throw new AppError('Invalid admin credentials.', 401);
    }

    const token = signJwt({
      sub: admin.id,
      email: admin.email,
      role: 'admin',
      name: admin.name,
    });

    return {
      user: admin.toJSON(),
      token,
    };
  },

  async getAdminProfile(adminId: string) {
    const admin = await Admin.findById(adminId);
    if (!admin) throw new AppError('Admin not found', 404);
    return admin.toJSON();
  },
};
