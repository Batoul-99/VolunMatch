const nodemailer = require("nodemailer");
const UserDAL = require("../DAL/UserDAL");


const transporter = process.env.EMAIL_USER && process.env.EMAIL_PASS
    ? nodemailer.createTransport({
        service: "gmail",
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    })
    : null;

function notifyVolunteersNewOpportunity(opportunity, callback){
    if (!transporter) return callback(null, { success: true, message: "Opportunity created. Email notifications are not configured." });
    UserDAL.getVolunteerEmails(function(err, result){
        if(err)
            return callback(err, null);
        

        else if(result.length === 0){
            return callback(null, {
                success: true,
                message: "Opportunity created, but there are no volunteers to notify."
            });

        }

        else{
            const emails = result.map(function(volunteer){
                return volunteer.email;
            });


            const mailOptions = {
                from: process.env.EMAIL_USER,
                to: process.env.EMAIL_USER,
                bcc: emails.join(","),
                subject: "New Volunteer Opportunity - VolunMatch",
                text:
                    "A new volunteer opportunity is available!\n\n" +
                    "Title: " + opportunity.title + "\n" +
                    "Category: " + opportunity.category + "\n" +
                    "Location: " + opportunity.location + "\n\n" +
                    "Login to VolunMatch to view the available shifts and apply."
            };


            transporter.sendMail(mailOptions, function(err, info){
                if(err){
                    callback(err, null);
                }
                else{
                    callback(null, {
                        success: true,
                        message: "Notification emails sent successfully."
                    });

                }

            });
        }
    });
}



function notifyVolunteerAccepted(application, callback) {
    if (!transporter) return callback(null, { success: true, message: "Email notifications are not configured." });

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: application.email,
        subject: "Application Accepted - VolunMatch",

        text:
            "Dear " + application.firstName + ",\n\n" +

            "Congratulations! Your volunteer application has been accepted.\n\n" +

            "Opportunity: " + application.title + "\n" +
            "Location: " + application.location + "\n" +
            "Date: " + new Date(application.shiftDate).toLocaleDateString() + "\n" +
            "Start Time: " + application.startTime.substring(0, 5) + "\n" +
            "End Time: " + application.endTime.substring(0, 5) + "\n\n" +

            "Thank you for volunteering with us!\n\n" +
            "The VolunMatch Team"
    };

    transporter.sendMail(mailOptions, function(err, info) {

        if (err) {
            callback(err, null);
        }
        else {
            callback(null, {
                success: true,
                message: "Acceptance email sent successfully."
            });
        }

    });
}


module.exports = {notifyVolunteersNewOpportunity, notifyVolunteerAccepted};