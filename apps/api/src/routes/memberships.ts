import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { success, error } from '../utils/responses';
import { authenticate, optionalAuth, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/creator/:creatorId', async (req: AuthRequest, res: Response) => {
  try {
    const plans = await prisma.membershipPlan.findMany({ where: { creatorId: req.params.creatorId, isActive: true }, orderBy: { price: 'asc' } });
    res.json(success(plans));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch membership plans'));
  }
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await prisma.creatorProfile.findUnique({ where: { userId: req.userId } });
    if (!profile) { res.status(403).json(error('FORBIDDEN', 'Not a creator')); return; }

    const schema = z.object({ name: z.string().min(1), description: z.string().optional(), price: z.number().positive(), benefits: z.any().optional() });
    const body = schema.parse(req.body);
    const plan = await prisma.membershipPlan.create({ data: { creatorId: profile.id, name: body.name, description: body.description, price: body.price, benefits: body.benefits } });
    res.json(success(plan));
  } catch (err: any) {
    if (err instanceof z.ZodError) { res.status(400).json(error('VALIDATION_ERROR', err.errors.map(e => e.message).join('; '))); return; }
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to create membership plan'));
  }
});

router.post('/subscribe', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const schema = z.object({ planId: z.string() });
    const body = schema.parse(req.body);

    const plan = await prisma.membershipPlan.findUnique({ where: { id: body.planId } });
    if (!plan) { res.status(404).json(error('NOT_FOUND', 'Plan not found')); return; }

    const wallet = await prisma.wallet.findUnique({ where: { userId: req.userId } });
    if (!wallet || Number(wallet.balance) < Number(plan.price)) {
      res.status(400).json(error('INSUFFICIENT_BALANCE', 'Insufficient balance'));
      return;
    }

    const existing = await prisma.membership.findFirst({ where: { planId: body.planId, userId: req.userId, status: 'active' } });
    if (existing) { res.status(409).json(error('ALREADY_SUBSCRIBED', 'Already subscribed')); return; }

    const platformPctConfig = await prisma.platformConfig.findUnique({ where: { key: 'membershipCommission' } });
    const platformPct = platformPctConfig ? parseInt(platformPctConfig.value) : 15;
    const platformFee = Math.round(Number(plan.price) * platformPct / 100);
    const creatorAmount = Number(plan.price) - platformFee;

    const membership = await prisma.$transaction(async (tx) => {
      const bal = await tx.wallet.update({ where: { userId: req.userId }, data: { balance: { decrement: Number(plan.price) } } });
      await tx.walletTransaction.create({ data: { walletId: wallet.id, type: 'MEMBERSHIP', amount: -Number(plan.price), platformFee: 0, netAmount: -Number(plan.price), balanceAfter: bal.balance, description: `Subscribed to ${plan.name}` } });

      let creatorProfile = await tx.creatorProfile.findUnique({ where: { id: plan.creatorId } });
      if (creatorProfile) {
        let creatorWallet = await tx.wallet.findUnique({ where: { userId: creatorProfile.userId } });
        if (creatorWallet) {
          const crBal = await tx.wallet.update({ where: { userId: creatorProfile.userId }, data: { balance: { increment: creatorAmount }, totalEarned: { increment: creatorAmount } } });
          await tx.walletTransaction.create({ data: { walletId: creatorWallet.id, type: 'MEMBERSHIP', amount: creatorAmount, platformFee, netAmount: creatorAmount, balanceAfter: crBal.balance, description: `New subscriber for ${plan.name}` } });
        }
      }

      return tx.membership.create({ data: { planId: body.planId, userId: req.userId!, status: 'active', startDate: new Date(), endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) } });
    });

    await prisma.notification.create({ data: { userId: plan.creatorId, type: 'NEW_SUBSCRIBER', title: 'New Subscriber', message: 'Someone subscribed to your plan!' } });
    res.json(success(membership));
  } catch (err: any) {
    if (err instanceof z.ZodError) { res.status(400).json(error('VALIDATION_ERROR', err.errors.map(e => e.message).join('; '))); return; }
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to subscribe'));
  }
});

router.get('/my', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const memberships = await prisma.membership.findMany({ where: { userId: req.userId }, include: { plan: { include: { creator: { include: { user: { select: { id: true, name: true, username: true, avatar: true } } } } } } }, orderBy: { createdAt: 'desc' } });
    res.json(success(memberships));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch memberships'));
  }
});

export default router;
