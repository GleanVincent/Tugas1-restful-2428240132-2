const mongoose = require("mongoose");
const { BENTUK_OBAT } = require("../utils/kategoriObat");

const obatSchema = new mongoose.Schema({
  nama: { type: String, required: [true, "nama wajib diisi"], trim: true },
  kategori: {
    type: String,
    required: [true, "kategori wajib diisi"],
    enum: { values: BENTUK_OBAT, message: "bentuk obat tidak valid" },
    trim: true,
    maxlength: [60, "kategori maksimal 60 karakter"],
  },
  harga: {
    type: Number,
    required: [true, "harga wajib diisi"],
    min: [0, "harga tidak boleh negatif"],
  },
  pemasokId: { type: mongoose.Schema.Types.ObjectId, ref: "Pemasok" },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Obat", obatSchema);
