import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { success, error } from '../utils/responses';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/dashboard', async (req: AuthRequest, res: Response) => {
  try {
    const [totalUsers, totalCreators, totalStreams, totalLiveStreams, totalProducts, totalOrders, totalReports, totalWithdrawals] = await Promise.all([
      prisma.user.count(),
      prisma.creatorProfile.count(),
      prisma.liveStream.count(),
      prisma.liveStream.count({ where: { status: 'LIVE' } }),
      prisma.product.count(),
      prisma.order.count(),
      prisma.report.count({ where: { status: 'PENDING' } }),
      prisma.withdrawal.count({ where: { status: 'PENDING' } }),
    ]);
    const totalRevenue = await prisma.walletTransaction.aggregate({ where: { status: 'COMPLETED', type: 'PLATFORM_FEE' }, _sum: { amount: true } });
    const recentTransactions = await prisma.walletTransaction.findMany({ orderBy: { createdAt: 'desc' }, take: 10 });

    res.json(success({
      totalUsers, totalCreators, totalStreams, totalLiveStreams, totalProducts, totalOrders,
      totalReports, totalWithdrawals, totalRevenue: Number(totalRevenue._sum.amount || 0), recentTransactions,
    }));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch dashboard'));
  }
});

router.get('/users', async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const [users, total] = await Promise.all([
      prisma.user.findMany({ select: { id: true, name: true, username: true, email: true, role: true, isBanned: true, createdAt: true }, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
      prisma.user.count(),
    ]);
    res.json({ success: true, data: users, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch users'));
  }
});

router.put('/users/:id/ban', async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.update({ where: { id: req.params.id }, data: { isBanned: true }, select: { id: true, name: true, isBanned: true } });
    res.json(success(user));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to ban user'));
  }
});

router.put('/users/:id/unban', async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.update({ where: { id: req.params.id }, data: { isBanned: false }, select: { id: true, name: true, isBanned: true } });
    res.json(success(user));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to unban user'));
  }
});

router.get('/reports', async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const [reports, total] = await Promise.all([
      prisma.report.findMany({ include: { reporter: { select: { id: true, name: true, username: true } } }, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
      prisma.report.count(),
    ]);
    res.json({ success: true, data: reports, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch reports'));
  }
});

router.put('/reports/:id', async (req: AuthRequest, res: Response) => {
  try {
    const schema = z.object({ status: z.enum(['REVIEWED', 'DISMISSED', 'WARNED', 'SUSPENDED', 'BANNED']) });
    const body = schema.parse(req.body);
    const report = await prisma.report.update({ where: { id: req.params.id }, data: { status: body.status } });
    await prisma.moderationAction.create({ data: { reportId: req.params.id, targetType: report.targetType, targetId: report.targetId, action: body.status, performedBy: req.userId! } });
    res.json(success(report));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to update report'));
  }
});

router.get('/withdrawals', async (req: AuthRequest, res: Response) => {
  try {
    const withdrawals = await prisma.withdrawal.findMany({ include: { user: { select: { id: true, name: true, username: true } } }, orderBy: { createdAt: 'desc' } });
    res.json(success(withdrawals));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch withdrawals'));
  }
});

router.put('/withdrawals/:id/process', async (req: AuthRequest, res: Response) => {
  try {
    const schema = z.object({ status: z.enum(['PROCESSING', 'COMPLETED', 'FAILED']) });
    const body = schema.parse(req.body);
    const withdrawal = await prisma.withdrawal.update({ where: { id: req.params.id }, data: { status: body.status } });
    if (body.status === 'FAILED') {
      await prisma.wallet.update({ where: { userId: withdrawal.userId }, data: { balance: { increment: Number(withdrawal.amount) }, pendingBalance: { decrement: Number(withdrawal.amount) } } });
    }
    if (body.status === 'COMPLETED') {
      await prisma.wallet.update({ where: { userId: withdrawal.userId }, data: { pendingBalance: { decrement: Number(withdrawal.amount) }, withdrawnAmount: { increment: Number(withdrawal.amount) } } });
    }
    res.json(success(withdrawal));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to process withdrawal'));
  }
});

router.get('/transactions', async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const [transactions, total] = await Promise.all([
      prisma.walletTransaction.findMany({ include: { wallet: { include: { user: { select: { id: true, name: true, username: true } } } } }, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
      prisma.walletTransaction.count(),
    ]);
    res.json({ success: true, data: transactions, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch transactions'));
  }
});

router.get('/streams', async (req: AuthRequest, res: Response) => {
  try {
    const streams = await prisma.liveStream.findMany({ include: { creator: { include: { user: { select: { id: true, name: true, username: true } } } }, category: true }, orderBy: { createdAt: 'desc' }, take: 50 });
    res.json(success(streams));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch streams'));
  }
});

router.get('/categories', async (req: AuthRequest, res: Response) => {
  try {
    const categories = await prisma.category.findMany({ include: { _count: { select: { streams: true } } }, orderBy: { sortOrder: 'asc' } });
    res.json(success(categories));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch categories'));
  }
});

export default router;
