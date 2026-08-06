import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { prisma } from '../config/db';
import { generateTokens, verifyRefreshToken } from '../utils/jwt';
import { logger } from '../config/logger';

const loginSchema = z.object({
  role: z.enum(['student', 'counselor', 'institution']),
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

export async function loginController(req: Request, res: Response) {
  try {
    const parseResult = loginSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ success: false, message: 'Invalid inputs', errors: parseResult.error.flatten() });
    }

    const { role, username, password } = parseResult.data;
    const dbRole = role.toUpperCase() as 'STUDENT' | 'COUNSELOR' | 'INSTITUTION';

    const user = await prisma.user.findFirst({
      where: {
        username: username.toLowerCase().trim(),
        role: dbRole,
      },
      include: {
        student: true,
        counselor: true,
        institution: true,
      },
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials or role mismatch' });
    }

    const isMatch = await bcrypt.compare(password.trim(), user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const payload = {
      userId: user.id,
      username: user.username,
      role: user.role,
      studentId: user.student?.id,
      counselorId: user.counselor?.id,
      institutionId: user.institution?.id,
    };

    const { accessToken, refreshToken } = generateTokens(payload);

    // Save refresh token in DB
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      accessToken,
      refreshToken,
      user: {
        id: user.student?.studentIdCode || user.counselor?.counselorCode || user.institution?.institutionCode || user.id,
        internalId: user.id,
        role: role,
        name: user.name,
        email: user.email,
        username: user.username,
      },
    });
  } catch (error: any) {
    logger.error(`Login error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
}

export async function refreshTokenController(req: Request, res: Response) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ success: false, message: 'Refresh token is required' });
    }

    const existingToken = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: { include: { student: true, counselor: true, institution: true } } },
    });

    if (!existingToken || existingToken.expiresAt < new Date()) {
      return res.status(401).json({ success: false, message: 'Refresh token expired or invalid' });
    }

    const user = existingToken.user;
    const payload = {
      userId: user.id,
      username: user.username,
      role: user.role,
      studentId: user.student?.id,
      counselorId: user.counselor?.id,
      institutionId: user.institution?.id,
    };

    const tokens = generateTokens(payload);

    return res.status(200).json({
      success: true,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (error: any) {
    return res.status(401).json({ success: false, message: 'Invalid refresh token' });
  }
}

export async function logoutController(req: Request, res: Response) {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      await prisma.refreshToken.deleteMany({ where: { token: refreshToken } });
    }
    return res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    return res.status(200).json({ success: true, message: 'Logged out' });
  }
}
