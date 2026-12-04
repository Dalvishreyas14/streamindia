import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { v4 as uuid } from 'uuid';
import prisma from '../lib/prisma';
import { success, error } from '../utils/responses';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/),
  email: z.string().email(),
  password: z.string().min(6),
  dateOfBirth: z.string().optional(),
  preferredLanguage: z.string().optional(),
  country: z.string().optional(),
  becomeCreator: z.boolean().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

function generateTokens(userId: string, email: string, role: string) {
  const accessToken = jwt.sign({ userId, email, role }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' });
  const refreshToken = jwt.sign({ userId, email, role }, process.env.REFRESH_TOKEN_SECRET || 'dev-refresh-secret', { expiresIn: '30d' });
  return { accessToken, refreshToken };
}

router.post('/register', async (req: Request, res: Response) => {
  try {
    const body = registerSchema.parse(req.body);
    const existingUser = await prisma.user.findFirst({ where: { OR: [{ email: body.email }, { username: body.username }] } });
    if (existingUser) {
      res.status(409).json(error('CONFLICT', existingUser.email === body.email ? 'Email already registered' : 'Username already taken'));
      return;
    }

    const passwordHash = await bcrypt.hash(body.password, 12);
    const role = body.becomeCreator ? 'CREATOR' : 'USER';

    const user = await prisma.user.create({
      data: {
        name: body.name,
        username: body.username,
        email: body.email,
        passwordHash,
        role: role as any,
        dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : null,
        preferredLanguage: body.preferredLanguage || 'en',
        country: body.country || 'IN',
        wallet: { create: { balance: 0, totalEarned: 0, pendingBalance: 0, withdrawnAmount: 0 } },
        ...(body.becomeCreator ? { creatorProfile: { create: {} } } : {}),
      },
      select: { id: true, email: true, name: true, username: true, role: true, avatar: true },
    });

    const tokens = generateTokens(user.id, user.email, user.role);

    await prisma.refreshToken.create({ data: { token: tokens.refreshToken, userId: user.id, expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) } });

    res.cookie('refreshToken', tokens.refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 30 * 24 * 60 * 60 * 1000 });
    res.json(success({ user, ...tokens }));
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      res.status(400).json(error('VALIDATION_ERROR', err.errors.map(e => e.message).join('; ')));
      return;
    }
    console.error('Register error:', err);
    res.status(500).json(error('INTERNAL_ERROR', 'Registration failed'));
  }
});

router.post('/login', async (req: Request, res: Response) => {
  try {
    const body = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: body.email } });
    if (!user || !await bcrypt.compare(body.password, user.passwordHash)) {
      res.status(401).json(error('INVALID_CREDENTIALS', 'Invalid email or password'));
      return;
    }
    if (user.isBanned) {
      res.status(403).json(error('BANNED', 'Your account has been banned'));
      return;
    }

    const tokens = generateTokens(user.id, user.email, user.role);

    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    await prisma.refreshToken.deleteMany({ where: { userId: user.id } });
    await prisma.refreshToken.create({ data: { token: tokens.refreshToken, userId: user.id, expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) } });

    res.cookie('refreshToken', tokens.refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 30 * 24 * 60 * 60 * 1000 });
    res.json(success({
      user: { id: user.id, email: user.email, name: user.name, username: user.username, role: user.role, avatar: user.avatar },
      ...tokens,
    }));
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      res.status(400).json(error('VALIDATION_ERROR', err.errors.map(e => e.message).join('; ')));
      return;
    }
    console.error('Login error:', err);
    res.status(500).json(error('INTERNAL_ERROR', 'Login failed'));
  }
});

router.post('/logout', async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (refreshToken) {
      await prisma.refreshToken.deleteMany({ where: { token: refreshToken } });
    }
    res.clearCookie('refreshToken');
    res.json(success({ message: 'Logged out' }));
  } catch {
    res.json(success({ message: 'Logged out' }));
  }
});

router.post('/refresh', async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
    if (!refreshToken) {
      res.status(401).json(error('NO_TOKEN', 'No refresh token provided'));
      return;
    }

    const storedToken = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
    if (!storedToken || storedToken.expiresAt < new Date()) {
      res.status(401).json(error('INVALID_TOKEN', 'Refresh token is invalid or expired'));
      return;
    }

    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET || 'dev-refresh-secret') as { userId: string; email: string; role: string };
    const tokens = generateTokens(decoded.userId, decoded.email, decoded.role);

    await prisma.refreshToken.delete({ where: { id: storedToken.id } });
    await prisma.refreshToken.create({ data: { token: tokens.refreshToken, userId: decoded.userId, expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) } });

    res.cookie('refreshToken', tokens.refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 30 * 24 * 60 * 60 * 1000 });
    res.json(success(tokens));
  } catch {
    res.status(401).json(error('INVALID_TOKEN', 'Invalid refresh token'));
  }
});

router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true, email: true, name: true, username: true, role: true, avatar: true, bio: true,
        isVerified: true, country: true, preferredLanguage: true, createdAt: true,
        creatorProfile: { select: { id: true, totalFollowers: true, isVerified: true } },
        wallet: { select: { balance: true, totalEarned: true } },
      },
    });
    if (!user) { res.status(404).json(error('NOT_FOUND', 'User not found')); return; }
    res.json(success(user));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch user'));
  }
});

export default router;
