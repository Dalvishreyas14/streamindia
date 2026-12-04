import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { success, error } from '../utils/responses';
import { authenticate, optionalAuth, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const communities = await prisma.community.findMany({
      include: { creator: { select: { id: true, user: { select: { id: true, name: true, username: true, avatar: true } } } }, _count: { select: { members: true } } },
      orderBy: { memberCount: 'desc' },
      take: 50,
    });
    res.json(success(communities));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch communities'));
  }
});

router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const community = await prisma.community.findUnique({
      where: { id: req.params.id },
      include: { creator: { select: { id: true, user: { select: { id: true, name: true, username: true, avatar: true } } } }, _count: { select: { members: true } } },
    });
    if (!community) { res.status(404).json(error('NOT_FOUND', 'Community not found')); return; }
    res.json(success(community));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch community'));
  }
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await prisma.creatorProfile.findUnique({ where: { userId: req.userId } });
    if (!profile) { res.status(403).json(error('FORBIDDEN', 'Not a creator')); return; }

    const schema = z.object({ name: z.string().min(1), description: z.string().optional() });
    const body = schema.parse(req.body);
    const community = await prisma.community.create({
      data: { creatorId: profile.id, name: body.name, description: body.description, memberCount: 1 },
    });
    await prisma.communityMember.create({ data: { communityId: community.id, userId: req.userId!, role: 'admin' } });
    res.json(success(community));
  } catch (err: any) {
    if (err instanceof z.ZodError) { res.status(400).json(error('VALIDATION_ERROR', err.errors.map(e => e.message).join('; '))); return; }
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to create community'));
  }
});

router.post('/:id/join', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const community = await prisma.community.findUnique({ where: { id: req.params.id } });
    if (!community) { res.status(404).json(error('NOT_FOUND', 'Community not found')); return; }

    const existing = await prisma.communityMember.findUnique({ where: { communityId_userId: { communityId: req.params.id, userId: req.userId! } } });
    if (existing) { res.status(409).json(error('ALREADY_MEMBER', 'Already a member')); return; }

    await prisma.$transaction([
      prisma.communityMember.create({ data: { communityId: req.params.id, userId: req.userId! } }),
      prisma.community.update({ where: { id: req.params.id }, data: { memberCount: { increment: 1 } } }),
    ]);

    res.json(success({ joined: true }));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to join community'));
  }
});

router.post('/:id/leave', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.communityMember.findUnique({ where: { communityId_userId: { communityId: req.params.id, userId: req.userId! } } });
    if (!existing) { res.status(404).json(error('NOT_FOUND', 'Not a member')); return; }

    await prisma.$transaction([
      prisma.communityMember.delete({ where: { id: existing.id } }),
      prisma.community.update({ where: { id: req.params.id }, data: { memberCount: { decrement: 1 } } }),
    ]);

    res.json(success({ left: true }));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to leave community'));
  }
});

router.post('/:id/posts', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const schema = z.object({ title: z.string().optional(), content: z.string().min(1) });
    const body = schema.parse(req.body);
    const post = await prisma.communityPost.create({ data: { communityId: req.params.id, userId: req.userId!, title: body.title, content: body.content } });
    res.json(success(post));
  } catch (err: any) {
    if (err instanceof z.ZodError) { res.status(400).json(error('VALIDATION_ERROR', err.errors.map(e => e.message).join('; '))); return; }
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to create post'));
  }
});

router.get('/:id/posts', async (req: AuthRequest, res: Response) => {
  try {
    const posts = await prisma.communityPost.findMany({
      where: { communityId: req.params.id },
      include: { user: { select: { id: true, name: true, username: true, avatar: true } }, _count: { select: { comments: true } } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    res.json(success(posts));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch posts'));
  }
});

export default router;
