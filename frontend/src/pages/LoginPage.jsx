import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { getApiError } from "../api";
import { BrandLogoIcon, EyeIcon, KeyIcon } from "../components/Icons";
import useAuth from "../hooks/useAuth";

const DEMO_ACCOUNTS = [
  { label: "Akun Admin", role: "Akses Penuh", nama: "admin", password: "11111111" },
  { label: "Akun User", role: "Operasional", nama: "glean", password: "12345678" },
];

export default function LoginPage() {
  const [formData, setFormData] = useState({ nama: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  function applyDemoAccount(account) {
    setFormData({ nama: account.nama, password: account.password });
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(formData);
      navigate("/obat", { replace: true });
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="konten auth-page">
      <section className="auth-card-split">
        <aside className="auth-visual" aria-label="Tentang sistem">
          <div className="auth-visual-top">
            <span className="auth-visual-mark">
              <BrandLogoIcon size={22} />
            </span>
            <div className="auth-visual-brand">
              <strong>SIAP</strong>
              <span>Sistem Informasi Apotek</span>
            </div>
          </div>

          <div>
            <span className="auth-visual-kicker">Manajemen Farmasi</span>
            <h2>Kelola inventori obat &amp; pemasok secara terukur.</h2>
            <p>
              Pantau stok katalog obat, kategori sediaan, dan daftar mitra
              pemasok dalam satu workspace yang rapi.
            </p>
          </div>

          <div className="demo-accounts">
            <span className="demo-accounts-title">
              <KeyIcon size={14} />
              <span>Akun Demo (klik untuk isi otomatis)</span>
            </span>
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.nama}
                type="button"
                className="demo-account-btn"
                onClick={() => applyDemoAccount(account)}
              >
                <div className="demo-account-info">
                  <strong>{account.label}</strong>
                  <span>
                    {account.nama} / {account.password}
                  </span>
                </div>
                <span className="demo-account-pill">{account.role}</span>
              </button>
            ))}
          </div>
        </aside>

        <div className="auth-form-side">
          <span className="auth-kicker">Selamat datang kembali</span>
          <h1>Masuk</h1>
          <p className="redup">
            Gunakan kredensial akun Anda untuk mengakses dashboard apotek.
          </p>

          <form className="form-data" onSubmit={handleSubmit}>
            <label>
              Nama pengguna
              <input
                name="nama"
                autoComplete="username"
                value={formData.nama}
                onChange={handleChange}
                placeholder="Masukkan nama pengguna"
                required
              />
            </label>

            <label>
              Kata sandi
              <div className="input-with-action">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Masukkan kata sandi"
                  required
                />
                <button
                  type="button"
                  className="input-action-btn"
                  aria-label={
                    showPassword
                      ? "Sembunyikan kata sandi"
                      : "Tampilkan kata sandi"
                  }
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  <EyeIcon size={17} hidden={showPassword} />
                </button>
              </div>
            </label>

            {error && (
              <p className="error-alert" role="alert">
                {error}
              </p>
            )}

            <button type="submit" disabled={submitting}>
              {submitting ? "Memeriksa kredensial..." : "Masuk ke Workspace"}
            </button>
          </form>

          <p className="auth-footnote">
            Belum punya akun? <Link to="/register">Buat akun baru</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
