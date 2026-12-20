import { useState } from "react";
import api, { getApiError } from "../api";
import ConfirmDialog from "../components/ConfirmDialog";
import useApiData from "../hooks/useApiData";
import useAuth from "../hooks/useAuth";

const BENTUK_OBAT = [
  "Tablet",
  "Kapsul",
  "Cair",
  "Serbuk",
  "Salep",
  "Tetes",
  "Inhaler",
  "Lainnya",
];

function TabelObat({ data, isAdmin, onEdit, onDelete }) {
  const formatRupiah = (nilai) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(Number(nilai) || 0);

  return (
    <div className="tabel-wrap medicine-table-wrap">
      <table aria-label="Daftar data obat">
        <thead>
          <tr>
            <th>No.</th>
            <th>Nama Obat</th>
            <th>Kategori</th>
            <th>Harga</th>
            <th>Kode Pemasok</th>
            <th>Nama Pemasok</th>
            <th>Dibuat</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {data.map((obat, index) => (
            <tr key={obat._id}>
              <td data-label="No.">{index + 1}</td>
              <td data-label="Nama Obat">{obat.nama}</td>
              <td data-label="Kategori">{obat.kategori || "Belum diatur"}</td>
              <td data-label="Harga" className="medicine-price">
                {formatRupiah(obat.harga)}
              </td>
              <td data-label="Kode Pemasok">{obat.pemasokId?.kode || "-"}</td>
              <td data-label="Nama Pemasok">{obat.pemasokId?.nama || "-"}</td>
              <td data-label="Dibuat">
                {obat.createdAt
                  ? new Date(obat.createdAt).toLocaleDateString("id-ID")
                  : "-"}
              </td>
              <td data-label="Aksi">
                <button type="button" onClick={() => onEdit(obat)}>
                  Ubah
                </button>
                {isAdmin && (
                  <button
                    className="delete-button"
                    type="button"
                    onClick={() => onDelete(obat)}
                  >
                    Hapus
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ObatPage() {
  const {
    data: obat,
    loading,
    error,
    reload,
  } = useApiData("/Medicines?limit=50");
  const { data: pemasok, loading: loadingPemasok } = useApiData("/Pemasok");
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    nama: "",
    kategori: "",
    harga: "",
    pemasokId: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [actionError, setActionError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredObat = obat.filter((item) => {
    const pemasokNama =
      typeof item.pemasokId === "object" ? item.pemasokId?.nama : "";
    const pemasokKode =
      typeof item.pemasokId === "object" ? item.pemasokId?.kode : "";
    const matchesSearch = [
      item.nama,
      item.kategori,
      item.harga,
      pemasokNama,
      pemasokKode,
    ].some((value) => String(value || "").toLowerCase().includes(normalizedSearch));
    const matchesCategory =
      !categoryFilter || item.kategori === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  function resetForm() {
    setFormData({ nama: "", kategori: "", harga: "", pemasokId: "" });
    setEditingId(null);
    setActionError("");
  }

  function startEditing(item) {
    setFormData({
      nama: item.nama,
      kategori: item.kategori || "",
      harga: item.harga ?? "",
      pemasokId:
        typeof item.pemasokId === "object"
          ? item.pemasokId?._id || ""
          : item.pemasokId || "",
    });
    setEditingId(item._id);
    setActionError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setActionError("");

    try {
      const payload = { ...formData, harga: Number(formData.harga) };
      if (editingId) {
        await api.put(`/Medicines/${editingId}`, payload);
      } else {
        await api.post("/Medicines", payload);
      }
      resetForm();
      await reload();
    } catch (err) {
      setActionError(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  }

  function requestDelete(item) {
    setPendingDelete(item);
    setDeleteError("");
  }

  function cancelDelete() {
    if (deleting) return;
    setPendingDelete(null);
    setDeleteError("");
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    const item = pendingDelete;
    setDeleteError("");
    setDeleting(true);

    try {
      await api.delete(`/Medicines/${item._id}`);
      if (editingId === item._id) resetForm();
      await reload();
      setPendingDelete(null);
    } catch (err) {
      setDeleteError(getApiError(err));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main className="konten">
      <header className="page-header">
        <div>
          <span className="page-kicker">Inventori farmasi</span>
          <h1>Data Obat</h1>
          <p className="redup">Kelola daftar obat dan pemasok yang terhubung.</p>
        </div>
        <div className="page-meta" aria-label="Ringkasan obat">
          <span>{obat.length}</span>
          <small>total obat</small>
        </div>
      </header>

      <div className="data-layout">
        <aside className="form-panel">
          <form className="form-data" onSubmit={handleSubmit}>
            <div className="panel-heading">
              <span className="panel-icon" aria-hidden="true">+</span>
              <div>
                <h2>{editingId ? "Ubah Obat" : "Tambah Obat"}</h2>
                <p className="redup">
                  {editingId ? "Perbarui informasi obat." : "Isi data obat baru."}
                </p>
              </div>
            </div>
            <label>
              Nama Obat
              <input
                name="nama"
                value={formData.nama}
                onChange={handleChange}
                placeholder="Contoh: Paracetamol"
                required
              />
            </label>
            <label>
              Kategori
              <select
                name="kategori"
                value={formData.kategori}
                onChange={handleChange}
                required
              >
                <option value="">Pilih bentuk obat</option>
                {BENTUK_OBAT.map((kategori) => (
                  <option key={kategori} value={kategori}>
                    {kategori}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Harga
              <input
                type="number"
                name="harga"
                value={formData.harga}
                onChange={handleChange}
                placeholder="Contoh: 15000"
                min="0"
                step="1"
                required
              />
            </label>
            <label>
              Pemasok
              <select
                name="pemasokId"
                value={formData.pemasokId}
                onChange={handleChange}
                required
                disabled={loadingPemasok}
              >
                <option value="">
                  {loadingPemasok ? "Memuat pemasok..." : "Pilih pemasok"}
                </option>
                {pemasok.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.kode} - {item.nama}
                  </option>
                ))}
              </select>
            </label>
            {actionError && <p className="error">{actionError}</p>}
            <div className="form-actions">
              <button type="submit" disabled={submitting || loadingPemasok}>
                {submitting ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambah Obat"}
              </button>
              {editingId && (
                <button type="button" onClick={resetForm}>
                  Batal
                </button>
              )}
            </div>
          </form>
        </aside>

        <section className="table-panel" aria-label="Daftar obat">
          {loading && <p className="redup state-message">Memuat data...</p>}
          {error && <p className="error state-message">{error}</p>}
          {!loading && !error && obat.length === 0 && (
            <p className="redup state-message">Belum ada data obat.</p>
          )}
          {!loading && !error && obat.length > 0 && (
            <>
              <div className="table-toolbar">
                <label className="table-filter table-search-filter">
                  Cari obat
                  <input
                    type="search"
                    value={searchText}
                    onChange={(event) => setSearchText(event.target.value)}
                    placeholder="Nama, kategori, atau pemasok"
                  />
                </label>
                <label className="table-filter">
                  Bentuk obat
                  <select
                    value={categoryFilter}
                    onChange={(event) => setCategoryFilter(event.target.value)}
                  >
                    <option value="">Semua bentuk</option>
                    {BENTUK_OBAT.map((kategori) => (
                      <option key={kategori} value={kategori}>
                        {kategori}
                      </option>
                    ))}
                  </select>
                </label>
                <span className="filter-result" aria-live="polite">
                  {filteredObat.length} dari {obat.length} obat
                </span>
              </div>
              {filteredObat.length > 0 ? (
                <TabelObat
                  data={filteredObat}
                  isAdmin={user?.role === "admin"}
                  onEdit={startEditing}
                  onDelete={requestDelete}
                />
              ) : (
                <p className="redup state-message">
                  Tidak ada obat yang cocok dengan pencarian atau filter.
                </p>
              )}
            </>
          )}
        </section>
      </div>
      {pendingDelete && (
        <ConfirmDialog
          title="Hapus obat?"
          message={`Obat "${pendingDelete.nama}" akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.`}
          confirmLabel="Ya, hapus obat"
          busy={deleting}
          error={deleteError}
          onCancel={cancelDelete}
          onConfirm={confirmDelete}
        />
      )}
    </main>
  );
}
