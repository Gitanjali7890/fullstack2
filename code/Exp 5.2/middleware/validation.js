const { body, validationResult } = require("express-validator");

const studentValidationRules = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required"),
    
  body("roll")
    .notEmpty()
    .withMessage("Roll number is required")
    .isInt({ min: 1 })
    .withMessage("Roll number must be a positive integer"),
];

const validateStudent = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const extractedErrors = errors.array().map(err => err.msg);

    if (req.originalUrl.includes("edit")) {
      return res.render("students/edit", {
        student: { _id: req.params.id, ...req.body },
        errors: extractedErrors,
      });
    }

    return res.render("students/new", {
      errors: extractedErrors,
      oldData: req.body,
    });
  }

  next();
};

module.exports = { studentValidationRules, validateStudent };