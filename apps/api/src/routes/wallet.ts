import { Router, Response } from 'express';
import { z } from 'zod';
import { v4 as uuid } from 'uuid';
import prisma from '../lib/prisma';
import { success, error } from '../utils/responses';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

async function getCommission(type: string): Promise<number> {
  const config = await prisma.platformConfig.findUnique({ where: { key: `${type}Commission` } });
  const defaults: Record<string, number> = { gift: 20, tip: 10, membership: 15, session: 10, course: 15, shopping: 10 };
  return config ? parseInt(config.value) : (defaults[type] || 10);
}

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    let wallet = await prisma.wallet.findUnique({ where: { userId: req.userId } });
    if (!wallet) {
      wallet = await prisma.wallet.create({ data: { userId: req.userId!, balance: 0, totalEarned: 0, pendingBalance: 0, withdrawnAmount: 0 } });
    }
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const [monthEarnings, todayEarnings] = await Promise.all([
      prisma.walletTransaction.aggregate({ where: { walletId: wallet.id, createdAt: { gte: monthStart }, status: 'COMPLETED', type: { in: ['GIFT', 'TIP', 'MEMBERSHIP', 'SESSION', 'COURSE', 'PRODUCT', 'BRAND_DEAL'] } }, _sum: { netAmount: true } }),
      prisma.walletTransaction.aggregate({ where: { walletId: wallet.id, createdAt: { gte: todayStart }, status: 'COMPLETED', type: { in: ['GIFT', 'TIP', 'MEMBERSHIP', 'SESSION', 'COURSE', 'PRODUCT', 'BRAND_DEAL'] } }, _sum: { netAmount: true } }),
    ]);
    res.json(success({
      ...wallet,
      thisMonth: Number(monthEarnings._sum.netAmount || 0),
      today: Number(todayEarnings._sum.netAmount || 0),
    }));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch wallet'));
  }
});

router.get('/transactions', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const wallet = await prisma.wallet.findUnique({ where: { userId: req.userId } });
    if (!wallet) { res.json(success([])); return; }
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const [transactions, total] = await Promise.all([
      prisma.walletTransaction.findMany({ where: { walletId: wallet.id }, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
      prisma.walletTransaction.count({ where: { walletId: wallet.id } }),
    ]);
    res.json({ success: true, data: transactions, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch transactions'));
  }
});

router.get('/earnings', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const wallet = await prisma.wallet.findUnique({ where: { userId: req.userId } });
    if (!wallet) { res.json(success({})); return; }
    const breakdown = await prisma.walletTransaction.groupBy({ by: ['type'], where: { walletId: wallet.id, status: 'COMPLETED', type: { in: ['GIFT', 'TIP', 'MEMBERSHIP', 'SESSION', 'COURSE', 'PRODUCT', 'BRAND_DEAL'] } }, _sum: { netAmount: true } });
    const result = breakdown.map(b => ({ type: b.type, amount: Number(b._sum.netAmount || 0) }));
    res.json(success({ total: Number(wallet.totalEarned), breakdown: result }));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch earnings'));
  }
});

router.post('/deposit', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const schema = z.object({ amount: z.number().positive().max(100000) });
    const body = schema.parse(req.body);
    if (process.env.PAYMENTS_ENABLED !== 'true') {
      res.status(400).json(error('PAYMENTS_DISABLED', 'Payment provider not configured. Set PAYMENTS_ENABLED=true to enable payments.'));
      return;
    }
    res.json(error('NOT_IMPLEMENTED', 'Real payment integration requires Razorpay configuration'));
  } catch (err: any) {
    if (err instanceof z.ZodError) { res.status(400).json(error('VALIDATION_ERROR', err.errors.map(e => e.message).join('; '))); return; }
    res.status(500).json(error('INTERNAL_ERROR', 'Deposit failed'));
  }
});

router.post('/gift', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const schema = z.object({ giftId: z.string(), streamId: z.string(), receiverId: z.string(), quantity: z.number().int().positive().max(100).optional() });
    const body = schema.parse(req.body);
    const quantity = body.quantity || 1;

    const gift = await prisma.gift.findUnique({ where: { id: body.giftId } });
    if (!gift || !gift.isActive) { res.status(404).json(error('NOT_FOUND', 'Gift not found')); return; }
    if (body.receiverId === req.userId) { res.status(400).json(error('BAD_REQUEST', 'Cannot gift yourself')); return; }

    const totalAmount = Number(gift.price) * quantity;
    const platformPct = await getCommission('gift');
    const platformFee = Math.round(totalAmount * platformPct / 100);
    const creatorAmount = totalAmount - platformFee;

    const senderWallet = await prisma.wallet.findUnique({ where: { userId: req.userId } });
    if (!senderWallet || Number(senderWallet.balance) < totalAmount) {
      res.status(400).json(error('INSUFFICIENT_BALANCE', 'Insufficient wallet balance. Please add funds.'));
      return;
    }

    const idempotencyKey = uuid();
    const result = await prisma.$transaction(async (tx) => {
      const senderBalance = await tx.wallet.update({ where: { userId: req.userId }, data: { balance: { decrement: totalAmount } } });
      await tx.walletTransaction.create({ data: { walletId: senderWallet.id, type: 'GIFT', amount: -totalAmount, platformFee: 0, netAmount: -totalAmount, balanceAfter: senderBalance.balance, referenceId: idempotencyKey, description: `Sent ${gift.emoji} ${gift.name} x${quantity}` } });

      let receiverWallet = await tx.wallet.findUnique({ where: { userId: body.receiverId } });
      if (!receiverWallet) { receiverWallet = await tx.wallet.create({ data: { userId: body.receiverId, balance: 0, totalEarned: 0, pendingBalance: 0, withdrawnAmount: 0 } }); }
      const receiverBalance = await tx.wallet.update({ where: { userId: body.receiverId }, data: { balance: { increment: creatorAmount }, totalEarned: { increment: creatorAmount } } });
      await tx.walletTransaction.create({ data: { walletId: receiverWallet.id, type: 'GIFT', amount: creatorAmount, platformFee, netAmount: creatorAmount, balanceAfter: receiverBalance.balance, referenceId: idempotencyKey, description: `Received ${gift.emoji} ${gift.name} x${quantity}` } });

      const giftTx = await tx.giftTransaction.create({ data: { giftId: gift.id, streamId: body.streamId, senderId: req.userId!, receiverId: body.receiverId, quantity, totalAmount, platformFee, creatorAmount, idempotencyKey } });
      return giftTx;
    });

    await prisma.notification.create({ data: { userId: body.receiverId, type: 'GIFT_RECEIVED', title: 'Gift Received', message: `You received ${gift.emoji} ${gift.name} x${quantity}!`, referenceId: result.id } });
    res.json(success(result));
  } catch (err: any) {
    if (err instanceof z.ZodError) { res.status(400).json(error('VALIDATION_ERROR', err.errors.map(e => e.message).join('; '))); return; }
    console.error('Gift error:', err);
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to send gift'));
  }
});

router.post('/tip', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const schema = z.object({ receiverId: z.string(), amount: z.number().positive().max(100000), streamId: z.string().optional(), message: z.string().optional() });
    const body = schema.parse(req.body);
    if (body.receiverId === req.userId) { res.status(400).json(error('BAD_REQUEST', 'Cannot tip yourself')); return; }

    const platformPct = await getCommission('tip');
    const platformFee = Math.round(body.amount * platformPct / 100);
    const creatorAmount = body.amount - platformFee;

    const senderWallet = await prisma.wallet.findUnique({ where: { userId: req.userId } });
    if (!senderWallet || Number(senderWallet.balance) < body.amount) {
      res.status(400).json(error('INSUFFICIENT_BALANCE', 'Insufficient wallet balance'));
      return;
    }

    const idempotencyKey = uuid();
    const result = await prisma.$transaction(async (tx) => {
      const senderBal = await tx.wallet.update({ where: { userId: req.userId }, data: { balance: { decrement: body.amount } } });
      await tx.walletTransaction.create({ data: { walletId: senderWallet.id, type: 'TIP', amount: -body.amount, platformFee: 0, netAmount: -body.amount, balanceAfter: senderBal.balance, referenceId: idempotencyKey, description: body.message || `Tipped ₹${body.amount}` } });

      let receiverWallet = await tx.wallet.findUnique({ where: { userId: body.receiverId } });
      if (!receiverWallet) { receiverWallet = await tx.wallet.create({ data: { userId: body.receiverId, balance: 0, totalEarned: 0, pendingBalance: 0, withdrawnAmount: 0 } }); }
      const receiverBal = await tx.wallet.update({ where: { userId: body.receiverId }, data: { balance: { increment: creatorAmount }, totalEarned: { increment: creatorAmount } } });
      await tx.walletTransaction.create({ data: { walletId: receiverWallet.id, type: 'TIP', amount: creatorAmount, platformFee, netAmount: creatorAmount, balanceAfter: receiverBal.balance, referenceId: idempotencyKey, description: body.message || `Tipped ₹${body.amount}` } });

      const tip = await tx.tip.create({ data: { streamId: body.streamId || null, senderId: req.userId!, receiverId: body.receiverId, amount: body.amount, platformFee, creatorAmount, message: body.message, idempotencyKey } });
      return tip;
    });

    await prisma.notification.create({ data: { userId: body.receiverId, type: 'TIP_RECEIVED', title: 'Tip Received', message: `You received a tip of ₹${body.amount}!`, referenceId: result.id } });
    res.json(success(result));
  } catch (err: any) {
    if (err instanceof z.ZodError) { res.status(400).json(error('VALIDATION_ERROR', err.errors.map(e => e.message).join('; '))); return; }
    console.error('Tip error:', err);
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to send tip'));
  }
});

router.post('/withdraw', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const schema = z.object({ amount: z.number().positive(), method: z.enum(['BANK', 'UPI']), details: z.any() });
    const body = schema.parse(req.body);

    const wallet = await prisma.wallet.findUnique({ where: { userId: req.userId } });
    if (!wallet || Number(wallet.balance) < body.amount) {
      res.status(400).json(error('INSUFFICIENT_BALANCE', 'Insufficient balance for withdrawal'));
      return;
    }

    const withdrawal = await prisma.$transaction(async (tx) => {
      await tx.wallet.update({ where: { userId: req.userId }, data: { balance: { decrement: body.amount }, pendingBalance: { increment: body.amount } } });
      return tx.withdrawal.create({ data: { userId: req.userId!, amount: body.amount, method: body.method, details: body.details, status: 'PENDING' } });
    });

    res.json(success(withdrawal));
  } catch (err: any) {
    if (err instanceof z.ZodError) { res.status(400).json(error('VALIDATION_ERROR', err.errors.map(e => e.message).join('; '))); return; }
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to create withdrawal'));
  }
});

router.get('/withdrawals', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const withdrawals = await prisma.withdrawal.findMany({ where: { userId: req.userId }, orderBy: { createdAt: 'desc' } });
    res.json(success(withdrawals));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch withdrawals'));
  }
});

router.get('/gifts', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const gifts = await prisma.gift.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } });
    res.json(success(gifts));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch gifts'));
  }
});

export default router;
