import { useState } from "react";
import {
  BrowserRouter,
  Navigate,
  NavLink,
  Route,
  Routes,
} from "react-router";
import { AuthProvider } from "./context/AuthContext.jsx";
import ConfirmDialog from "./components/ConfirmDialog";
import useAuth from "./hooks/useAuth";
import LoginPage from "./pages/LoginPage";
import ObatPage from "./pages/ObatPage";
import PemasokPage from "./pages/PemasokPage";
import RegisterPage from "./pages/RegisterPage";

function ProtectedRoute({ children }) {
  const { user, checking } = useAuth();
  if (checking) return <main className="konten">Memeriksa sesi...</main>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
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
        <div className="app-brand">
          <span className="brand-mark" aria-hidden="true">+</span>
          <div>
            <strong>SIAP</strong>
            <span className="brand-subtitle">NPM 2428240132</span>
          </div>
        </div>
        <nav aria-label="Navigasi utama">
          {user ? (
            <>
              <NavLink to="/obat">Obat</NavLink>
              <NavLink to="/pemasok">Pemasok</NavLink>
              <button
                className="nav-button"
                type="button"
                onClick={() => setLogoutConfirmOpen(true)}
              >
                Keluar ({user.nama})
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register">Register</NavLink>
            </>
          )}
        </nav>
      </header>
      {sessionError && <p className="error session-error">{sessionError}</p>}
      <Routes>
        <Route
          path="/"
          element={
            checking ? (
              <main className="konten">Memeriksa sesi...</main>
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
            <Navigate to={checking ? "/login" : user ? "/obat" : "/login"} replace />
          }
        />
      </Routes>
      {logoutConfirmOpen && (
        <ConfirmDialog
          title="Keluar dari akun?"
          message="Kamu perlu login kembali untuk mengelola data apotek."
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
