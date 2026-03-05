const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
	{
		name: { type: String, required: true, trim: true, minlength: [3, "Name must be at least 3 Characters Long ❌"] },
		email: { type: String, required: true, unique: true, trim: true }, // Added for Login
		password: { type: String, required: true }, // Added for Login
		age: { type: Number, required: true, min: [1, "Age must be at least 1 Year Old ❌"], max: [100, "Age must be at most 100 Years Old ❌"] },
		gender: { type: String, required: true, lowercase: true, enum: ["male", "female", "other"] },
		college: { type: String, required: true, trim: true, minlength: 1 },
		status: { type: String, default: "not placed", trim: true, lowercase: true, enum: ["placed", "not placed"] },
		batch: { type: mongoose.Schema.Types.ObjectId, ref: "Batch" },
		interviews: [{ type: mongoose.Schema.Types.ObjectId, ref: "Interview" }],
		scores: [{ type: mongoose.Schema.Types.ObjectId, ref: "Score" }],
		results: [{ type: mongoose.Schema.Types.ObjectId, ref: "Result" }],
		avatar: { type: String },
		skills: [{ type: String, trim: true }]
	},
	{ timestamps: true }
);

module.exports = mongoose.model("Student", studentSchema);