import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { success, error } from '../utils/responses';
import { authenticate, optionalAuth, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where: { isPublished: true },
        include: { creator: { select: { id: true, userId: true, user: { select: { id: true, name: true, username: true, avatar: true } } } }, category: true, _count: { select: { lessons: true } } },
        orderBy: { studentCount: 'desc' },
        skip: (page - 1) * limit, take: limit,
      }),
      prisma.course.count({ where: { isPublished: true } }),
    ]);
    res.json({ success: true, data: courses, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch courses'));
  }
});

router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const course = await prisma.course.findUnique({
      where: { id: req.params.id },
      include: { creator: { select: { id: true, userId: true, user: { select: { id: true, name: true, username: true, avatar: true } } } }, category: true, lessons: { orderBy: { sortOrder: 'asc' } } },
    });
    if (!course) { res.status(404).json(error('NOT_FOUND', 'Course not found')); return; }
    res.json(success(course));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch course'));
  }
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await prisma.creatorProfile.findUnique({ where: { userId: req.userId } });
    if (!profile) { res.status(403).json(error('FORBIDDEN', 'Not a creator')); return; }

    const schema = z.object({ title: z.string().min(1), description: z.string().optional(), price: z.number().positive(), categoryId: z.string().optional(), difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).optional(), duration: z.number().int().optional() });
    const body = schema.parse(req.body);
    const course = await prisma.course.create({ data: { creatorId: profile.id, title: body.title, description: body.description, price: body.price, categoryId: body.categoryId, difficulty: body.difficulty || 'BEGINNER', duration: body.duration } });
    res.json(success(course));
  } catch (err: any) {
    if (err instanceof z.ZodError) { res.status(400).json(error('VALIDATION_ERROR', err.errors.map(e => e.message).join('; '))); return; }
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to create course'));
  }
});

router.post('/:id/purchase', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const course = await prisma.course.findUnique({ where: { id: req.params.id }, include: { creator: true } });
    if (!course) { res.status(404).json(error('NOT_FOUND', 'Course not found')); return; }

    const existing = await prisma.coursePurchase.findUnique({ where: { courseId_userId: { courseId: req.params.id, userId: req.userId! } } });
    if (existing) { res.status(409).json(error('ALREADY_PURCHASED', 'Already purchased')); return; }

    const wallet = await prisma.wallet.findUnique({ where: { userId: req.userId } });
    if (!wallet || Number(wallet.balance) < Number(course.price)) {
      res.status(400).json(error('INSUFFICIENT_BALANCE', 'Insufficient balance'));
      return;
    }

    const platformFeePctConfig = await prisma.platformConfig.findUnique({ where: { key: 'courseCommission' } });
    const platformPct = platformFeePctConfig ? parseInt(platformFeePctConfig.value) : 15;
    const platformFee = Math.round(Number(course.price) * platformPct / 100);
    const creatorAmount = Number(course.price) - platformFee;

    await prisma.$transaction(async (tx) => {
      const bal = await tx.wallet.update({ where: { userId: req.userId }, data: { balance: { decrement: Number(course.price) } } });
      await tx.walletTransaction.create({ data: { walletId: wallet.id, type: 'COURSE', amount: -Number(course.price), platformFee: 0, netAmount: -Number(course.price), balanceAfter: bal.balance, description: `Purchased course: ${course.title}` } });

      let creatorWallet = await tx.wallet.findUnique({ where: { userId: course.creator.userId } });
      if (creatorWallet) {
        const crBal = await tx.wallet.update({ where: { userId: course.creator.userId }, data: { balance: { increment: creatorAmount }, totalEarned: { increment: creatorAmount } } });
        await tx.walletTransaction.create({ data: { walletId: creatorWallet.id, type: 'COURSE', amount: creatorAmount, platformFee, netAmount: creatorAmount, balanceAfter: crBal.balance, description: `Course purchased: ${course.title}` } });
      }

      await tx.course.update({ where: { id: req.params.id }, data: { studentCount: { increment: 1 } } });
      await tx.coursePurchase.create({ data: { courseId: req.params.id, userId: req.userId!, amount: Number(course.price) } });
    });

    res.json(success({ message: 'Course purchased successfully' }));
  } catch (err: any) {
    if (err instanceof z.ZodError) { res.status(400).json(error('VALIDATION_ERROR', err.errors.map(e => e.message).join('; '))); return; }
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to purchase course'));
  }
});

router.get('/my/created', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await prisma.creatorProfile.findUnique({ where: { userId: req.userId } });
    if (!profile) { res.status(403).json(error('FORBIDDEN', 'Not a creator')); return; }
    const courses = await prisma.course.findMany({ where: { creatorId: profile.id }, include: { lessons: true, _count: { select: { purchases: true } } }, orderBy: { createdAt: 'desc' } });
    res.json(success(courses));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch courses'));
  }
});

export default router;
