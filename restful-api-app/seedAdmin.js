require("dotenv").config({
  path: require("path").resolve(__dirname, "../.env"),
  quiet: true,
});

const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("./models/userModel");

async function main() {
  const nama = process.env.ADMIN_NAME?.trim();
  const password = process.env.ADMIN_PASSWORD;

  if (!process.env.DB_URI) throw new Error("DB_URI belum diatur pada file .env");
  if (!nama || nama.length < 2) {
    throw new Error("ADMIN_NAME minimal 2 karakter dan harus diatur di .env");
  }
  if (!password || password.length < 8) {
    throw new Error("ADMIN_PASSWORD minimal 8 karakter dan harus diatur di .env");
  }

  await mongoose.connect(process.env.DB_URI);
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    await User.findOneAndUpdate(
      { nama },
      { $set: { nama, passwordHash, role: "admin" } },
      {
        upsert: true,
        returnDocument: "after",
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );
    console.log(`Akun admin "${nama}" siap digunakan.`);
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
