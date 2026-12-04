import { Router, Response } from 'express';
import prisma from '../lib/prisma';
import { success, error } from '../utils/responses';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({ where: { userId: req.userId }, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
      prisma.notification.count({ where: { userId: req.userId } }),
    ]);
    const unreadCount = await prisma.notification.count({ where: { userId: req.userId, isRead: false } });
    res.json({ success: true, data: notifications, unreadCount, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch notifications'));
  }
});

router.post('/read', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    await prisma.notification.updateMany({ where: { userId: req.userId, isRead: false }, data: { isRead: true } });
    res.json(success({ message: 'All notifications marked as read' }));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to mark notifications as read'));
  }
});

router.post('/:id/read', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    await prisma.notification.updateMany({ where: { id: req.params.id, userId: req.userId }, data: { isRead: true } });
    res.json(success({ message: 'Notification marked as read' }));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to mark notification as read'));
  }
});

export default router;
