import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { getApiError } from "../api";
import useAuth from "../hooks/useAuth";

export default function LoginPage() {
  const [formData, setFormData] = useState({ nama: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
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
      <section className="auth-card auth-card-split">
        <aside className="auth-visual" aria-label="Tentang sistem">
          <span className="auth-visual-mark">K</span>
          <div>
            <span className="auth-visual-kicker">Sistem Apotik</span>
            <h2>Kelola data dengan lebih teratur.</h2>
            <p>Admin : admin, password: 11111111</p>
            <p>User    : glean, password: 12345678</p>
          </div>
        </aside>
        <div className="auth-form-side">
          <span className="auth-kicker">Selamat datang kembali</span>
          <h1>Masuk</h1>
          <p className="redup">Gunakan akun Anda untuk melanjutkan.</p>
          <form className="form-data" onSubmit={handleSubmit}>
            <label>
              Nama pengguna
              <input
                name="nama"
                value={formData.nama}
                onChange={handleChange}
                placeholder="Masukkan nama"
                required
              />
            </label>
            <label>
              Kata sandi
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Masukkan kata sandi"
                required
              />
            </label>
            {error && <p className="error">{error}</p>}
            <button type="submit" disabled={submitting}>
              {submitting ? "Memeriksa..." : "Masuk ke workspace"}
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
