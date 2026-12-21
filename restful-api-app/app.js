const path = require("path");

require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const logger = require("./middlewares/logger");
const { notFoundHandler, errorHandler } = require("./middlewares/errorHandler");

const apotekRoutes = require("./routes/apotekRoutes");
const pemasokRoutes = require("./routes/pemasokRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Koneksi MongoDB (ramah serverless Vercel & lokal) ----------
let dbConnectionPromise = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!process.env.DB_URI) {
    const err = new Error(
      "Environment variable DB_URI belum diatur di server.",
    );
    err.status = 500;
    throw err;
  }

  if (!dbConnectionPromise) {
    dbConnectionPromise = mongoose
      .connect(process.env.DB_URI, {
        serverSelectionTimeoutMS: 10000,
      })
      .catch((err) => {
        dbConnectionPromise = null;
        throw err;
      });
  }

  await dbConnectionPromise;
  return mongoose.connection;
}

async function ensureDbConnection(req, res, next) {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error("Gagal terhubung ke MongoDB:", err.message);
    res.status(500).json({
      message:
        "Gagal terhubung ke database. Pastikan DB_URI dan Network Access MongoDB Atlas sudah dikonfigurasi.",
    });
  }
}

// ---------- Middleware global ----------
app.use(logger);

const envOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((item) => item.trim().replace(/\/$/, ""))
  .filter(Boolean);

const allowedOrigins = [
  ...envOrigins,
  "http://localhost:5173",
  "http://localhost:5500",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5500",
  "null",
];

app.use(
  cors({
    origin: (origin, callback) => {
      const normalizedOrigin = origin ? origin.replace(/\/$/, "") : origin;
      if (!normalizedOrigin || allowedOrigins.includes(normalizedOrigin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Origin tidak diizinkan oleh CORS"));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true,
  }),
);
app.use(express.json());

// ---------- Route dasar ----------
app.get("/", (req, res) => {
  res.send("Server Express.js berjalan!");
});

// ---------- Route per modul ----------
app.use("/Medicines", ensureDbConnection, apotekRoutes);
app.use("/Pemasok", ensureDbConnection, pemasokRoutes);
app.use("/Auth", ensureDbConnection, authRoutes);

// ---------- Handler 404 dan error handler (paling bawah) ----------
app.use(notFoundHandler);
app.use(errorHandler);

// Jalankan server lokal hanya ketika dijalankan langsung (bukan di Vercel Serverless)
if (!process.env.VERCEL && require.main === module) {
  connectDB()
    .then(() => {
      console.log("Terhubung ke MongoDB");
      app.listen(PORT, () =>
        console.log(`Server berjalan di http://localhost:${PORT}`),
      );
    })
    .catch((err) => {
      console.error("Gagal terhubung:", err.message);
      process.exit(1);
    });
}

module.exports = app;
