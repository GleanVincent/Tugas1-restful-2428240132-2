const mongoose = require("mongoose");

const alamatSchema = new mongoose.Schema(
  {
    jalan: { type: String, trim: true },
    kota: { type: String, trim: true },
  },
  { _id: false },
);

const pemasokSchema = new mongoose.Schema({
  kode: {
    type: String,
    required: [true, "kode wajib diisi"],
    unique: true,
    trim: true,
    uppercase: true,
  },
  nama: { type: String, required: [true, "nama wajib diisi"], trim: true },
  alamat: { type: alamatSchema, default: undefined },
});

module.exports = mongoose.model("Pemasok", pemasokSchema);
