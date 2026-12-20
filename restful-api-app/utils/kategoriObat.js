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

const BENTUK_DARI_NAMA = [
  { pattern: /sirup|syrup|suspensi|cair|obh|betadine/i, bentuk: "Cair" },
  { pattern: /oralit|serbuk|powder|sachet/i, bentuk: "Serbuk" },
  {
    pattern: /kapsul|capsule|amoxicillin|omeprazole|loperamide|cefadroxil/i,
    bentuk: "Kapsul",
  },
  { pattern: /salep|ointment/i, bentuk: "Salep" },
  { pattern: /tetes|drops/i, bentuk: "Tetes" },
  { pattern: /inhaler/i, bentuk: "Inhaler" },
  {
    pattern:
      /tablet|paracetamol|ibuprofen|antasida|vitamin|zinc|cetirizine|loratadine|metformin|amlodipine|simvastatin|dextromethorphan|salbutamol|dexamethasone|captopril|asam mefenamat|ranitidine|methylprednisolone/i,
    bentuk: "Tablet",
  },
];

function kategoriObatDariNama(nama) {
  if (typeof nama !== "string") return "Lainnya";
  return (
    BENTUK_DARI_NAMA.find(({ pattern }) => pattern.test(nama))?.bentuk ||
    "Lainnya"
  );
}

function kategoriBentukValid(kategori) {
  return BENTUK_OBAT.includes(kategori);
}

module.exports = {
  BENTUK_OBAT,
  kategoriBentukValid,
  kategoriObatDariNama,
};
