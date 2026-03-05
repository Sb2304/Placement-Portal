//Require the Passport Library
const passport = require("passport");
//Require the Passport Local Strategy
const LocalStrategy = require("passport-local").Strategy;
//Require the Employee Model
const Employee = require("../models/employee");
//Require the Student Model
const Student = require("../models/student");
//Require the Bcrypt Library
const bcrypt = require("bcryptjs");

//--Authentication for Employees (Admins)--//
passport.use(
	"local",
	new LocalStrategy(
		{
			usernameField: "email", 
			passReqToCallback: true,
		},
		async (req, email, password, done) => {
			try {
				const employee = await Employee.findOne({ email: email });
				if (!employee) {
					req.flash("error", "Invalid Admin Username/Password ❌");
					return done(null, false);
				}
				const isMatch = await bcrypt.compare(password, employee.password);
				if (!isMatch) {
					req.flash("error", "Invalid Admin Username/Password ❌");
					return done(null, false);
				}
				// Add a role flag so we know this is an admin
				employee.role = 'admin';
				return done(null, employee);
			} catch (err) {
				console.log("Error in finding the Admin --> Passport ❌", err);
				req.flash("error", err);
				return done(err);
			}
		}
	)
);

//--Authentication for Students--//
passport.use(
	"student-local",
	new LocalStrategy(
		{
			usernameField: "email",
			passReqToCallback: true,
		},
		async (req, email, password, done) => {
			try {
				const student = await Student.findOne({ email: email });
				if (!student) {
					req.flash("error", "Invalid Student Username/Password ❌");
					return done(null, false);
				}
				// Note: For now we compare raw passwords. Once we build the student registration, we will hash them!
				if (password !== student.password) {
					req.flash("error", "Invalid Student Username/Password ❌");
					return done(null, false);
				}
				// Add a role flag so we know this is a student
				student.role = 'student';
				return done(null, student);
			} catch (err) {
				console.log("Error in finding the Student --> Passport ❌", err);
				req.flash("error", err);
				return done(err);
			}
		}
	)
);

//--Serializing the User to decide which key is to be kept in the cookies--//
passport.serializeUser((user, done) => {
	// Store both the ID and the role in the session so we know who is logged in
	done(null, { id: user.id, role: user.role });
});

//--Deserializing the User from the key in the cookies--//
passport.deserializeUser((obj, done) => {
	if (obj.role === 'admin') {
		Employee.findById(obj.id, (err, employee) => {
			if (err) return done(err);
			if (employee) employee.role = 'admin';
			return done(null, employee);
		});
	} else if (obj.role === 'student') {
		Student.findById(obj.id, (err, student) => {
			if (err) return done(err);
			if (student) student.role = 'student';
			return done(null, student);
		});
	}
});

//Creating a middleware to check if ANY user is authenticated
passport.checkAuthentication = function (req, res, next) {
	if (req.isAuthenticated()) return next();
	return res.redirect("/");
};

//Creating a middleware to check if specifically an ADMIN is authenticated
passport.checkAdminAuthentication = function (req, res, next) {
	if (req.isAuthenticated() && req.user.role === 'admin') return next();
	req.flash("error", "Unauthorized: Admins Only ❌");
	return res.redirect("/");
};

//Creating a middleware to check if specifically a STUDENT is authenticated
passport.checkStudentAuthentication = function (req, res, next) {
	if (req.isAuthenticated() && req.user.role === 'student') return next();
	req.flash("error", "Unauthorized: Students Only ❌");
	return res.redirect("/");
};

//Middleware to set the authenticated user in the response locals
passport.setAuthenticatedUser = function (req, res, next) {
	if (req.isAuthenticated()) {
		res.locals.user = req.user;
		// Make the role easily accessible in EJS templates
		res.locals.userRole = req.user.role; 
	}
	next();
};

module.exports = passport;