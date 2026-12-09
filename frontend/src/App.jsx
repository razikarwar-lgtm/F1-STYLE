import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import RegisterPage from "./pages/RegisterPage";
import VerifyOtpPage from "./pages/VerifyOtpPage";
import LoginPage from "./pages/LoginPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import ProfilePage from "./pages/ProfilePage";
import EditProfilePage from "./pages/EditProfilePage";
import ChangePasswordPage from "./pages/ChangePasswordPage";
import VerifyEmailChangePage from "./pages/VerifyEmailChangePage";
import AddressesPage from "./pages/AddressesPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import BlockedPage from "./pages/BlockedPage";
import Error404Page from "./pages/Error404Page";
import Error500Page from "./pages/Error500Page";

function ProtectedCustomerRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.isStaff) return <Navigate to="/admin/users" replace />;
  return children;
}

function ProtectedAdminRoute({ children }) {
  const { user } = useAuth();
  if (!user || !user.isStaff) return <Navigate to="/admin/login" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify-otp" element={<VerifyOtpPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/blocked" element={<BlockedPage />} />
          <Route path="/server-error" element={<Error500Page />} />

          <Route path="/profile" element={<ProtectedCustomerRoute><ProfilePage /></ProtectedCustomerRoute>} />
          <Route path="/profile/edit" element={<ProtectedCustomerRoute><EditProfilePage /></ProtectedCustomerRoute>} />
          <Route path="/profile/change-password" element={<ProtectedCustomerRoute><ChangePasswordPage /></ProtectedCustomerRoute>} />
          <Route path="/profile/verify-email" element={<ProtectedCustomerRoute><VerifyEmailChangePage /></ProtectedCustomerRoute>} />
          <Route path="/addresses" element={<ProtectedCustomerRoute><AddressesPage /></ProtectedCustomerRoute>} />

          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin/users" element={<ProtectedAdminRoute><AdminUsersPage /></ProtectedAdminRoute>} />

          <Route path="*" element={<Error404Page />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}