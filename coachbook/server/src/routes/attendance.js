const router = require("express").Router();
const auth = require("../middleware/auth");
const {
  getAttendance,
  saveAttendance,
} = require("../controllers/attendanceController");

router.use(auth);

router.get("/", getAttendance);
router.put("/", saveAttendance);

module.exports = router;
