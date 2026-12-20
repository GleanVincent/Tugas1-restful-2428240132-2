import { useState } from "react";
import { Link } from "react-router";
import api, { getApiError } from "../api";

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    nama: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};

    if (!formData.nama.trim()) nextErrors.nama = "Nama wajib diisi.";
    if (formData.password.length < 8) {
      nextErrors.password = "Password minimal 8 karakter.";
    }

    setErrors(nextErrors);
    setServerError("");
    setSuccess(false);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await api.post("/Auth/register", {
        nama: formData.nama.trim(),
        password: formData.password,
      });
      setSuccess(true);
      setFormData({ nama: "", password: "" });
    } catch (error) {
      setServerError(getApiError(error));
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
            <h2>Satu akun untuk seluruh operasional apotek.</h2>
            <p>Tambahkan, perbarui, dan pantau data inventori dengan akses yang terkelola.</p>
          </div>
        </aside>
        <div className="auth-form-side">
          <span className="auth-kicker">Registrasi akun</span>
          <h1>Buat akun</h1>
          <p className="redup">Isi identitas dasar untuk mulai menggunakan sistem.</p>
          <form className="form-data" onSubmit={handleSubmit} noValidate>
            <label>
              Nama pengguna
              <input
                name="nama"
                value={formData.nama}
                onChange={handleChange}
                placeholder="Nama Anda"
              />
              {errors.nama && <span className="error">{errors.nama}</span>}
            </label>
            <label>
              Kata sandi
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimal 8 karakter"
              />
              {errors.password && (
                <span className="error">{errors.password}</span>
              )}
            </label>
            {serverError && <p className="error">{serverError}</p>}
            <button type="submit" disabled={submitting}>
              {submitting ? "Mendaftarkan..." : "Buat akun"}
            </button>
          </form>
          {success ? (
            <p className="hasil-form">
              Pendaftaran berhasil. <Link to="/login">Silakan masuk.</Link>
            </p>
          ) : (
            <p className="auth-footnote">
              Sudah punya akun? <Link to="/login">Masuk</Link>
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
