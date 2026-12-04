const router = require("express").Router();
const auth = require("../middleware/auth");
const {
  getFees,
  addPayment,
  deletePayment,
} = require("../controllers/feeController");

router.use(auth);

router.get("/", getFees);
router.post("/:id/payments", addPayment);
router.delete("/:id/payments/:paymentId", deletePayment);

module.exports = router;
