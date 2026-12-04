import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { success, error } from '../utils/responses';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/creator/:creatorId', async (req: AuthRequest, res: Response) => {
  try {
    const profile = await prisma.creatorProfile.findUnique({ where: { userId: req.params.creatorId } });
    if (!profile) { res.status(404).json(error('NOT_FOUND', 'Creator not found')); return; }
    const bookings = await prisma.booking.findMany({ where: { creatorId: req.params.creatorId, status: { in: ['PENDING', 'CONFIRMED'] } }, orderBy: { scheduledAt: 'asc' } });
    res.json(success(bookings));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch bookings'));
  }
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const schema = z.object({ creatorId: z.string(), title: z.string().min(1), description: z.string().optional(), duration: z.number().int().positive(), amount: z.number().positive(), scheduledAt: z.string().datetime() });
    const body = schema.parse(req.body);

    const creatorProfile = await prisma.creatorProfile.findUnique({ where: { userId: body.creatorId } });
    if (!creatorProfile) { res.status(404).json(error('NOT_FOUND', 'Creator not found')); return; }

    const wallet = await prisma.wallet.findUnique({ where: { userId: req.userId } });
    if (!wallet || Number(wallet.balance) < body.amount) {
      res.status(400).json(error('INSUFFICIENT_BALANCE', 'Insufficient balance'));
      return;
    }

    const platformFee = Math.round(body.amount * 10 / 100);

    const booking = await prisma.$transaction(async (tx) => {
      const bal = await tx.wallet.update({ where: { userId: req.userId }, data: { balance: { decrement: body.amount } } });
      await tx.walletTransaction.create({ data: { walletId: wallet.id, type: 'SESSION', amount: -body.amount, platformFee: 0, netAmount: -body.amount, balanceAfter: bal.balance, description: `Booked session: ${body.title}` } });

      let creatorWallet = await tx.wallet.findUnique({ where: { userId: body.creatorId } });
      if (creatorWallet) {
        const creatorAmount = body.amount - platformFee;
        const crBal = await tx.wallet.update({ where: { userId: body.creatorId }, data: { balance: { increment: creatorAmount }, totalEarned: { increment: creatorAmount } } });
        await tx.walletTransaction.create({ data: { walletId: creatorWallet.id, type: 'SESSION', amount: creatorAmount, platformFee, netAmount: creatorAmount, balanceAfter: crBal.balance, description: `Session booked: ${body.title}` } });
      }

      return tx.booking.create({ data: { creatorId: body.creatorId, bookerId: req.userId!, title: body.title, description: body.description, duration: body.duration, amount: body.amount, platformFee, scheduledAt: new Date(body.scheduledAt), status: 'PENDING' } });
    });

    await prisma.notification.create({ data: { userId: body.creatorId, type: 'BOOKING', title: 'New Booking', message: `Someone booked a session: ${body.title}` } });
    res.json(success(booking));
  } catch (err: any) {
    if (err instanceof z.ZodError) { res.status(400).json(error('VALIDATION_ERROR', err.errors.map(e => e.message).join('; '))); return; }
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to create booking'));
  }
});

router.get('/my', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const bookings = await prisma.booking.findMany({ where: { bookerId: req.userId }, orderBy: { scheduledAt: 'desc' } });
    res.json(success(bookings));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch bookings'));
  }
});

router.post('/:id/cancel', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const booking = await prisma.booking.findUnique({ where: { id: req.params.id } });
    if (!booking) { res.status(404).json(error('NOT_FOUND', 'Booking not found')); return; }
    if (booking.bookerId !== req.userId && booking.creatorId !== req.userId) {
      res.status(403).json(error('FORBIDDEN', 'Not authorized'));
      return;
    }
    if (booking.status === 'CANCELLED' || booking.status === 'COMPLETED') {
      res.status(400).json(error('BAD_REQUEST', 'Cannot cancel this booking'));
      return;
    }

    await prisma.$transaction(async (tx) => {
      await tx.booking.update({ where: { id: req.params.id }, data: { status: 'CANCELLED' } });
      const wallet = await tx.wallet.findUnique({ where: { userId: booking.bookerId } });
      if (wallet) {
        const bal = await tx.wallet.update({ where: { userId: booking.bookerId }, data: { balance: { increment: Number(booking.amount) } } });
        await tx.walletTransaction.create({ data: { walletId: wallet.id, type: 'SESSION', amount: Number(booking.amount), platformFee: 0, netAmount: Number(booking.amount), balanceAfter: bal.balance, description: `Refund for cancelled session: ${booking.title}` } });
      }
    });

    res.json(success({ message: 'Booking cancelled and refunded' }));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to cancel booking'));
  }
});

export default router;
