import { useMemo, useState } from "react";
import api, { getApiError } from "../api";
import ConfirmDialog from "../components/ConfirmDialog";
import {
  CloseIcon,
  EditIcon,
  EmptyBoxIcon,
  MapPinIcon,
  PlusIcon,
  SearchIcon,
  ShieldIcon,
  TrashIcon,
  TruckIcon,
} from "../components/Icons";
import Toast from "../components/Toast";
import useApiData from "../hooks/useApiData";
import useAuth from "../hooks/useAuth";

function SkeletonTable() {
  return (
    <div className="skeleton-list" aria-label="Memuat data pemasok">
      <div className="skeleton-row" />
      <div className="skeleton-row" />
      <div className="skeleton-row" />
      <div className="skeleton-row" />
    </div>
  );
}

function FormPemasok({ pemasok, onCancel, onSuccess, reload }) {
  const [formData, setFormData] = useState(() => ({
    kode: pemasok?.kode || "",
    nama: pemasok?.nama || "",
    alamat: {
      jalan: pemasok?.alamat?.jalan || "",
      kota: pemasok?.alamat?.kota || "",
    },
  }));
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const isEditing = Boolean(pemasok);

  function handleChange(event) {
    const { name, value } = event.target;
    const [group, field] = name.split(".");

    if (group === "alamat") {
      setFormData((current) => ({
        ...current,
        alamat: { ...current.alamat, [field]: value },
      }));
    } else {
      setFormData((current) => ({ ...current, [name]: value }));
    }

    setErrors((current) => {
      const nextErrors = { ...current };
      delete nextErrors[name];
      return nextErrors;
    });
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};

    if (!formData.kode.trim()) {
      nextErrors.kode = "Kode pemasok wajib diisi.";
    }
    if (!formData.nama.trim()) {
      nextErrors.nama = "Nama pemasok wajib diisi.";
    }
    if (!formData.alamat.jalan.trim()) {
      nextErrors["alamat.jalan"] = "Alamat jalan wajib diisi.";
    }
    if (!formData.alamat.kota.trim()) {
      nextErrors["alamat.kota"] = "Kota wajib diisi.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setError("");
    setSubmitting(true);

    try {
      const payload = {
        kode: formData.kode.trim(),
        nama: formData.nama.trim(),
        alamat: {
          jalan: formData.alamat.jalan.trim(),
          kota: formData.alamat.kota.trim(),
        },
      };

      if (isEditing) {
        await api.put(`/Pemasok/${pemasok._id}`, payload);
        onSuccess(`Data pemasok "${payload.nama}" berhasil diperbarui.`);
        onCancel();
      } else {
        await api.post("/Pemasok", payload);
        onSuccess(`Pemasok "${payload.nama}" berhasil ditambahkan.`);
        setFormData({ kode: "", nama: "", alamat: { jalan: "", kota: "" } });
        setErrors({});
      }
      reload();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      className={`form-data ${isEditing ? "is-editing" : ""}`}
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="panel-heading">
        <span
          className={`panel-icon ${isEditing ? "is-editing" : ""}`}
          aria-hidden="true"
        >
          {isEditing ? <EditIcon size={18} /> : <PlusIcon size={18} />}
        </span>
        <div>
          <h2>{isEditing ? "Ubah Data Pemasok" : "Tambah Pemasok Baru"}</h2>
          <p>
            {isEditing
              ? "Perbarui profil dan alamat mitra pemasok."
              : "Daftarkan mitra distribusi obat baru."}
          </p>
        </div>
      </div>

      {isEditing && (
        <div className="edit-mode-banner" role="status">
          <span>
            Mode edit: <strong>{pemasok.kode}</strong> · {pemasok.nama}
          </span>
        </div>
      )}

      <label>
        Kode Pemasok
        <input
          name="kode"
          value={formData.kode}
          onChange={handleChange}
          placeholder="Contoh: PMS001"
          aria-invalid={Boolean(errors.kode)}
        />
        {errors.kode && <span className="error">{errors.kode}</span>}
      </label>

      <label>
        Nama Pemasok
        <input
          name="nama"
          value={formData.nama}
          onChange={handleChange}
          placeholder="Nama perusahaan atau distributor"
          aria-invalid={Boolean(errors.nama)}
        />
        {errors.nama && <span className="error">{errors.nama}</span>}
      </label>

      <label>
        Alamat Jalan
        <input
          name="alamat.jalan"
          value={formData.alamat.jalan}
          onChange={handleChange}
          placeholder="Nama jalan dan nomor gedung"
          aria-invalid={Boolean(errors["alamat.jalan"])}
        />
        {errors["alamat.jalan"] && (
          <span className="error">{errors["alamat.jalan"]}</span>
        )}
      </label>

      <label>
        Kota
        <input
          name="alamat.kota"
          value={formData.alamat.kota}
          onChange={handleChange}
          placeholder="Contoh: Jakarta"
          aria-invalid={Boolean(errors["alamat.kota"])}
        />
        {errors["alamat.kota"] && (
          <span className="error">{errors["alamat.kota"]}</span>
        )}
      </label>

      {error && (
        <p className="error-alert" role="alert">
          {error}
        </p>
      )}

      <div className="form-actions">
        <button type="submit" disabled={submitting}>
          {submitting
            ? "Menyimpan..."
            : isEditing
              ? "Simpan Perubahan"
              : "Simpan Pemasok"}
        </button>
        {isEditing && (
          <button
            type="button"
            className="btn-secondary"
            onClick={onCancel}
            disabled={submitting}
          >
            Batal
          </button>
        )}
      </div>
    </form>
  );
}

function TabelPemasok({
  data,
  isAdmin,
  editingId,
  onEdit,
  onDelete,
  deletingId,
}) {
  return (
    <div className="tabel-wrap">
      <table aria-label="Daftar data pemasok">
        <thead>
          <tr>
            <th className="col-index">No.</th>
            <th>Kode</th>
            <th>Nama Pemasok</th>
            <th>Lokasi</th>
            <th className="action-col-head">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {data.map((pemasok, index) => {
            const isRowEditing = editingId === pemasok._id;

            return (
              <tr
                key={pemasok._id}
                className={isRowEditing ? "is-editing" : undefined}
              >
                <td data-label="No." className="col-index">
                  {String(index + 1).padStart(2, "0")}
                </td>
                <td data-label="Kode Pemasok">
                  <span className="code-chip">{pemasok.kode}</span>
                </td>
                <td data-label="Nama Pemasok">
                  <span className="entity-name">{pemasok.nama}</span>
                </td>
                <td data-label="Lokasi">
                  <div className="supplier-location">
                    <strong>{pemasok.alamat?.jalan || "-"}</strong>
                    <span className="supplier-city">
                      <MapPinIcon size={13} />
                      <span>{pemasok.alamat?.kota || "-"}</span>
                    </span>
                  </div>
                </td>
                <td data-label="Aksi">
                  <div className="row-actions">
                    <button
                      type="button"
                      className={`action-btn ${isRowEditing ? "is-active-edit" : ""}`}
                      aria-label={`Edit pemasok ${pemasok.nama}`}
                      onClick={() => onEdit(pemasok)}
                    >
                      <EditIcon size={14} />
                      <span>{isRowEditing ? "Sedang diubah" : "Ubah"}</span>
                    </button>
                    {isAdmin && (
                      <button
                        type="button"
                        className="action-btn delete-button"
                        aria-label={`Hapus pemasok ${pemasok.nama}`}
                        onClick={() => onDelete(pemasok)}
                        disabled={Boolean(deletingId)}
                      >
                        <TrashIcon size={14} />
                        <span>
                          {deletingId === pemasok._id
                            ? "Menghapus..."
                            : "Hapus"}
                        </span>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function PemasokPage() {
  const { data, loading, error, reload } = useApiData("/Pemasok");
  const { user } = useAuth();
  const [editingPemasok, setEditingPemasok] = useState(null);
  const [editRevision, setEditRevision] = useState(0);
  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  const stats = useMemo(() => {
    const cities = new Set(
      data
        .map((item) => item.alamat?.kota?.trim().toLowerCase())
        .filter(Boolean),
    );
    return {
      total: data.length,
      cityCount: cities.size,
    };
  }, [data]);

  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredPemasok = data.filter((item) =>
    [item.kode, item.nama, item.alamat?.jalan, item.alamat?.kota].some(
      (value) => String(value || "").toLowerCase().includes(normalizedSearch),
    ),
  );

  function cancelEdit() {
    setEditingPemasok(null);
  }

  function startEditing(pemasok) {
    setEditingPemasok(pemasok);
    setEditRevision((current) => current + 1);
  }

  function requestDelete(pemasok) {
    setPendingDelete(pemasok);
    setDeleteError("");
  }

  function cancelDelete() {
    if (deletingId) return;
    setPendingDelete(null);
    setDeleteError("");
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    const pemasok = pendingDelete;
    setDeletingId(pemasok._id);
    setDeleteError("");

    try {
      await api.delete(`/Pemasok/${pemasok._id}`);
      if (editingPemasok?._id === pemasok._id) cancelEdit();
      await reload();
      setPendingDelete(null);
      setToastMessage(`Pemasok "${pemasok.nama}" berhasil dihapus.`);
    } catch (err) {
      setDeleteError(getApiError(err));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="konten">
      <header className="page-header">
        <div>
          <span className="page-kicker">Direktori Mitra</span>
          <h1>Data Pemasok</h1>
          <p className="redup">
            Daftar perusahaan pemasok dan alamat distribusi yang terdaftar.
          </p>
        </div>
      </header>

      <section className="stats-grid" aria-label="Ringkasan pemasok">
        <article className="stat-card stat-card-highlight">
          <span className="stat-icon">
            <TruckIcon size={20} />
          </span>
          <div className="stat-body">
            <span className="stat-label">Pemasok Aktif</span>
            <strong className="stat-value">{stats.total}</strong>
            <span className="stat-sub">mitra terdaftar di sistem</span>
          </div>
        </article>

        <article className="stat-card">
          <span className="stat-icon is-sky">
            <MapPinIcon size={20} />
          </span>
          <div className="stat-body">
            <span className="stat-label">Sebaran Wilayah</span>
            <strong className="stat-value">{stats.cityCount}</strong>
            <span className="stat-sub">kota jangkauan distribusi</span>
          </div>
        </article>

        <article className="stat-card">
          <span className="stat-icon is-lime">
            <ShieldIcon size={20} />
          </span>
          <div className="stat-body">
            <span className="stat-label">Hak Akses Anda</span>
            <strong className="stat-value">
              {user?.role === "admin" ? "Admin" : "User"}
            </strong>
            <span className="stat-sub">
              {user?.role === "admin"
                ? "Tambah, ubah, dan hapus data"
                : "Tambah dan ubah data"}
            </span>
          </div>
        </article>
      </section>

      <div className="data-layout">
        <aside className="form-panel">
          <FormPemasok
            key={`${editingPemasok?._id || "new"}-${editRevision}`}
            pemasok={editingPemasok}
            onCancel={cancelEdit}
            onSuccess={setToastMessage}
            reload={reload}
          />
        </aside>

        <section className="table-panel" aria-label="Daftar pemasok">
          {deleteError && !pendingDelete && (
            <p className="error-alert state-error-box" role="alert">
              {deleteError}
            </p>
          )}

          {loading && <SkeletonTable />}

          {error && (
            <p className="error-alert state-error-box" role="alert">
              {error}
            </p>
          )}

          {!loading && !error && data.length === 0 && (
            <div className="empty-state">
              <span className="empty-state-icon">
                <EmptyBoxIcon size={32} />
              </span>
              <h3>Belum ada data pemasok</h3>
              <p>
                Daftarkan pemasok pertama melalui formulir di samping untuk
                menghubungkannya dengan data obat.
              </p>
            </div>
          )}

          {!loading && !error && data.length > 0 && (
            <>
              <div className="table-toolbar">
                <label className="table-filter table-search-filter">
                  Cari pemasok
                  <div className="search-box">
                    <span className="search-box-icon">
                      <SearchIcon size={16} />
                    </span>
                    <input
                      type="search"
                      value={searchText}
                      onChange={(event) => setSearchText(event.target.value)}
                      placeholder="Cari kode, nama, alamat, atau kota..."
                    />
                    {searchText && (
                      <button
                        type="button"
                        className="search-clear-btn"
                        aria-label="Hapus pencarian"
                        onClick={() => setSearchText("")}
                      >
                        <CloseIcon size={13} />
                      </button>
                    )}
                  </div>
                </label>

                <div className="toolbar-meta">
                  <span className="filter-result" aria-live="polite">
                    {filteredPemasok.length} / {data.length} pemasok
                  </span>
                  {normalizedSearch && (
                    <button
                      type="button"
                      className="filter-reset-link"
                      onClick={() => setSearchText("")}
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>

              {filteredPemasok.length > 0 ? (
                <TabelPemasok
                  data={filteredPemasok}
                  isAdmin={user?.role === "admin"}
                  editingId={editingPemasok?._id || null}
                  onEdit={startEditing}
                  onDelete={requestDelete}
                  deletingId={deletingId}
                />
              ) : (
                <div className="empty-state">
                  <span className="empty-state-icon">
                    <SearchIcon size={28} />
                  </span>
                  <h3>Pemasok tidak ditemukan</h3>
                  <p>
                    Tidak ada pemasok yang cocok dengan kata kunci pencarian{" "}
                    &ldquo;{searchText}&rdquo;.
                  </p>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setSearchText("")}
                  >
                    Reset pencarian
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {pendingDelete && (
        <ConfirmDialog
          title="Hapus pemasok?"
          message={`Pemasok "${pendingDelete.nama}" akan dihapus. Pemasok yang masih digunakan oleh data obat tidak dapat dihapus.`}
          confirmLabel="Ya, hapus pemasok"
          busy={Boolean(deletingId)}
          error={deleteError}
          onCancel={cancelDelete}
          onConfirm={confirmDelete}
        />
      )}

      <Toast message={toastMessage} onDismiss={() => setToastMessage("")} />
    </main>
  );
}
