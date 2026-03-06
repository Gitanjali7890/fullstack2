const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Student name is required"],
      trim: true,
    },
    roll: {
      type: Number,
      required: [true, "Roll number is required"],
      unique: true,
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Student", studentSchema);