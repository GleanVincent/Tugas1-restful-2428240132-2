const jwt = require("jsonwebtoken");
const User = require("../models/userModel");
const { errorHttp } = require("./errorHandler");

module.exports = async function authenticate(req, res, next) {
  const authorization = req.get("authorization") || "";
  const [scheme, token] = authorization.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Token autentikasi diperlukan" });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    return next(
      errorHttp(500, "JWT_SECRET harus diatur dan minimal 32 karakter"),
    );
  }

  let payload;
  try {
    payload = jwt.verify(token, secret);
  } catch {
    return res.status(401).json({ message: "Token tidak valid atau kedaluwarsa" });
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    return res.status(401).json({ message: "Akun tidak ditemukan" });
  }

  req.user = user;
  return next();
};
