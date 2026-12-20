import { useState } from "react";
import api, { getApiError } from "../api";
import ConfirmDialog from "../components/ConfirmDialog";
import useApiData from "../hooks/useApiData";
import useAuth from "../hooks/useAuth";

function FormPemasok({ pemasok, onCancel, reload }) {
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
        onCancel();
      } else {
        await api.post("/Pemasok", payload);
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
    <form className="form-data" onSubmit={handleSubmit} noValidate>
      <div className="panel-heading">
        <span className="panel-icon" aria-hidden="true">{isEditing ? "E" : "+"}</span>
        <div>
          <h2>{isEditing ? "Edit Pemasok" : "Tambah Pemasok"}</h2>
          <p className="redup">
            {isEditing ? "Perbarui dan validasi data pemasok." : "Daftarkan pemasok baru."}
          </p>
        </div>
      </div>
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
          placeholder="Nama perusahaan atau pemasok"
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
          placeholder="Nama jalan dan nomor"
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
      {error && <p className="error">{error}</p>}
      <div className="form-actions">
        <button type="submit" disabled={submitting}>
          {submitting
            ? "Menyimpan..."
            : isEditing
              ? "Simpan Perubahan"
              : "Simpan Pemasok"}
        </button>
        {isEditing && (
          <button type="button" onClick={onCancel} disabled={submitting}>
            Batal
          </button>
        )}
      </div>
    </form>
  );
}

function TabelPemasok({ data, isAdmin, onEdit, onDelete, deletingId }) {
  return (
    <div className="tabel-wrap supplier-table-wrap">
      <table aria-label="Daftar data pemasok">
        <thead>
          <tr>
            <th>No.</th>
            <th>Kode Pemasok</th>
            <th>Nama Pemasok</th>
            <th>Lokasi</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {data.map((pemasok, index) => (
            <tr key={pemasok._id}>
              <td data-label="No.">{index + 1}</td>
              <td data-label="Kode Pemasok">{pemasok.kode}</td>
              <td data-label="Nama Pemasok">{pemasok.nama}</td>
              <td data-label="Lokasi" className="supplier-location">
                <div>
                  <strong>{pemasok.alamat?.jalan || "-"}</strong>
                  <span>{pemasok.alamat?.kota || "-"}</span>
                </div>
              </td>
              <td data-label="Aksi" className="supplier-action-cell">
                <div className="supplier-actions">
                  <button
                    type="button"
                    aria-label={`Edit pemasok ${pemasok.nama}`}
                    onClick={() => onEdit(pemasok)}
                  >
                    Edit
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      className="delete-button"
                      aria-label={`Hapus pemasok ${pemasok.nama}`}
                      onClick={() => onDelete(pemasok)}
                      disabled={Boolean(deletingId)}
                    >
                      {deletingId === pemasok._id ? "Menghapus..." : "Hapus"}
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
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
  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredPemasok = data.filter((item) =>
    [
      item.kode,
      item.nama,
      item.alamat?.jalan,
      item.alamat?.kota,
    ].some((value) => String(value || "").toLowerCase().includes(normalizedSearch)),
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
          <span className="page-kicker">Data utama</span>
          <h1>Data Pemasok</h1>
          <p className="redup">Daftar pemasok yang terdaftar pada sistem.</p>
        </div>
        <div className="page-meta" aria-label="Ringkasan pemasok">
          <span>{data.length}</span>
          <small>pemasok aktif</small>
        </div>
      </header>
      <div className="data-layout">
        <aside className="form-panel">
          <FormPemasok
            key={`${editingPemasok?._id || "new"}-${editRevision}`}
            pemasok={editingPemasok}
            onCancel={cancelEdit}
            reload={reload}
          />
        </aside>
        <section className="table-panel" aria-label="Daftar pemasok">
          {deleteError && <p className="error state-message">{deleteError}</p>}
          {loading && <p className="redup state-message">Memuat data...</p>}
          {error && <p className="error state-message">{error}</p>}
          {!loading && !error && data.length === 0 && (
            <p className="redup state-message">Belum ada data pemasok.</p>
          )}
          {!loading && !error && data.length > 0 && (
            <>
              <div className="table-toolbar">
                <label className="table-filter table-search-filter">
                  Cari pemasok
                  <input
                    type="search"
                    value={searchText}
                    onChange={(event) => setSearchText(event.target.value)}
                    placeholder="Kode, nama, alamat, atau kota"
                  />
                </label>
                <span className="filter-result" aria-live="polite">
                  {filteredPemasok.length} dari {data.length} pemasok
                </span>
              </div>
              {filteredPemasok.length > 0 ? (
                <TabelPemasok
                  data={filteredPemasok}
                  isAdmin={user?.role === "admin"}
                  onEdit={startEditing}
                  onDelete={requestDelete}
                  deletingId={deletingId}
                />
              ) : (
                <p className="redup state-message">
                  Tidak ada pemasok yang cocok dengan pencarian.
                </p>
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
    </main>
  );
}
