import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { success, error } from '../utils/responses';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const campaigns = await prisma.creatorCampaign.findMany({
      where: { status: 'ACTIVE' },
      include: { brand: { select: { id: true, name: true, username: true, avatar: true } }, _count: { select: { applications: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(success(campaigns));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch campaigns'));
  }
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!user || user.role !== 'BRAND') { res.status(403).json(error('FORBIDDEN', 'Only brands can create campaigns')); return; }

    const schema = z.object({ title: z.string().min(1), description: z.string().optional(), budget: z.number().positive(), categoryId: z.string().optional(), requiredFollowers: z.number().int().optional(), languages: z.any().optional(), deadline: z.string().optional(), deliverables: z.any().optional() });
    const body = schema.parse(req.body);
    const campaign = await prisma.creatorCampaign.create({
      data: { brandId: req.userId!, title: body.title, description: body.description, budget: body.budget, categoryId: body.categoryId, requiredFollowers: body.requiredFollowers, languages: body.languages, deadline: body.deadline ? new Date(body.deadline) : null, deliverables: body.deliverables },
    });
    res.json(success(campaign));
  } catch (err: any) {
    if (err instanceof z.ZodError) { res.status(400).json(error('VALIDATION_ERROR', err.errors.map(e => e.message).join('; '))); return; }
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to create campaign'));
  }
});

router.post('/:id/apply', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await prisma.creatorProfile.findUnique({ where: { userId: req.userId } });
    if (!profile) { res.status(403).json(error('FORBIDDEN', 'Not a creator')); return; }

    const schema = z.object({ message: z.string().optional() });
    const body = schema.parse(req.body);
    const application = await prisma.campaignApplication.create({
      data: { campaignId: req.params.id, creatorId: req.userId!, message: body.message },
    });
    res.json(success(application));
  } catch (err: any) {
    if (err instanceof z.ZodError) { res.status(400).json(error('VALIDATION_ERROR', err.errors.map(e => e.message).join('; '))); return; }
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to apply'));
  }
});

router.put('/:id/applications/:appId', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const campaign = await prisma.creatorCampaign.findUnique({ where: { id: req.params.id } });
    if (!campaign || campaign.brandId !== req.userId) { res.status(403).json(error('FORBIDDEN', 'Not your campaign')); return; }

    const schema = z.object({ status: z.enum(['ACCEPTED', 'REJECTED', 'COMPLETED']) });
    const body = schema.parse(req.body);
    const application = await prisma.campaignApplication.update({ where: { id: req.params.appId }, data: { status: body.status } });
    res.json(success(application));
  } catch (err: any) {
    if (err instanceof z.ZodError) { res.status(400).json(error('VALIDATION_ERROR', err.errors.map(e => e.message).join('; '))); return; }
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to update application'));
  }
});

export default router;
