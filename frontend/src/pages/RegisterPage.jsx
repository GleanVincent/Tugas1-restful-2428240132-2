import { useState } from "react";
import { Link } from "react-router";
import api, { getApiError } from "../api";
import {
  BrandLogoIcon,
  CheckCircleIcon,
  EyeIcon,
} from "../components/Icons";

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    nama: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const passwordLength = formData.password.length;
  const passwordValid = passwordLength >= 8;
  const passwordProgress = Math.min(100, Math.round((passwordLength / 8) * 100));

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};

    if (formData.nama.trim().length < 2) {
      nextErrors.nama = "Nama minimal 2 karakter.";
    }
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
            <span className="auth-visual-kicker">Registrasi Staf</span>
            <h2>Satu akun untuk seluruh operasional apotek.</h2>
            <p>
              Tambahkan, perbarui, dan pantau katalog inventori dengan kontrol
              akses yang aman dan terstruktur.
            </p>
          </div>

          <ul className="auth-feature-list">
            <li>
              <span className="auth-feature-dot" aria-hidden="true" />
              <span>Manajemen katalog obat &amp; kategori sediaan</span>
            </li>
            <li>
              <span className="auth-feature-dot" aria-hidden="true" />
              <span>Relasi langsung dengan direktori pemasok</span>
            </li>
            <li>
              <span className="auth-feature-dot" aria-hidden="true" />
              <span>Pencarian cepat &amp; kontrol hak akses berbasis peran</span>
            </li>
          </ul>
        </aside>

        <div className="auth-form-side">
          <span className="auth-kicker">Registrasi akun</span>
          <h1>Buat akun</h1>
          <p className="redup">
            Lengkapi identitas dasar berikut untuk mulai menggunakan sistem.
          </p>

          <form className="form-data" onSubmit={handleSubmit} noValidate>
            <label>
              Nama pengguna
              <input
                name="nama"
                autoComplete="username"
                value={formData.nama}
                onChange={handleChange}
                placeholder="Contoh: budi_apoteker"
                aria-invalid={Boolean(errors.nama)}
              />
              {errors.nama && <span className="error">{errors.nama}</span>}
            </label>

            <label>
              Kata sandi
              <div className="input-with-action">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Minimal 8 karakter"
                  aria-invalid={Boolean(errors.password)}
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
              {passwordLength > 0 && (
                <div className="password-meter">
                  <div className="password-meter-track">
                    <div
                      className={`password-meter-fill ${passwordValid ? "is-valid" : ""}`}
                      style={{ width: `${passwordProgress}%` }}
                    />
                  </div>
                  <span
                    className={`password-meter-label ${passwordValid ? "is-valid" : ""}`}
                  >
                    {passwordValid
                      ? "Panjang kata sandi memenuhi syarat"
                      : `${passwordLength} / 8 karakter minimum`}
                  </span>
                </div>
              )}
              {errors.password && (
                <span className="error">{errors.password}</span>
              )}
            </label>

            {serverError && (
              <p className="error-alert" role="alert">
                {serverError}
              </p>
            )}

            <button type="submit" disabled={submitting}>
              {submitting ? "Mendaftarkan akun..." : "Buat Akun"}
            </button>
          </form>

          {success ? (
            <div className="hasil-form" role="status">
              <CheckCircleIcon size={18} />
              <span>
                Pendaftaran berhasil! <Link to="/login">Masuk sekarang</Link>.
              </span>
            </div>
          ) : (
            <p className="auth-footnote">
              Sudah punya akun? <Link to="/login">Masuk di sini</Link>
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
