const express = require("express");
const router = express.Router();
const studentController = require("../controllers/studentController");
const {
  studentValidationRules,
  validateStudent,
} = require("../middleware/validation");

router.get("/", studentController.getAllStudents);

router.get("/new", studentController.showNewForm);

router.post(
  "/",
  studentValidationRules,
  validateStudent,
  studentController.createStudent
);

router.get("/edit/:id", studentController.showEditForm);

router.put(
  "/:id",
  studentValidationRules,
  validateStudent,
  studentController.updateStudent
);

router.delete("/:id", studentController.deleteStudent);

module.exports = router;