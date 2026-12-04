const router = require("express").Router();
const auth = require("../middleware/auth");
const { getCenter, updateCenter } = require("../controllers/centerController");

router.use(auth);

router.get("/", getCenter);
router.patch("/", updateCenter);

module.exports = router;
