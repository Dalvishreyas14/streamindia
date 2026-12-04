import { Router, Response } from 'express';
import { z } from 'zod';
import { v4 as uuid } from 'uuid';
import prisma from '../lib/prisma';
import { success, error } from '../utils/responses';
import { authenticate, optionalAuth, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const categoryId = req.query.categoryId as string;
    const where: any = { status: 'LIVE' };
    if (categoryId) where.categoryId = categoryId;
    const [streams, total] = await Promise.all([
      prisma.liveStream.findMany({
        where,
        include: {
          creator: { select: { id: true, userId: true, totalFollowers: true, user: { select: { id: true, name: true, username: true, avatar: true, isVerified: true } } } },
          category: { select: { name: true, slug: true, emoji: true } },
        },
        orderBy: { viewerCount: 'desc' },
        skip: (page - 1) * limit, take: limit,
      }),
      prisma.liveStream.count({ where }),
    ]);
    res.json({ success: true, data: streams, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch streams'));
  }
});

router.get('/live', async (req: AuthRequest, res: Response) => {
  try {
    const streams = await prisma.liveStream.findMany({
      where: { status: 'LIVE' },
      include: {
        creator: { select: { id: true, userId: true, user: { select: { id: true, name: true, username: true, avatar: true, isVerified: true } } } },
        category: { select: { name: true, slug: true, emoji: true } },
      },
      orderBy: { viewerCount: 'desc' },
      take: 50,
    });
    res.json(success(streams));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch live streams'));
  }
});

router.get('/my/streams', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await prisma.creatorProfile.findUnique({ where: { userId: req.userId } });
    if (!profile) { res.status(403).json(error('FORBIDDEN', 'Not a creator')); return; }
    const streams = await prisma.liveStream.findMany({
      where: { creatorId: profile.id },
      include: { category: { select: { name: true, slug: true, emoji: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(success(streams));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch streams'));
  }
});

router.get('/:id', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const stream = await prisma.liveStream.findUnique({
      where: { id: req.params.id },
      include: {
        creator: { select: { id: true, userId: true, totalFollowers: true, streamingHours: true, user: { select: { id: true, name: true, username: true, avatar: true, isVerified: true } } } },
        category: { select: { name: true, slug: true, emoji: true } },
        pinnedProduct: { select: { id: true, name: true, price: true, images: true } },
      },
    });
    if (!stream) { res.status(404).json(error('NOT_FOUND', 'Stream not found')); return; }
    res.json(success(stream));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch stream'));
  }
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await prisma.creatorProfile.findUnique({ where: { userId: req.userId } });
    if (!profile) { res.status(403).json(error('FORBIDDEN', 'Only creators can start streams')); return; }

    const schema = z.object({ title: z.string().min(1).max(200), description: z.string().optional(), categoryId: z.string().optional() });
    const body = schema.parse(req.body);

    const stream = await prisma.liveStream.create({
      data: {
        creatorId: profile.id,
        title: body.title,
        description: body.description,
        categoryId: body.categoryId,
        streamKey: uuid(),
        status: 'SCHEDULED',
      },
      include: { category: { select: { name: true, slug: true, emoji: true } } },
    });
    res.json(success(stream));
  } catch (err: any) {
    if (err instanceof z.ZodError) { res.status(400).json(error('VALIDATION_ERROR', err.errors.map(e => e.message).join('; '))); return; }
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to create stream'));
  }
});

router.post('/:id/start', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const stream = await prisma.liveStream.findUnique({ where: { id: req.params.id }, include: { creator: true } });
    if (!stream) { res.status(404).json(error('NOT_FOUND', 'Stream not found')); return; }
    if (stream.creator.userId !== req.userId) { res.status(403).json(error('FORBIDDEN', 'Not your stream')); return; }

    const updated = await prisma.liveStream.update({
      where: { id: req.params.id },
      data: { status: 'LIVE', startedAt: new Date() },
    });
    res.json(success(updated));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to start stream'));
  }
});

router.post('/:id/end', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const stream = await prisma.liveStream.findUnique({ where: { id: req.params.id }, include: { creator: true } });
    if (!stream) { res.status(404).json(error('NOT_FOUND', 'Stream not found')); return; }
    if (stream.creator.userId !== req.userId) { res.status(403).json(error('FORBIDDEN', 'Not your stream')); return; }

    const updated = await prisma.liveStream.update({
      where: { id: req.params.id },
      data: { status: 'ENDED', endedAt: new Date(), viewerCount: 0 },
    });
    res.json(success(updated));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to end stream'));
  }
});

router.post('/:id/like', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const stream = await prisma.liveStream.update({ where: { id: req.params.id }, data: { likeCount: { increment: 1 } } });
    res.json(success({ likeCount: stream.likeCount }));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to like stream'));
  }
});

export default router;
