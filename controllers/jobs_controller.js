const Company = require("../models/company");

//Displays the Job Portal Page
module.exports.portal = async function (req, res) {
	try {
        // Fetch all the companies/opportunities created by the Admin
		let companies = await Company.find({}).sort({ date: 1 });

		return res.render("job", {
			title: "Opportunities Board 💼",
			companies: companies,
		});
	} catch (error) {
		console.log(error);
		req.flash("error", "Error fetching opportunities.");
		return res.redirect("back");
	}
};