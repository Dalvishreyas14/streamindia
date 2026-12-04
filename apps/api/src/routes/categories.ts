import { Router, Response } from 'express';
import prisma from '../lib/prisma';
import { success, error } from '../utils/responses';
import { optionalAuth, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { streams: { where: { status: 'LIVE' } } } } },
    });
    res.json(success(categories));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch categories'));
  }
});

router.get('/:slug', async (req: AuthRequest, res: Response) => {
  try {
    const category = await prisma.category.findUnique({
      where: { slug: req.params.slug },
      include: {
        streams: {
          where: { status: 'LIVE' },
          include: {
            creator: { select: { id: true, userId: true, user: { select: { id: true, name: true, username: true, avatar: true, isVerified: true } } } },
          },
          orderBy: { viewerCount: 'desc' },
          take: 20,
        },
      },
    });
    if (!category) { res.status(404).json(error('NOT_FOUND', 'Category not found')); return; }
    res.json(success(category));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch category'));
  }
});

export default router;
