const Pemasok = require("../models/pemasokModels");
const Obat = require("../models/apotekModels");

exports.create = async (req, res) => {
  try {
    const pemasok = await Pemasok.create(req.body);
    res.status(201).json(pemasok);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getAll = async (req, res) => {
  res.json(await Pemasok.find());
};

exports.update = async (req, res) => {
  try {
    const pemasok = await Pemasok.findByIdAndUpdate(
      req.params.id,
      req.body,
      { returnDocument: "after", runValidators: true },
    );
    if (!pemasok) {
      return res.status(404).json({ message: "Pemasok tidak ditemukan." });
    }
    res.json(pemasok);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const pemasokDipakai = await Obat.exists({ pemasokId: req.params.id });
    if (pemasokDipakai) {
      return res.status(409).json({
        message: "Pemasok masih digunakan oleh data obat.",
      });
    }

    const pemasok = await Pemasok.findByIdAndDelete(req.params.id);
    if (!pemasok) {
      return res.status(404).json({ message: "Pemasok tidak ditemukan." });
    }

    res.status(204).send();
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
