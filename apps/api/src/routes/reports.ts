import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { success, error } from '../utils/responses';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const schema = z.object({ targetType: z.string(), targetId: z.string(), reason: z.enum(['SPAM', 'HARASSMENT', 'HATE', 'SEXUAL_CONTENT', 'VIOLENCE', 'SCAM', 'COPYRIGHT', 'OTHER']), message: z.string().optional() });
    const body = schema.parse(req.body);
    const report = await prisma.report.create({ data: { reporterId: req.userId!, targetType: body.targetType, targetId: body.targetId, reason: body.reason, message: body.message } });
    res.json(success(report));
  } catch (err: any) {
    if (err instanceof z.ZodError) { res.status(400).json(error('VALIDATION_ERROR', err.errors.map(e => e.message).join('; '))); return; }
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to create report'));
  }
});

export default router;
