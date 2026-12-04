const router = require("express").Router();
const auth = require("../middleware/auth");
const {
  getBatches,
  createBatch,
  updateBatch,
} = require("../controllers/batchController");

router.use(auth); // is file ki saari routes protected hain

router.get("/", getBatches);
router.post("/", createBatch);
router.patch("/:id", updateBatch);

module.exports = router;
