# 2428240132-frontend

Frontend React + Vite untuk aplikasi SIAP (Sistem Informasi Apotek). Proyek yang sama mencakup praktik Kuis 2 (Vite, routing, env, dan konsumsi API), Kuis 3 (form, validasi klien, dan state bersarang), serta Tugas 4 (Axios, JWT, route terlindungi, dan CRUD).

NPM `2428240132` ditampilkan pada header aplikasi agar tetap terlihat saat mengambil screenshot.

## Persiapan

- Node.js versi LTS dan npm.
- API Tugas 3 berjalan di `http://localhost:3000`.
- MongoDB dan variabel lingkungan API sudah dikonfigurasi pada `.env` di root repository. File tersebut tidak boleh diunggah ke GitHub.
- Pastikan konfigurasi API mencakup `CORS_ORIGIN=http://localhost:5173`.

API menggunakan Express dan route `/Auth`, `/Medicines`, serta `/Pemasok`. Jalankan backend dari folder `restful-api-app` pada terminal terpisah:

```powershell
cd restful-api-app
npm install
npm run dev
```

## Menjalankan frontend

Dari folder `frontend`:

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Buka alamat Vite yang ditampilkan di terminal (default `http://localhost:5173`). Saat development, request `/api/*` diteruskan ke API `http://localhost:3000`; `vite.config.js` membaca `BACKEND_URL` dari env. Nilai default tersedia bila `.env.local` belum dibuat.

| Variabel | Kegunaan | Nilai development |
| --- | --- | --- |
| `VITE_API_URL` | Base URL Axios yang dapat diakses browser | `/api` |
| `BACKEND_URL` | Target proxy Vite saat development | `http://localhost:3000` |

Jika frontend memanggil API secara langsung (tanpa proxy), isi `VITE_API_URL` dengan URL API dan pastikan origin frontend diizinkan oleh CORS backend.

## Fitur

- `/login` dan `/register`: autentikasi dan validasi input.
- `/obat`: baca, tambah, ubah, dan hapus data obat; hapus hanya tersedia untuk admin.
- `/pemasok`: CRUD pemasok dengan validasi dan state alamat bersarang (`alamat.jalan`, `alamat.kota`); hapus hanya tersedia untuk admin.
- Token JWT disimpan di `sessionStorage` dan dikirim sebagai `Authorization: Bearer ...`.
- Halaman data terlindungi; sesi diperiksa melalui endpoint `/Auth/me`.

## Validasi dan pengumpulan

```powershell
npm run lint
npm run build
```

Untuk praktik dan pengumpulan, gunakan nama repository GitHub `2428240132-frontend`. Jangan unggah `node_modules`, `dist`, `.env`, atau `.env.local`; file-file tersebut diabaikan oleh Git.
