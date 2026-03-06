const Student = require("../models/Student");

exports.getAllStudents = async (req, res, next) => {
  try {
    const students = await Student.find().sort({ roll: 1 });
    res.render("students/index", { students });
  } catch (error) {
    next(error);
  }
};

exports.showNewForm = (req, res) => {
  res.render("students/new", { errors: [], oldData: {} });
};

exports.createStudent = async (req, res, next) => {
  try {
    const { name, roll } = req.body;
    await Student.create({ name, roll });
    res.redirect("/students");
  } catch (error) {
    if (error.code === 11000) {
      return res.render("students/new", {
        errors: ["Roll number must be unique"],
        oldData: req.body,
      });
    }
    next(error);
  }
};

exports.showEditForm = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).send("Student not found");
    }
    res.render("students/edit", { student, errors: [] });
  } catch (error) {
    next(error);
  }
};

exports.updateStudent = async (req, res, next) => {
  try {
    const { name, roll } = req.body;
    await Student.findByIdAndUpdate(
      req.params.id,
      { name, roll },
      { new: true, runValidators: true }
    );
    res.redirect("/students");
  } catch (error) {
    if (error.code === 11000) {
      return res.render("students/edit", {
        student: { _id: req.params.id, ...req.body },
        errors: ["Roll number must be unique"],
      });
    }
    next(error);
  }
};

exports.deleteStudent = async (req, res, next) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.redirect("/students");
  } catch (error) {
    next(error);
  }
};