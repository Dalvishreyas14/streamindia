export interface User {
  id: string;
  email: string;
  name: string;
  username: string;
  role: 'USER' | 'CREATOR' | 'BRAND' | 'ADMIN';
  avatar?: string | null;
  bio?: string | null;
  isVerified?: boolean;
  creatorProfile?: { id: string; totalFollowers: number; isVerified: boolean; streamingHours?: number } | null;
  wallet?: { balance: number; totalEarned: number; pendingBalance?: number; withdrawnAmount?: number } | null;
  _count?: { following: number; followers: number };
  isFollowing?: boolean;
}

export interface Stream {
  id: string;
  title: string;
  description?: string | null;
  status: 'SCHEDULED' | 'LIVE' | 'ENDED';
  viewerCount: number;
  likeCount: number;
  streamKey?: string;
  createdAt: string;
  creator: { id: string; userId: string; totalFollowers: number; user: User };
  category?: { name: string; slug: string; emoji?: string } | null;
}

export interface ChatMessage {
  id: string;
  content: string;
  type: string;
  createdAt: string;
  user: { id: string; name: string; username: string; avatar?: string | null; role: string };
}

export interface Gift {
  id: string;
  name: string;
  emoji: string;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
  creator: { id: string; userId: string; user: User };
  images: { id: string; url: string; alt?: string }[];
  category?: { name: string; slug: string };
}

export interface Course {
  id: string;
  title: string;
  description?: string;
  price: number;
  thumbnail?: string;
  difficulty: string;
  studentCount: number;
  rating: number;
  creator: { id: string; userId: string; user: User };
  category?: { name: string; slug: string };
  lessons?: { id: string; title: string; duration?: number }[];
}

export interface Community {
  id: string;
  name: string;
  description?: string;
  image?: string;
  memberCount: number;
  creator: { id: string; user: User };
}

export interface Wallet {
  id: string;
  balance: number;
  totalEarned: number;
  pendingBalance: number;
  withdrawnAmount: number;
  thisMonth?: number;
  today?: number;
}

export interface Transaction {
  id: string;
  type: string;
  amount: number;
  platformFee: number;
  netAmount: number;
  status: string;
  referenceId?: string;
  description?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  referenceId?: string;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: { code: string; message: string };
  pagination?: { page: number; limit: number; total: number; totalPages: number };
  unreadCount?: number;
}
