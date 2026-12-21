import { useMemo, useState } from "react";
import api, { getApiError } from "../api";
import ConfirmDialog from "../components/ConfirmDialog";
import {
  CloseIcon,
  EditIcon,
  EmptyBoxIcon,
  LayersIcon,
  PillIcon,
  PlusIcon,
  SearchIcon,
  TagIcon,
  TrashIcon,
  TruckIcon,
} from "../components/Icons";
import Toast from "../components/Toast";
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

const CATEGORY_CLASS = {
  Tablet: "cat-tablet",
  Kapsul: "cat-kapsul",
  Cair: "cat-cair",
  Serbuk: "cat-serbuk",
  Salep: "cat-salep",
  Tetes: "cat-tetes",
  Inhaler: "cat-inhaler",
  Lainnya: "cat-lainnya",
};

const formatRupiah = (nilai) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(nilai) || 0);

function SkeletonTable() {
  return (
    <div className="skeleton-list" aria-label="Memuat data obat">
      <div className="skeleton-row" />
      <div className="skeleton-row" />
      <div className="skeleton-row" />
      <div className="skeleton-row" />
      <div className="skeleton-row" />
    </div>
  );
}

function TabelObat({ data, isAdmin, editingId, onEdit, onDelete }) {
  return (
    <div className="tabel-wrap">
      <table aria-label="Daftar data obat">
        <thead>
          <tr>
            <th className="col-index">No.</th>
            <th>Nama Obat</th>
            <th>Kategori</th>
            <th>Harga</th>
            <th>Pemasok</th>
            <th>Dibuat</th>
            <th className="action-col-head">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {data.map((obat, index) => {
            const isRowEditing = editingId === obat._id;
            const badgeClass =
              CATEGORY_CLASS[obat.kategori] || "cat-lainnya";

            return (
              <tr
                key={obat._id}
                className={isRowEditing ? "is-editing" : undefined}
              >
                <td data-label="No." className="col-index">
                  {String(index + 1).padStart(2, "0")}
                </td>
                <td data-label="Nama Obat">
                  <span className="entity-name">{obat.nama}</span>
                </td>
                <td data-label="Kategori">
                  <span className={`cat-badge ${badgeClass}`}>
                    {obat.kategori || "Belum diatur"}
                  </span>
                </td>
                <td data-label="Harga" className="medicine-price">
                  {formatRupiah(obat.harga)}
                </td>
                <td data-label="Pemasok">
                  <div className="supplier-cell-stack">
                    {obat.pemasokId?.kode && (
                      <span className="code-chip">{obat.pemasokId.kode}</span>
                    )}
                    <span className="supplier-name-text">
                      {obat.pemasokId?.nama || "-"}
                    </span>
                  </div>
                </td>
                <td data-label="Dibuat" className="date-cell">
                  {obat.createdAt
                    ? new Date(obat.createdAt).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                    : "-"}
                </td>
                <td data-label="Aksi">
                  <div className="row-actions">
                    <button
                      type="button"
                      className={`action-btn ${isRowEditing ? "is-active-edit" : ""}`}
                      onClick={() => onEdit(obat)}
                    >
                      <EditIcon size={14} />
                      <span>{isRowEditing ? "Sedang diubah" : "Ubah"}</span>
                    </button>
                    {isAdmin && (
                      <button
                        className="action-btn delete-button"
                        type="button"
                        onClick={() => onDelete(obat)}
                      >
                        <TrashIcon size={14} />
                        <span>Hapus</span>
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
  const [editingName, setEditingName] = useState("");
  const [actionError, setActionError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  const stats = useMemo(() => {
    const categories = new Set(obat.map((item) => item.kategori).filter(Boolean));
    const linkedSuppliers = new Set(
      obat
        .map((item) =>
          typeof item.pemasokId === "object" ? item.pemasokId?._id : item.pemasokId,
        )
        .filter(Boolean),
    );
    const totalHarga = obat.reduce(
      (sum, item) => sum + (Number(item.harga) || 0),
      0,
    );
    const avgHarga = obat.length > 0 ? Math.round(totalHarga / obat.length) : 0;

    return {
      total: obat.length,
      categoryCount: categories.size,
      avgHarga,
      supplierCount: linkedSuppliers.size,
    };
  }, [obat]);

  const normalizedSearch = searchText.trim().toLowerCase();
  const hasActiveFilters = Boolean(normalizedSearch || categoryFilter);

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
    ].some((value) =>
      String(value || "").toLowerCase().includes(normalizedSearch),
    );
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
    setEditingName("");
    setActionError("");
  }

  function resetFilters() {
    setSearchText("");
    setCategoryFilter("");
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
    setEditingName(item.nama);
    setActionError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setActionError("");

    try {
      const payload = { ...formData, harga: Number(formData.harga) };
      const savedName = formData.nama.trim();
      if (editingId) {
        await api.put(`/Medicines/${editingId}`, payload);
        setToastMessage(`Data obat "${savedName}" berhasil diperbarui.`);
      } else {
        await api.post("/Medicines", payload);
        setToastMessage(`Obat "${savedName}" berhasil ditambahkan.`);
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
      setToastMessage(`Obat "${item.nama}" berhasil dihapus.`);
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
          <span className="page-kicker">Inventori Farmasi</span>
          <h1>Data Obat</h1>
          <p className="redup">
            Kelola katalog sediaan obat, harga satuan, dan pemasok yang terhubung.
          </p>
        </div>
      </header>

      <section className="stats-grid" aria-label="Ringkasan inventori obat">
        <article className="stat-card stat-card-highlight">
          <span className="stat-icon">
            <PillIcon size={20} />
          </span>
          <div className="stat-body">
            <span className="stat-label">Total Obat</span>
            <strong className="stat-value">{stats.total}</strong>
            <span className="stat-sub">item dalam katalog</span>
          </div>
        </article>

        <article className="stat-card">
          <span className="stat-icon is-sky">
            <LayersIcon size={20} />
          </span>
          <div className="stat-body">
            <span className="stat-label">Bentuk Sediaan</span>
            <strong className="stat-value">{stats.categoryCount}</strong>
            <span className="stat-sub">dari {BENTUK_OBAT.length} kategori</span>
          </div>
        </article>

        <article className="stat-card">
          <span className="stat-icon is-lime">
            <TagIcon size={20} />
          </span>
          <div className="stat-body">
            <span className="stat-label">Rata-rata Harga</span>
            <strong className="stat-value">{formatRupiah(stats.avgHarga)}</strong>
            <span className="stat-sub">per item terdaftar</span>
          </div>
        </article>

        <article className="stat-card">
          <span className="stat-icon is-amber">
            <TruckIcon size={20} />
          </span>
          <div className="stat-body">
            <span className="stat-label">Pemasok Terhubung</span>
            <strong className="stat-value">{stats.supplierCount}</strong>
            <span className="stat-sub">mitra aktif menyuplai</span>
          </div>
        </article>
      </section>

      <div className="data-layout">
        <aside className="form-panel">
          <form
            className={`form-data ${editingId ? "is-editing" : ""}`}
            onSubmit={handleSubmit}
          >
            <div className="panel-heading">
              <span
                className={`panel-icon ${editingId ? "is-editing" : ""}`}
                aria-hidden="true"
              >
                {editingId ? <EditIcon size={18} /> : <PlusIcon size={18} />}
              </span>
              <div>
                <h2>{editingId ? "Ubah Data Obat" : "Tambah Obat Baru"}</h2>
                <p>
                  {editingId
                    ? "Perbarui rincian obat lalu simpan."
                    : "Masukkan detail sediaan obat baru."}
                </p>
              </div>
            </div>

            {editingId && (
              <div className="edit-mode-banner" role="status">
                <span>
                  Mode edit: <strong>{editingName}</strong>
                </span>
              </div>
            )}

            <label>
              Nama Obat
              <input
                name="nama"
                value={formData.nama}
                onChange={handleChange}
                placeholder="Contoh: Paracetamol 500mg"
                required
              />
            </label>

            <label>
              Kategori Sediaan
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
              <span className="field-label-row">
                <span>Harga Satuan (IDR)</span>
                {formData.harga !== "" && Number(formData.harga) >= 0 && (
                  <span className="field-hint">
                    {formatRupiah(formData.harga)}
                  </span>
                )}
              </span>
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
                  {loadingPemasok ? "Memuat daftar pemasok..." : "Pilih pemasok"}
                </option>
                {pemasok.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.kode} — {item.nama}
                  </option>
                ))}
              </select>
            </label>

            {actionError && (
              <p className="error-alert" role="alert">
                {actionError}
              </p>
            )}

            <div className="form-actions">
              <button type="submit" disabled={submitting || loadingPemasok}>
                {submitting
                  ? "Menyimpan..."
                  : editingId
                    ? "Simpan Perubahan"
                    : "Tambah Obat"}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={resetForm}
                >
                  Batal
                </button>
              )}
            </div>
          </form>
        </aside>

        <section className="table-panel" aria-label="Daftar obat">
          {loading && <SkeletonTable />}

          {error && (
            <p className="error-alert state-error-box" role="alert">
              {error}
            </p>
          )}

          {!loading && !error && obat.length === 0 && (
            <div className="empty-state">
              <span className="empty-state-icon">
                <EmptyBoxIcon size={32} />
              </span>
              <h3>Belum ada data obat</h3>
              <p>
                Tambahkan item obat pertama menggunakan formulir di sebelah kiri
                untuk mulai membangun katalog inventori.
              </p>
            </div>
          )}

          {!loading && !error && obat.length > 0 && (
            <>
              <div className="table-toolbar">
                <label className="table-filter table-search-filter">
                  Cari obat
                  <div className="search-box">
                    <span className="search-box-icon">
                      <SearchIcon size={16} />
                    </span>
                    <input
                      type="search"
                      value={searchText}
                      onChange={(event) => setSearchText(event.target.value)}
                      placeholder="Cari nama, kategori, atau pemasok..."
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

                <div className="toolbar-meta">
                  <span className="filter-result" aria-live="polite">
                    {filteredObat.length} / {obat.length} obat
                  </span>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="filter-reset-link"
                      onClick={resetFilters}
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>

              {filteredObat.length > 0 ? (
                <TabelObat
                  data={filteredObat}
                  isAdmin={user?.role === "admin"}
                  editingId={editingId}
                  onEdit={startEditing}
                  onDelete={requestDelete}
                />
              ) : (
                <div className="empty-state">
                  <span className="empty-state-icon">
                    <SearchIcon size={28} />
                  </span>
                  <h3>Tidak ditemukan hasil</h3>
                  <p>
                    Tidak ada obat yang cocok dengan kata kunci atau filter
                    bentuk sediaan yang dipilih.
                  </p>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={resetFilters}
                  >
                    Reset pencarian &amp; filter
                  </button>
                </div>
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

      <Toast message={toastMessage} onDismiss={() => setToastMessage("")} />
    </main>
  );
}
