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

const registerStudentSchema = z.object({
  name: z.string().min(1, 'Student Name is required'),
  username: z.string().optional(),
  studentId: z.string().min(1, 'Student ID is required'),
  password: z.string().min(1, 'Password is required'),
  mobileNumber: z.string().min(1, 'Mobile Number is required'),
});

const registerCounselorSchema = z.object({
  counselorName: z.string().min(1, 'Counselor Name is required'),
  username: z.string().optional(),
  counselorId: z.string().min(1, 'Counselor ID is required'),
  password: z.string().min(1, 'Password is required'),
  mobileNumber: z.string().min(1, 'Mobile Number is required'),
});

const registerInstitutionSchema = z.object({
  username: z.string().optional(),
  institutionId: z.string().min(1, 'Institution ID is required'),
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
    const cleanUsername = username.toLowerCase().trim();
    const cleanInput = username.trim();

    const user = await prisma.user.findFirst({
      where: {
        role: dbRole,
        OR: [
          { username: cleanUsername },
          { email: cleanUsername },
          role === 'student' ? { student: { studentIdCode: cleanInput } } : {},
          role === 'counselor' ? { counselor: { counselorCode: cleanInput } } : {},
          role === 'institution' ? { institution: { institutionCode: cleanInput } } : {},
        ].filter((cond) => Object.keys(cond).length > 0),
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
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
}

export async function registerStudentController(req: Request, res: Response) {
  try {
    const parseResult = registerStudentSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ success: false, message: 'Invalid registration inputs', errors: parseResult.error.flatten() });
    }

    const { name, username: reqUsername, studentId, password, mobileNumber } = parseResult.data;
    const cleanStudentId = studentId.trim();
    const username = reqUsername && reqUsername.trim() ? reqUsername.trim().toLowerCase() : cleanStudentId.toLowerCase();
    const email = `${username}@student.edu`;

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { username },
          { email },
          { student: { studentIdCode: cleanStudentId } }
        ]
      }
    });

    if (existingUser) {
      if (existingUser.username === username) {
        return res.status(409).json({ success: false, message: 'Username is already taken.' });
      }
      return res.status(409).json({ success: false, message: 'Student ID or Email already registered. Please login.' });
    }

    const hashedPassword = await bcrypt.hash(password.trim(), 10);

    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        role: 'STUDENT',
        name: name.trim(),
        email,
        mobileNumber: mobileNumber.trim(),
        student: {
          create: {
            studentIdCode: cleanStudentId,
            year: 1
          }
        }
      },
      include: { student: true }
    });

    return res.status(201).json({
      success: true,
      message: 'Student account created successfully',
      user: {
        id: user.student?.studentIdCode || user.id,
        username: user.username,
        name: user.name,
        email: user.email,
        role: 'student'
      }
    });
  } catch (error: any) {
    logger.error(`Register Student Error: ${error.message}`);
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
}

export async function registerCounselorController(req: Request, res: Response) {
  try {
    const parseResult = registerCounselorSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ success: false, message: 'Invalid registration inputs', errors: parseResult.error.flatten() });
    }

    const { counselorName, username: reqUsername, counselorId, password, mobileNumber } = parseResult.data;
    const cleanCounselorId = counselorId.trim();
    const username = reqUsername && reqUsername.trim() ? reqUsername.trim().toLowerCase() : cleanCounselorId.toLowerCase();
    const email = `${username}@counselor.edu`;

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { username },
          { email },
          { counselor: { counselorCode: cleanCounselorId } }
        ]
      }
    });

    if (existingUser) {
      if (existingUser.username === username) {
        return res.status(409).json({ success: false, message: 'Username is already taken.' });
      }
      return res.status(409).json({ success: false, message: 'Counselor ID or Email already registered. Please login.' });
    }

    const hashedPassword = await bcrypt.hash(password.trim(), 10);

    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        role: 'COUNSELOR',
        name: counselorName.trim(),
        email,
        mobileNumber: mobileNumber.trim(),
        counselor: {
          create: {
            counselorCode: cleanCounselorId,
            title: 'Licensed Clinical Counselor'
          }
        }
      },
      include: { counselor: true }
    });

    return res.status(201).json({
      success: true,
      message: 'Counselor account created successfully',
      user: {
        id: user.counselor?.counselorCode || user.id,
        username: user.username,
        name: user.name,
        email: user.email,
        role: 'counselor'
      }
    });
  } catch (error: any) {
    logger.error(`Register Counselor Error: ${error.message}`);
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
}

export async function registerInstitutionController(req: Request, res: Response) {
  try {
    const parseResult = registerInstitutionSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ success: false, message: 'Invalid registration inputs', errors: parseResult.error.flatten() });
    }

    const { username: reqUsername, institutionId, password } = parseResult.data;
    const cleanInstId = institutionId.trim();
    const username = reqUsername && reqUsername.trim() ? reqUsername.trim().toLowerCase() : cleanInstId.toLowerCase();
    const email = `${username}@institution.edu`;

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { username },
          { email },
          { institution: { institutionCode: cleanInstId } }
        ]
      }
    });

    if (existingUser) {
      if (existingUser.username === username) {
        return res.status(409).json({ success: false, message: 'Username is already taken.' });
      }
      return res.status(409).json({ success: false, message: 'Institution ID or Email already registered. Please login.' });
    }

    const hashedPassword = await bcrypt.hash(password.trim(), 10);

    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        role: 'INSTITUTION',
        name: `Institution ${cleanInstId.toUpperCase()}`,
        email,
        institution: {
          create: {
            institutionCode: cleanInstId,
            name: `Institution (${cleanInstId.toUpperCase()})`
          }
        }
      },
      include: { institution: true }
    });

    return res.status(201).json({
      success: true,
      message: 'Institution account created successfully',
      user: {
        id: user.institution?.institutionCode || user.id,
        username: user.username,
        name: user.name,
        email: user.email,
        role: 'institution'
      }
    });
  } catch (error: any) {
    logger.error(`Register Institution Error: ${error.message}`);
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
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
