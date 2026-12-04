export enum UserRole {
  USER = 'USER',
  CREATOR = 'CREATOR',
  BRAND = 'BRAND',
  ADMIN = 'ADMIN',
}

export enum StreamStatus {
  SCHEDULED = 'SCHEDULED',
  LIVE = 'LIVE',
  ENDED = 'ENDED',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

export enum WithdrawalStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export enum BookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum OrderStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}

export enum ReportReason {
  SPAM = 'SPAM',
  HARASSMENT = 'HARASSMENT',
  HATE = 'HATE',
  SEXUAL_CONTENT = 'SEXUAL_CONTENT',
  VIOLENCE = 'VIOLENCE',
  SCAM = 'SCAM',
  COPYRIGHT = 'COPYRIGHT',
  OTHER = 'OTHER',
}

export enum ModerationStatus {
  PENDING = 'PENDING',
  REVIEWED = 'REVIEWED',
  DISMISSED = 'DISMISSED',
  WARNED = 'WARNED',
  SUSPENDED = 'SUSPENDED',
  BANNED = 'BANNED',
}

export enum NotificationType {
  NEW_FOLLOWER = 'NEW_FOLLOWER',
  NEW_SUBSCRIBER = 'NEW_SUBSCRIBER',
  GIFT_RECEIVED = 'GIFT_RECEIVED',
  TIP_RECEIVED = 'TIP_RECEIVED',
  STREAM_STARTING = 'STREAM_STARTING',
  MENTION = 'MENTION',
  COMMENT = 'COMMENT',
  BOOKING = 'BOOKING',
  COURSE_PURCHASE = 'COURSE_PURCHASE',
  PRODUCT_SALE = 'PRODUCT_SALE',
  BRAND_INVITATION = 'BRAND_INVITATION',
  WITHDRAWAL_UPDATE = 'WITHDRAWAL_UPDATE',
}

export enum TransactionType {
  GIFT = 'GIFT',
  TIP = 'TIP',
  MEMBERSHIP = 'MEMBERSHIP',
  SESSION = 'SESSION',
  COURSE = 'COURSE',
  PRODUCT = 'PRODUCT',
  BRAND_DEAL = 'BRAND_DEAL',
  WITHDRAWAL = 'WITHDRAWAL',
  DEPOSIT = 'DEPOSIT',
  PLATFORM_FEE = 'PLATFORM_FEE',
}

export enum CourseDifficulty {
  BEGINNER = 'BEGINNER',
  INTERMEDIATE = 'INTERMEDIATE',
  ADVANCED = 'ADVANCED',
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  username: string;
  role: UserRole;
  avatar?: string | null;
}

export interface StreamData {
  id: string;
  title: string;
  description?: string | null;
  status: StreamStatus;
  viewerCount: number;
  likeCount: number;
  streamKey?: string;
  category?: { name: string; slug: string; emoji?: string | null } | null;
  creator: {
    id: string;
    name: string;
    username: string;
    avatar?: string | null;
    isVerified: boolean;
  };
}

export interface ChatMessageData {
  id: string;
  content: string;
  type: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    username: string;
    avatar?: string | null;
    role: UserRole;
  };
}

export interface GiftData {
  id: string;
  name: string;
  emoji: string;
  price: number;
  animation?: string;
}

export interface WalletData {
  id: string;
  balance: number;
  totalEarned: number;
  pendingBalance: number;
  withdrawnAmount: number;
}

export interface TransactionData {
  id: string;
  type: TransactionType;
  amount: number;
  platformFee: number;
  netAmount: number;
  status: PaymentStatus;
  referenceId?: string | null;
  description?: string | null;
  createdAt: string;
}

export interface CreatorAnalyticsData {
  totalViewers: number;
  peakViewers: number;
  averageWatchTime: number;
  followersGained: number;
  giftRevenue: number;
  tipRevenue: number;
  membershipRevenue: number;
  totalEarnings: number;
}

export interface PlatformConfig {
  giftCommission: number;
  tipCommission: number;
  membershipCommission: number;
  sessionCommission: number;
  courseCommission: number;
  shoppingCommission: number;
}
