import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/layout/Layout';
import { PageLoader } from '@/components/ui/Loading';

const Landing = lazy(() => import('@/pages/Landing'));
const Login = lazy(() => import('@/pages/Login'));
const Register = lazy(() => import('@/pages/Register'));
const Explore = lazy(() => import('@/pages/Explore'));
const Live = lazy(() => import('@/pages/Live'));
const Categories = lazy(() => import('@/pages/Categories'));
const StreamPage = lazy(() => import('@/pages/StreamPage'));
const CreatorProfile = lazy(() => import('@/pages/CreatorProfile'));
const Wallet = lazy(() => import('@/pages/Wallet'));
const Dashboard = lazy(() => import('@/pages/Dashboard'));
const AIStudio = lazy(() => import('@/pages/AIStudio'));
const Store = lazy(() => import('@/pages/Store'));
const Courses = lazy(() => import('@/pages/Courses'));
const Communities = lazy(() => import('@/pages/Communities'));
const Notifications = lazy(() => import('@/pages/Notifications'));
const Search = lazy(() => import('@/pages/Search'));
const AdminLayout = lazy(() => import('@/pages/admin/AdminLayout'));
const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard'));
const AdminUsers = lazy(() => import('@/pages/admin/AdminUsers'));
const AdminStreams = lazy(() => import('@/pages/admin/AdminStreams'));
const AdminReports = lazy(() => import('@/pages/admin/AdminReports'));
const AdminTransactions = lazy(() => import('@/pages/admin/AdminTransactions'));
const AdminCategories = lazy(() => import('@/pages/admin/AdminCategories'));
const NotFound = lazy(() => import('@/pages/NotFound'));

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function CreatorRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user || (user.role !== 'CREATOR' && user.role !== 'ADMIN')) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user || user.role !== 'ADMIN') return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/live" element={<Live />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/stream/:id" element={<StreamPage />} />
          <Route path="/creator/:username" element={<CreatorProfile />} />
          <Route path="/search" element={<Search />} />
          <Route path="/wallet" element={<ProtectedRoute><Wallet /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
          <Route path="/dashboard" element={<CreatorRoute><Dashboard /></CreatorRoute>} />
          <Route path="/dashboard/*" element={<CreatorRoute><Dashboard /></CreatorRoute>} />
          <Route path="/ai-studio" element={<CreatorRoute><AIStudio /></CreatorRoute>} />
          <Route path="/store" element={<Store />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/communities" element={<Communities />} />
        </Route>
        <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="streams" element={<AdminStreams />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="transactions" element={<AdminTransactions />} />
          <Route path="categories" element={<AdminCategories />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
