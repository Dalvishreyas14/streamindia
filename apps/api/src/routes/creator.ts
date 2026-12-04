import { Router, Response } from 'express';
import prisma from '../lib/prisma';
import { success, error } from '../utils/responses';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/analytics', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await prisma.creatorProfile.findUnique({ where: { userId: req.userId } });
    if (!profile) { res.status(403).json(error('FORBIDDEN', 'Not a creator')); return; }

    const [analytics, streams, followersGained] = await Promise.all([
      prisma.creatorAnalytics.findMany({ where: { creatorId: profile.id }, orderBy: { date: 'desc' }, take: 30 }),
      prisma.liveStream.findMany({ where: { creatorId: profile.id, status: 'ENDED' }, orderBy: { viewerCount: 'desc' }, take: 5 }),
      prisma.follow.count({ where: { following: { creatorProfile: { id: profile.id } }, createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } }),
    ]);

    const totalViewers = analytics.reduce((sum, a) => sum + a.totalViewers, 0);
    const peakViewers = Math.max(...analytics.map(a => a.peakViewers), 0);
    const avgWatchTime = analytics.length > 0 ? analytics.reduce((sum, a) => sum + Number(a.avgWatchTime), 0) / analytics.length : 0;
    const giftRevenue = analytics.reduce((sum, a) => sum + Number(a.giftRevenue), 0);
    const tipRevenue = analytics.reduce((sum, a) => sum + Number(a.tipRevenue), 0);

    res.json(success({
      totalViewers, peakViewers, avgWatchTime, followersGained,
      giftRevenue, tipRevenue, totalEarnings: Number(profile.totalEarnings),
      topStreams: streams,
      dailyStats: analytics,
    }));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch analytics'));
  }
});

router.get('/earnings', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await prisma.creatorProfile.findUnique({ where: { userId: req.userId } });
    if (!profile) { res.status(403).json(error('FORBIDDEN', 'Not a creator')); return; }
    const wallet = await prisma.wallet.findUnique({ where: { userId: req.userId } });
    if (!wallet) { res.status(404).json(error('NOT_FOUND', 'Wallet not found')); return; }

    const breakdown = await prisma.walletTransaction.groupBy({
      by: ['type'],
      where: { walletId: wallet.id, status: 'COMPLETED', type: { in: ['GIFT', 'TIP', 'MEMBERSHIP', 'SESSION', 'COURSE', 'PRODUCT', 'BRAND_DEAL'] } },
      _sum: { netAmount: true },
    });

    res.json(success({
      total: Number(wallet.totalEarned),
      available: Number(wallet.balance),
      pending: Number(wallet.pendingBalance),
      withdrawn: Number(wallet.withdrawnAmount),
      breakdown: breakdown.map(b => ({ type: b.type, amount: Number(b._sum.netAmount || 0) })),
    }));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch earnings'));
  }
});

router.get('/top-streams', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await prisma.creatorProfile.findUnique({ where: { userId: req.userId } });
    if (!profile) { res.status(403).json(error('FORBIDDEN', 'Not a creator')); return; }
    const streams = await prisma.liveStream.findMany({ where: { creatorId: profile.id }, orderBy: { viewerCount: 'desc' }, take: 10 });
    res.json(success(streams));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch top streams'));
  }
});

export default router;
