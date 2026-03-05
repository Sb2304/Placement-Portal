const express = require("express");
const router = express.Router();
const passport = require("passport");
const studentsController = require("../controllers/students_controller");

// Process Student Login
router.post(
	"/create-session",
	passport.authenticate("student-local", { failureRedirect: "/" }),
	studentsController.createSession
);

// Process Student Job Application
router.post("/apply/:id", passport.checkStudentAuthentication, studentsController.apply);

// Admin Routes
router.post("/add", passport.checkAuthentication, studentsController.add);
router.get("/destroy/:id", passport.checkAuthentication, studentsController.delete);
// Student Skill Management
router.post("/add-skill", passport.checkStudentAuthentication, studentsController.addSkill);
router.post("/remove-skill", passport.checkStudentAuthentication, studentsController.removeSkill);

module.exports = router;