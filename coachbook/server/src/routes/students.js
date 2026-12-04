const router = require("express").Router();
const auth = require("../middleware/auth");
const {
  getStudents,
  createStudent,
  updateStudent,
} = require("../controllers/studentController");

router.use(auth);

router.get("/", getStudents);
router.post("/", createStudent);
router.patch("/:id", updateStudent);

module.exports = router;
