import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { success, error } from '../utils/responses';
import { authenticate, optionalAuth, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where: { isActive: true },
        include: { creator: { select: { id: true, userId: true, user: { select: { id: true, name: true, username: true, avatar: true } } } }, images: true, category: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit, take: limit,
      }),
      prisma.product.count({ where: { isActive: true } }),
    ]);
    res.json({ success: true, data: products, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch products'));
  }
});

router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: { creator: { select: { id: true, userId: true, user: { select: { id: true, name: true, username: true, avatar: true } } } }, images: true, category: true },
    });
    if (!product) { res.status(404).json(error('NOT_FOUND', 'Product not found')); return; }
    res.json(success(product));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch product'));
  }
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await prisma.creatorProfile.findUnique({ where: { userId: req.userId } });
    if (!profile) { res.status(403).json(error('FORBIDDEN', 'Not a creator')); return; }

    const schema = z.object({ name: z.string().min(1), description: z.string().optional(), price: z.number().positive(), stock: z.number().int().min(0).optional(), categoryId: z.string().optional() });
    const body = schema.parse(req.body);
    const product = await prisma.product.create({ data: { creatorId: profile.id, name: body.name, description: body.description, price: body.price, stock: body.stock || 0, categoryId: body.categoryId } });
    res.json(success(product));
  } catch (err: any) {
    if (err instanceof z.ZodError) { res.status(400).json(error('VALIDATION_ERROR', err.errors.map(e => e.message).join('; '))); return; }
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to create product'));
  }
});

router.get('/cart/items', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    let cart = await prisma.cart.findUnique({ where: { userId: req.userId }, include: { items: { include: { product: { include: { images: true } } } } } });
    if (!cart) { cart = await prisma.cart.create({ data: { userId: req.userId! }, include: { items: { include: { product: { include: { images: true } } } } } }); }
    const total = cart.items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
    res.json(success({ ...cart, total }));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch cart'));
  }
});

router.post('/cart/add', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const schema = z.object({ productId: z.string(), quantity: z.number().int().positive().max(10).optional() });
    const body = schema.parse(req.body);
    const product = await prisma.product.findUnique({ where: { id: body.productId } });
    if (!product || !product.isActive) { res.status(404).json(error('NOT_FOUND', 'Product not found')); return; }
    if (product.stock < (body.quantity || 1)) { res.status(400).json(error('OUT_OF_STOCK', 'Insufficient stock')); return; }

    let cart = await prisma.cart.findUnique({ where: { userId: req.userId } });
    if (!cart) { cart = await prisma.cart.create({ data: { userId: req.userId! } }); }

    const existing = await prisma.cartItem.findUnique({ where: { cartId_productId: { cartId: cart.id, productId: body.productId } } });
    if (existing) {
      await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: existing.quantity + (body.quantity || 1) } });
    } else {
      await prisma.cartItem.create({ data: { cartId: cart.id, productId: body.productId, quantity: body.quantity || 1 } });
    }

    res.json(success({ message: 'Added to cart' }));
  } catch (err: any) {
    if (err instanceof z.ZodError) { res.status(400).json(error('VALIDATION_ERROR', err.errors.map(e => e.message).join('; '))); return; }
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to add to cart'));
  }
});

router.post('/orders', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const cart = await prisma.cart.findUnique({ where: { userId: req.userId }, include: { items: { include: { product: true } } } });
    if (!cart || cart.items.length === 0) { res.status(400).json(error('EMPTY_CART', 'Cart is empty')); return; }

    const totalAmount = cart.items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);

    const wallet = await prisma.wallet.findUnique({ where: { userId: req.userId } });
    if (!wallet || Number(wallet.balance) < totalAmount) {
      res.status(400).json(error('INSUFFICIENT_BALANCE', 'Insufficient balance'));
      return;
    }

    const order = await prisma.$transaction(async (tx) => {
      const bal = await tx.wallet.update({ where: { userId: req.userId }, data: { balance: { decrement: totalAmount } } });
      await tx.walletTransaction.create({ data: { walletId: wallet.id, type: 'PRODUCT', amount: -totalAmount, platformFee: 0, netAmount: -totalAmount, balanceAfter: bal.balance, description: `Order purchase` } });

      const createdOrder = await tx.order.create({ data: { userId: req.userId!, totalAmount, status: 'PAID' } });
      for (const item of cart.items) {
        await tx.orderItem.create({ data: { orderId: createdOrder.id, productId: item.productId, quantity: item.quantity, price: Number(item.product.price) } });
        await tx.product.update({ where: { id: item.productId }, data: { stock: { decrement: item.quantity } } });
      }
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      return createdOrder;
    });

    res.json(success(order));
  } catch (err: any) {
    if (err instanceof z.ZodError) { res.status(400).json(error('VALIDATION_ERROR', err.errors.map(e => e.message).join('; '))); return; }
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to create order'));
  }
});

router.get('/orders/my', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const orders = await prisma.order.findMany({ where: { userId: req.userId }, include: { items: { include: { product: true } } }, orderBy: { createdAt: 'desc' } });
    res.json(success(orders));
  } catch {
    res.status(500).json(error('INTERNAL_ERROR', 'Failed to fetch orders'));
  }
});

export default router;
