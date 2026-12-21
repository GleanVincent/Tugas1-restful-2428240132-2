import { useState } from "react";
import {
  BrowserRouter,
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
} from "react-router";
import { AuthProvider } from "./context/AuthContext.jsx";
import ConfirmDialog from "./components/ConfirmDialog";
import {
  BrandLogoIcon,
  LogoutIcon,
  PillIcon,
  TruckIcon,
} from "./components/Icons";
import useAuth from "./hooks/useAuth";
import LoginPage from "./pages/LoginPage";
import ObatPage from "./pages/ObatPage";
import PemasokPage from "./pages/PemasokPage";
import RegisterPage from "./pages/RegisterPage";

function SessionLoader() {
  return (
    <main className="konten session-loader">
      <div className="session-loader-card" role="status" aria-live="polite">
        <span className="spinner" aria-hidden="true" />
        <span>Memeriksa sesi pengguna...</span>
      </div>
    </main>
  );
}

function ProtectedRoute({ children }) {
  const { user, checking } = useAuth();
  if (checking) return <SessionLoader />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function AppRoutes() {
  const { user, checking, sessionError, logout } = useAuth();
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  function confirmLogout() {
    logout();
    setLogoutConfirmOpen(false);
  }

  return (
    <>
      <header className="app-header">
        <div className="app-header-inner">
          <Link className="app-brand" to={user ? "/obat" : "/login"}>
            <span className="brand-mark">
              <BrandLogoIcon size={20} />
            </span>
            <div className="brand-copy">
              <div className="brand-title-row">
                <strong>SIAP</strong>
                <span className="brand-npm">NPM 2428240132</span>
              </div>
              <span className="brand-subtitle">Sistem Informasi Apotek</span>
            </div>
          </Link>

          <div className="app-nav-group">
            <nav className="app-nav" aria-label="Navigasi utama">
              {user ? (
                <>
                  <NavLink to="/obat">
                    <PillIcon size={16} />
                    <span>Obat</span>
                  </NavLink>
                  <NavLink to="/pemasok">
                    <TruckIcon size={16} />
                    <span>Pemasok</span>
                  </NavLink>
                </>
              ) : (
                <>
                  <NavLink to="/login">Masuk</NavLink>
                  <NavLink to="/register">Daftar</NavLink>
                </>
              )}
            </nav>

            {user && (
              <div className="user-pill">
                <span className="user-avatar" aria-hidden="true">
                  {getInitials(user.nama)}
                </span>
                <div className="user-meta">
                  <span className="user-name">{user.nama}</span>
                  <span className="user-role">
                    {user.role === "admin" ? "Admin" : "User"}
                  </span>
                </div>
                <button
                  className="logout-button"
                  type="button"
                  onClick={() => setLogoutConfirmOpen(true)}
                  aria-label="Keluar dari akun"
                >
                  <LogoutIcon size={15} />
                  <span>Keluar</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {sessionError && (
        <p className="session-error" role="alert">
          {sessionError}
        </p>
      )}

      <Routes>
        <Route
          path="/"
          element={
            checking ? (
              <SessionLoader />
            ) : (
              <Navigate to={user ? "/obat" : "/login"} replace />
            )
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/obat"
          element={
            <ProtectedRoute>
              <ObatPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pemasok"
          element={
            <ProtectedRoute>
              <PemasokPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="*"
          element={
            <Navigate
              to={checking ? "/login" : user ? "/obat" : "/login"}
              replace
            />
          }
        />
      </Routes>

      {logoutConfirmOpen && (
        <ConfirmDialog
          title="Keluar dari akun?"
          message="Kamu perlu masuk kembali untuk mengelola data obat dan pemasok apotek."
          confirmLabel="Ya, keluar"
          variant="neutral"
          onCancel={() => setLogoutConfirmOpen(false)}
          onConfirm={confirmLogout}
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
