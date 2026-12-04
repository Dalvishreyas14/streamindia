import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import { errorHandler } from './middleware/errorHandler';

import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import streamRoutes from './routes/streams';
import walletRoutes from './routes/wallet';
import creatorRoutes from './routes/creator';
import categoryRoutes from './routes/categories';
import membershipRoutes from './routes/memberships';
import bookingRoutes from './routes/bookings';
import courseRoutes from './routes/courses';
import productRoutes from './routes/products';
import communityRoutes from './routes/communities';
import notificationRoutes from './routes/notifications';
import reportRoutes from './routes/reports';
import campaignRoutes from './routes/campaigns';
import adminRoutes from './routes/admin';

const app = express();
const server = createServer(app);
const io = new SocketServer(server, {
  cors: { origin: process.env.WEB_PORT ? `http://localhost:${process.env.WEB_PORT}` : 'http://localhost:5173', credentials: true },
});

app.use(helmet());
app.use(cors({ origin: process.env.WEB_PORT ? `http://localhost:${process.env.WEB_PORT}` : 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(cookieParser());

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200, standardHeaders: true, legacyHeaders: false });
app.use('/api/', limiter);

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/streams', streamRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/creator', creatorRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/memberships', membershipRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/products', productRoutes);
app.use('/api/communities', communityRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (_req, res) => { res.json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString() } }); });

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('join_stream', (streamId: string) => { socket.join(`stream:${streamId}`); });
  socket.on('leave_stream', (streamId: string) => { socket.leave(`stream:${streamId}`); });
  socket.on('chat_message', (data: { streamId: string; message: any }) => { io.to(`stream:${data.streamId}`).emit('new_message', data.message); });
  socket.on('send_gift', (data: { streamId: string; gift: any }) => { io.to(`stream:${data.streamId}`).emit('gift_animation', data.gift); });
  socket.on('send_like', (data: { streamId: string }) => { io.to(`stream:${data.streamId}`).emit('new_like', data); });
  socket.on('viewer_update', (data: { streamId: string; count: number }) => { io.to(`stream:${data.streamId}`).emit('viewer_count', data.count); });

  socket.on('join_user', (userId: string) => { socket.join(`user:${userId}`); });
  socket.on('join_community', (communityId: string) => { socket.join(`community:${communityId}`); });

  socket.on('disconnect', () => { console.log('Client disconnected:', socket.id); });
});

app.use(errorHandler);

const PORT = parseInt(process.env.API_PORT || '4000', 10);
server.listen(PORT, () => {
  console.log(`StreamIndia API running on port ${PORT}`);
});

export { app, server, io };
