const express = require("express");
const router = express.Router();
const c = require("../controllers/pemasokController");
const authenticate = require("../middlewares/auth");
const requireAdmin = require("../middlewares/requireAdmin");

router.get("/", authenticate, c.getAll);
router.post("/", authenticate, c.create);
router.put("/:id", authenticate, c.update);
router.delete("/:id", authenticate, requireAdmin, c.remove);

module.exports = router;
