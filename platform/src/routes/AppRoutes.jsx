  import React, { Suspense, lazy } from "react";
  import { Routes, Route } from "react-router-dom";

  // ── LAYOUTS & SHIELDS  ───────────────
  import DashboardLayout from "../layouts/DashboardLayout";
  import AdminLayout from "../layouts/AdminLayout";
  import ProtectedRoute from "./ProtectedRoute";
  import AdminProtectedRoute from "./AdminProtectedRoute";

  // ── AUTH  ─────────────────────
  import Login from "../pages/auth/Login";
  import Register from "../pages/auth/Register";
  import ForgotPassword from "../pages/auth/ForgotPassword";
  import VerifyOtp from "../pages/auth/VerifyOtp";
  import ResetPassword from "../pages/auth/ResetPassword";
  import RefRedirect from "../pages/auth/RefRedirect";
  import AdminLogin from "../pages/admin/AdminLogin";
  import NotFound from "../pages/NotFound";

  // ── USER PAGES (lazy) ─────────────────────────────────────────
  const Dashboard    = lazy(() => import("../pages/dashboard/Dashboard"));
  const Profile      = lazy(() => import("../pages/dashboard/Profile"));
  const Wallet       = lazy(() => import("../pages/dashboard/Wallet"));
  const Withdraw     = lazy(() => import("../pages/dashboard/Withdraw"));
  const Tasks        = lazy(() => import("../pages/dashboard/Tasks"));
  const Packages      = lazy(() => import("../pages/dashboard/Packages"));
  const Referral     = lazy(() => import("../pages/dashboard/Referral"));
  const Videos       = lazy(() => import("../pages/dashboard/Videos"));
  const Support      = lazy(() => import("../pages/dashboard/Support"));
  const History      = lazy(() => import("../pages/dashboard/History"));
  const Certifications = lazy(() => import("../pages/dashboard/Certifications"));

  // ── ADMIN PAGES (lazy) ────────────────────────────────────────
  const AdminDashboard          = lazy(() => import("../pages/admin/AdminDashboard"));
  const AdminProfile            = lazy(() => import("../pages/admin/AdminProfile"));
  const Users                   = lazy(() => import("../pages/admin/Users"));
  // const UserRequests             = lazy(() => import("../pages/admin/UserRequests"));
  const ManagePackages           = lazy(() => import("../pages/admin/ManagePackages"));
  const ManageTasks              = lazy(() => import("../pages/admin/ManageTasks"));
  const TaskHistory              = lazy(() => import("../pages/admin/TaskHistory"));
  const ManageVideos             = lazy(() => import("../pages/admin/ManageVideos"));
  const ManageLevels             = lazy(() => import("../pages/admin/ManageLevels"));
  const WithdrawRequests         = lazy(() => import("../pages/admin/WithdrawRequests"));
  const WithdrawalReports        = lazy(() => import("../pages/admin/WithdrawalReports"));
  const ReferralData             = lazy(() => import("../pages/admin/ReferralData"));
  const ManagePopups             = lazy(() => import("../pages/admin/ManagePopups"));
  const ManageNotifications      = lazy(() => import("../pages/admin/ManageNotifications"));
  const ManagePushNotifications  = lazy(() => import("../pages/admin/ManagePushNotifications"));
  const PurchaseHistory          = lazy(() => import("../pages/admin/PurchaseHistory"));
  const PurchaseRequests         = lazy(() => import("../pages/admin/PurchaseRequests"));
  const AdminSiteSettings        = lazy(() => import("../pages/admin/AdminSiteSettings"));
  const ManageCertifications = lazy(() => import("../pages/admin/ManageCertifications"));
  const ManageRefunds = lazy(() => import("../pages/admin/ManageRefunds"));

  // ── Loading fallback ──────────────────────────────────────────
  const PageLoader = () => (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-orange-200 border-t-[#FF6B00] animate-spin" />
        <p className="text-slate-400 text-sm font-medium">Loading...</p>
      </div>
    </div>
  );

  const AppRoutes = () => {
    return (
      <Suspense fallback={<PageLoader />}>
        <Routes>

          {/* ── AUTH ── */}
          <Route path="/"                element={<Login />} />
          <Route path="/register"        element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-otp"      element={<VerifyOtp />} />
          <Route path="/reset-password"  element={<ResetPassword />} />
          <Route path="/ref/:code"       element={<RefRedirect />} />

          {/* ── USER DASHBOARD ── */}
          <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
            <Route index          element={<Dashboard />} />
            <Route path="profile" element={<Profile />} />
            <Route path="wallet"  element={<Wallet />} />
            <Route path="withdraw"element={<Withdraw />} />
            <Route path="tasks"   element={<Tasks />} />
            <Route path="packages" element={<Packages />} />
            <Route path="referral"element={<Referral />} />
            <Route path="videos"  element={<Videos />} />
            <Route path="support" element={<Support />} />
            <Route path="history" element={<History />} />
            <Route path="certifications" element={<Certifications />} />
          </Route>

          {/* ── ADMIN LOGIN ── */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* ── ADMIN PANEL ── */}
          <Route path="/admin" element={<AdminProtectedRoute><AdminLayout /></AdminProtectedRoute>}>
            <Route index                      element={<AdminDashboard />} />
            <Route path="profile"             element={<AdminProfile />} />
            <Route path="users"               element={<Users />} />
            {/* <Route path="user-requests"       element={<UserRequests />} /> */}
            <Route path="packages"            element={<ManagePackages />} />
            <Route path="tasks"               element={<ManageTasks />} />
            <Route path="task-history"        element={<TaskHistory />} />
            <Route path="videos"              element={<ManageVideos />} />
            <Route path="levels"              element={<ManageLevels />} />
            <Route path="withdraw-requests"   element={<WithdrawRequests />} />
            <Route path="withdrawal-reports"  element={<WithdrawalReports />} />
            <Route path="referrals"           element={<ReferralData />} />
            <Route path="popups"              element={<ManagePopups />} />
            <Route path="notifications"       element={<ManageNotifications />} />
            <Route path="push-notifications"  element={<ManagePushNotifications />} />
            <Route path="package-History"     element={<PurchaseHistory />} />
            <Route path="purchase-requests"   element={<PurchaseRequests />} />
            <Route path="site-settings"       element={<AdminSiteSettings />} />
            <Route path="certifications"      element={<ManageCertifications />} />
            <Route path="refunds"             element={<ManageRefunds />} />
          </Route>

          {/* ── 404 ── */}
          <Route path="*" element={<NotFound />} />

        </Routes>
      </Suspense>
    );
  };

  export default AppRoutes;