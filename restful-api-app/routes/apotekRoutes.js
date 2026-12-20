const express = require("express");
const router = express.Router();
const apotekControllers = require("../controllers/apotekController");
const authenticate = require("../middlewares/auth");
const requireAdmin = require("../middlewares/requireAdmin");

router.get("/", authenticate, apotekControllers.getAll);
router.get("/:id", authenticate, apotekControllers.getById);
router.post("/", authenticate, apotekControllers.create);
router.put("/:id", authenticate, apotekControllers.update);
router.delete("/:id", authenticate, requireAdmin, apotekControllers.remove);

module.exports = router;
