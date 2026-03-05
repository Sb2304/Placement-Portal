const Company = require("../models/company");

//Displays the Job Portal Page
module.exports.portal = async function (req, res) {
	try {
        // Fetch companies and populate the interviews array to see which students applied
		let companies = await Company.find({})
            .populate({
                path: 'interviews',
                populate: {
                    path: 'student',
                    select: 'name email' // We just need their name to display to the Admin
                }
            })
            .sort({ date: 1 });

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