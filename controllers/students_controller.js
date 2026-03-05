const Student = require("../models/student");
const Course = require("../models/course");
const Batch = require("../models/batch");
const Enrolment = require("../models/enrolment");
const Interview = require("../models/interview");
const Score = require("../models/score");
const Result = require("../models/result");
const Company = require("../models/company");
const { DBValidation, pathFinder } = require("../config/middleware");
const mongoose = require("mongoose");

// ==========================================
// ADMIN FUNCTIONS (Original Logic Preserved)
// ==========================================
module.exports.add = async (req, res) => {
	let DSA, REACT, WEB;

	try {
		let course = await Course.find({});
		if (course.length === 0) {
			DSA = await Course.create({ name: "data structures & algorithms" });
			WEB = await Course.create({ name: "web development" });
			REACT = await Course.create({ name: "react" });
		}
	} catch (error) {
		console.log(error);
	}

	try {
		let { name, email, password, age, gender, college, batch, dsa_score, react_score, web_score } = req.body;

        // Check if student exists
		let existingStudent = await Student.findOne({ email: email });
		if (existingStudent) {
			return res.status(400).json({ status: "error", message: "Student Email already exists! ❌" });
		}

		//Create a new Student (With Email & Password added)
		let student = await Student.create({
			name, email, password,
			age: Number(age),
			gender, college,
			avatar: gender === "male" ? pathFinder("images/male-avatar.png") : pathFinder("images/female-avatar.png"),
			interviews: [], scores: [], results: [],
		});

		let BATCH = await Batch.findOne({ name: batch });
		if (!BATCH) BATCH = await Batch.create({ name: batch });
		BATCH.students.push(student);
		await BATCH.save();

		let obj = {};

		if (!!(DSA && WEB && REACT)) {
			let COURSES = [DSA, WEB, REACT];
			for (let COURSE of COURSES) {
				let SCORE = 0;
				if (COURSE.name === "data structures & algorithms") { SCORE = Number(dsa_score); obj.dsa = SCORE; } 
                else if (COURSE.name === "web development") { SCORE = Number(web_score); obj.webd = SCORE; } 
                else if (COURSE.name === "react") { SCORE = Number(react_score); obj.react = SCORE; }
				
				let score = await Score.create({ score: SCORE, student: student._id, course: COURSE._id });
				COURSE.scores.push(score); await COURSE.save();
				student.scores.push(score); await student.save();
				
				let enrolment = await Enrolment.findOne({ batch: BATCH._id, course: COURSE._id });
				if (!enrolment) {
					enrolment = await Enrolment.create({ batch: BATCH._id, course: COURSE._id });
					BATCH.enrolments.push(enrolment); await BATCH.save();
					COURSE.enrolments.push(enrolment); await COURSE.save();
					enrolment.batch.students = BATCH.students; enrolment.course.scores = COURSE.scores; await enrolment.save();
				} else {
					enrolment.batch.students = BATCH.students; enrolment.course.scores = COURSE.scores; await enrolment.save();
					await Batch.findOneAndUpdate({ "enrolments._id": enrolment._id }, { $set: { "enrolments.$.batch": enrolment.batch, "enrolments.$.course": enrolment.course } });
					await Course.findOneAndUpdate({ "enrolments._id": enrolment._id }, { $set: { "enrolments.$.batch": enrolment.batch, "enrolments.$.course": enrolment.course } });
				}
			}
		} else {
			let courses = await Course.find({});
			for (let course of courses) {
				let SCORE = 0;
				if (course.name === "data structures & algorithms") { SCORE = Number(dsa_score); obj.dsa = SCORE; } 
                else if (course.name === "web development") { SCORE = Number(web_score); obj.webd = SCORE; } 
                else if (course.name === "react") { SCORE = Number(react_score); obj.react = SCORE; }
				
				let score = await Score.create({ score: SCORE, student: student._id, course: course._id });
				course.scores.push(score); await course.save();
				student.scores.push(score); await student.save();
				
				let enrolment = await Enrolment.findOne({ batch: BATCH._id, course: course._id });
				if (!enrolment) {
					enrolment = await Enrolment.create({ batch: BATCH._id, course: course._id });
					BATCH.enrolments.push(enrolment); await BATCH.save();
					course.enrolments.push(enrolment); await course.save();
					enrolment.batch.students = BATCH.students; enrolment.course.scores = course.scores; await enrolment.save();
				} else {
					enrolment.batch.students = BATCH.students; enrolment.course.scores = course.scores; await enrolment.save();
					await Batch.findOneAndUpdate({ "enrolments._id": enrolment._id }, { $set: { "enrolments.$.batch": enrolment.batch, "enrolments.$.course": enrolment.course } });
					await Course.findOneAndUpdate({ "enrolments._id": enrolment._id }, { $set: { "enrolments.$.batch": enrolment.batch, "enrolments.$.course": enrolment.course } });
				}
			}
		}

		student.batch = BATCH;
		await student.save();

		let interviews = await Interview.find({ student: student._id });
		if (interviews.length !== 0) {
			for (let interview of interviews) { student.interviews.push(interview); await student.save(); }
		}

		let results = await Result.find({ student: student._id });
		if (results.length !== 0) {
			for (let result of results) { student.results.push(result); await student.save(); }
		}

		obj.id = student._id.toString();
		obj.name = student.name;
        obj.email = student.email;
		obj.age = student.age;
		obj.gender = student.gender;
		obj.college = student.college;
		obj.batch = student.batch.name;
		obj.status = student.status;
		obj.avatar = student.avatar;

		return res.status(200).json({ status: "success", message: "Student Created Successfully 🎊 🥳", student: obj });
	} catch (error) {
		console.log(error);
		const obj = DBValidation(req, res, error);
		req.flash("error", obj.message);
		return res.status(500).json({ status: "error", message: obj.message, response: error, error: "Internal Server Error" });
	}
};

module.exports.delete = async (req, res) => {
	try {
		const CHECK = mongoose.Types.ObjectId.isValid(req.params.id);
		if (!CHECK) return res.status(200).json({ status: "error", message: "Invalid ID 🤷‍♂️" });

		let student = await Student.findById(req.params.id);
		if (!student) return res.status(404).json({ status: "error", message: "Student Not Found 🤷‍♂️" });

		let batch = await Batch.findById(student.batch._id);
		if (batch) { batch.students.pull(student); await batch.save(); }

		let scores = await Score.find({ student: student._id });
		for (let score of scores) {
			let course = await Course.findById(score.course._id);
			if (course) { course.scores.pull(score); await course.save(); }
			await score.remove();
			
			let enrolment = await Enrolment.findOne({ batch: batch._id, course: course._id });
			if (enrolment) {
				enrolment.batch.students = batch.students; enrolment.course.scores = course.scores; await enrolment.save();
				await Batch.findOneAndUpdate({ "enrolments._id": enrolment._id }, { $set: { "enrolments.$.batch": enrolment.batch, "enrolments.$.course": enrolment.course } });
				await Course.findOneAndUpdate({ "enrolments._id": enrolment._id }, { $set: { "enrolments.$.batch": enrolment.batch, "enrolments.$.course": enrolment.course } });
			}
		}

		if (batch.students.length === 0) {
			let enrolments = await Enrolment.find({ batch: batch._id });
			for (let enrolment of enrolments) {
				let course = await Course.findById(enrolment.course._id);
				course.enrolments.pull(enrolment); await course.save();
				await enrolment.remove();
			}
			await batch.remove();
		}

		let interviews = await Interview.find({ student: student._id });
		await Company.updateMany({ interviews: { $in: interviews } }, { $pull: { interviews: { $in: interviews } } });
		let results = await Result.find({ student: student._id });
		await Company.updateMany({ results: { $in: results } }, { $pull: { results: { $in: results } } });

		let interviewIds = [];
		for (let result of results) await result.remove();
		for (let interview of interviews) { interviewIds.push(interview.id); await interview.remove(); }

		let studentID = student.id;
		await student.remove();

		let students = await Student.find({});
		if (students.length === 0) {
			students = [];
			await Interview.deleteMany({});
			await Result.deleteMany({});
			await Company.updateMany({}, { $set: { interviews: [], results: [] } });
		}
		let companies = await Company.find({}).populate("interviews");
		if (companies.length === 0) companies = [];

		return res.status(200).json({ status: "success", message: "Student Deleted Successfully 🎊 🥳", students: students, companies: companies, interviewIDs: interviewIds, studentID: studentID });
	} catch (error) {
		console.log(error);
		return res.status(500).json({ status: "error", message: "Internal Server Error" });
	}
};

// ==========================================
// STUDENT FUNCTIONS (Our New Logic Restored)
// ==========================================

module.exports.createSession = (req, res) => {
	req.flash("success", "Student Logged In Successfully 🎓");
	return res.redirect("/");
};

module.exports.apply = async (req, res) => {
	try {
		const companyId = req.params.id;
		const studentId = req.user._id;

		const existingInterview = await Interview.findOne({ company: companyId, student: studentId });
		if (existingInterview) {
			req.flash("error", "You have already applied for this role! ❌");
			return res.redirect("back");
		}

		const result = await Result.create({ result: "to be decided", student: studentId, company: companyId });
		const interview = await Interview.create({ company: companyId, student: studentId, result: result._id });

		result.interview = interview._id;
		await result.save();

		const company = await Company.findById(companyId);
		company.interviews.push(interview._id);
		company.results.push(result._id);
		await company.save();

		const student = await Student.findById(studentId);
		student.interviews.push(interview._id);
		student.results.push(result._id);
		await student.save();

		req.flash("success", "Application submitted successfully! Good luck! 🚀");
		return res.redirect("back");
	} catch (error) {
		console.log("Application Error:", error);
		req.flash("error", "Could not submit application. Please try again. ❌");
		return res.redirect("back");
	}
};
// Add a skill to Student Profile
module.exports.addSkill = async (req, res) => {
	try {
		let student = await Student.findById(req.user._id);
		if (!student.skills) student.skills = []; // Safety check
		
		if (!student.skills.includes(req.body.skill)) {
			student.skills.push(req.body.skill);
			await student.save();
			req.flash("success", "Skill added to your profile! 🎯");
		}
		return res.redirect("back");
	} catch (error) {
		console.log("Error adding skill:", error);
		req.flash("error", "Could not add skill.");
		return res.redirect("back");
	}
};

// Remove a skill from Student Profile
module.exports.removeSkill = async (req, res) => {
	try {
		let student = await Student.findById(req.user._id);
		student.skills = student.skills.filter(s => s !== req.body.skill);
		await student.save();
		req.flash("success", "Skill removed from profile.");
		return res.redirect("back");
	} catch (error) {
		console.log("Error removing skill:", error);
		req.flash("error", "Could not remove skill.");
		return res.redirect("back");
	}
};