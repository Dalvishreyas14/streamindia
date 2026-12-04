import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { success, error } from '../utils/responses';
import { authenticate, optionalAuth, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true, email: true, name: true, username: true, role: true, avatar: true, bio: true,
        isVerified: true, country: true, preferredLanguage: true, createdAt: true,
        creatorProfile: { select: { id: true, totalFollowers: true, isVerified: true, streamingHours: true } },
        wallet: { select: { balance: true, totalEarned: true, pendingBalance: true, withdrawnAmount: true } },
        _count: { select: { following: true, followers: true } },
      },
    });
    if (!user) { res.status(404).json(error('NOT_FOUND', 'User not found')); return; }
    res.json(success(user));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch user'));
  }
});

router.get('/username/:username', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { username: req.params.username },
      select: {
        id: true, name: true, username: true, avatar: true, bio: true, isVerified: true, createdAt: true,
        creatorProfile: {
          select: {
            totalFollowers: true, isVerified: true, streamingHours: true, avgViewerCount: true, totalEarnings: true,
            categories: { include: { category: true } },
            languages: { include: { language: true } },
            courses: { select: { id: true, title: true, price: true, thumbnail: true, studentCount: true, rating: true }, where: { isPublished: true } },
            products: { select: { id: true, name: true, price: true, stock: true }, where: { isActive: true } },
            communities: { select: { id: true, name: true, image: true, memberCount: true } },
          },
        },
        _count: { select: { following: true, followers: true } },
      },
    });
    if (!user) { res.status(404).json(error('NOT_FOUND', 'User not found')); return; }
    const isFollowing = req.userId ? !!(await prisma.follow.findUnique({ where: { followerId_followingId: { followerId: req.userId, followingId: user.id } } })) : false;
    res.json(success({ ...user, isFollowing }));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch creator profile'));
  }
});

router.post('/:id/follow', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const targetUser = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!targetUser) { res.status(404).json(error('NOT_FOUND', 'User not found')); return; }
    if (req.userId === req.params.id) { res.status(400).json(error('BAD_REQUEST', 'Cannot follow yourself')); return; }

    const existing = await prisma.follow.findUnique({ where: { followerId_followingId: { followerId: req.userId!, followingId: req.params.id } } });
    if (existing) {
      await prisma.follow.delete({ where: { id: existing.id } });
      const targetProfile = await prisma.creatorProfile.findUnique({ where: { userId: req.params.id } });
      if (targetProfile) {
        await prisma.creatorProfile.update({ where: { id: targetProfile.id }, data: { totalFollowers: { decrement: 1 } } });
      }
      res.json(success({ following: false }));
    } else {
      await prisma.follow.create({ data: { followerId: req.userId!, followingId: req.params.id } });
      const targetProfile = await prisma.creatorProfile.findUnique({ where: { userId: req.params.id } });
      if (targetProfile) {
        await prisma.creatorProfile.update({ where: { id: targetProfile.id }, data: { totalFollowers: { increment: 1 } } });
      }
      await prisma.notification.create({ data: { userId: req.params.id, type: 'NEW_FOLLOWER', title: 'New Follower', message: `Someone started following you` } });
      res.json(success({ following: true }));
    }
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to follow/unfollow'));
  }
});

router.get('/:id/followers', async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const [followers, total] = await Promise.all([
      prisma.follow.findMany({ where: { followingId: req.params.id }, include: { follower: { select: { id: true, name: true, username: true, avatar: true, isVerified: true } } }, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
      prisma.follow.count({ where: { followingId: req.params.id } }),
    ]);
    res.json({ success: true, data: followers.map(f => f.follower), pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch followers'));
  }
});

router.get('/:id/following', async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const [following, total] = await Promise.all([
      prisma.follow.findMany({ where: { followerId: req.params.id }, include: { following: { select: { id: true, name: true, username: true, avatar: true, isVerified: true } } }, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
      prisma.follow.count({ where: { followerId: req.params.id } }),
    ]);
    res.json({ success: true, data: following.map(f => f.following), pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch following'));
  }
});

router.put('/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const schema = z.object({ name: z.string().min(2).max(100).optional(), bio: z.string().max(500).optional(), avatar: z.string().optional(), preferredLanguage: z.string().optional() });
    const body = schema.parse(req.body);
    const user = await prisma.user.update({ where: { id: req.userId }, data: body, select: { id: true, name: true, username: true, avatar: true, bio: true } });
    res.json(success(user));
  } catch (err: any) {
    if (err instanceof z.ZodError) { res.status(400).json(error('VALIDATION_ERROR', err.errors.map(e => e.message).join('; '))); return; }
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to update profile'));
  }
});

router.get('/creators/risings', async (req: AuthRequest, res: Response) => {
  try {
    const creators = await prisma.creatorProfile.findMany({
      where: { totalFollowers: { lt: 10000 }, user: { isBanned: false } },
      include: { user: { select: { id: true, name: true, username: true, avatar: true, isVerified: true } }, categories: { include: { category: true } } },
      orderBy: [{ totalFollowers: 'desc' }, { streamingHours: 'desc' }],
      take: 20,
    });
    res.json(success(creators));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch rising creators'));
  }
});

export default router;
