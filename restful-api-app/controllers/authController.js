const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");
const { errorHttp } = require("../middlewares/errorHandler");

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw errorHttp(500, "JWT_SECRET harus diatur dan minimal 32 karakter");
  }
  return secret;
}

function publicUser(user) {
  return {
    id: user._id,
    nama: user.nama,
    role: user.role,
  };
}

exports.register = async (req, res) => {
  const { nama, password } = req.body || {};

  if (typeof nama !== "string" || nama.trim().length < 2) {
    throw errorHttp(400, "Nama minimal 2 karakter");
  }
  if (typeof password !== "string" || password.length < 8) {
    throw errorHttp(400, "Password minimal 8 karakter");
  }

  const normalizedName = nama.trim();
  const existingUser = await User.findOne({ nama: normalizedName });
  if (existingUser) throw errorHttp(409, "Nama sudah terdaftar");

  const passwordHash = await bcrypt.hash(password, 12);
  let user;
  try {
    user = await User.create({ nama: normalizedName, passwordHash });
  } catch (err) {
    if (err.code === 11000) throw errorHttp(409, "Nama sudah terdaftar");
    throw err;
  }

  res.status(201).json({
    message: "Pendaftaran berhasil",
    user: publicUser(user),
  });
};

exports.login = async (req, res) => {
  const { nama, password } = req.body || {};
  if (typeof nama !== "string" || typeof password !== "string") {
    throw errorHttp(400, "Nama dan password wajib diisi");
  }

  const user = await User.findOne({ nama: nama.trim() }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw errorHttp(401, "Nama atau password salah");
  }

  const token = jwt.sign(
    { sub: user._id.toString() },
    getJwtSecret(),
    { expiresIn: "2h" },
  );
  res.json({ token, user: publicUser(user) });
};

exports.me = (req, res) => {
  res.json({ user: publicUser(req.user) });
};
