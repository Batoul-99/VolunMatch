const AttendanceDAL = require("../DAL/AttendanceDAL");
const ShiftDAL = require("../DAL/ShiftDAL");
const ApplicationDAL = require("../DAL/ApplicationDAL");


function getAttendance(shiftID, organizerID, callback) {

    if (!shiftID || !organizerID) {
        return callback(null, {
            success: false,
            message: "Missing required information."
        });
    }

    ShiftDAL.getShiftByID(shiftID, organizerID, function(err, shift) {

        if (err) {
            return callback(err, null);
        }

        if (!shift) {
            return callback(null, {
                success: false,
                message: "Shift not found or access denied."
            });
        }

        AttendanceDAL.getAcceptedVolunteers(shiftID, function(err, result) {

            if (err) {
                return callback(err, null);
            }

            callback(null, {
                success: true,
                shift: shift,
                volunteers: result
            });

        });

    });
}

//this is a helper function used 
function calculateHours(startTime, endTime) {

    const start = startTime.split(":");
    const end = endTime.split(":");

    const startMinutes = Number(start[0]) * 60 + Number(start[1]);

    const endMinutes = Number(end[0]) * 60 + Number(end[1]);

    const hours = (endMinutes - startMinutes) / 60;

    return hours;
}


function markAttendance(applicationID, organizerID, attendanceStatus, callback) {

    if (!applicationID || !organizerID || !attendanceStatus) {
        return callback(null, {
            success: false,
            message: "Missing required information."
        });
    }

    if (attendanceStatus !== "Attended" && attendanceStatus !== "Absent") {
        return callback(null, {
            success: false,
            message: "Invalid attendance status."
        });
    }

    ApplicationDAL.getApplicationByID(applicationID, organizerID, function(err, application) {

        if (err) {
            return callback(err, null);
        }

        if (!application) {
            return callback(null, {
                success: false,
                message: "Application not found or access denied."
            });
        }

        if (application.status !== "Accepted") {
            return callback(null, {
                success: false,
                message: "Only accepted volunteers can have attendance recorded."
            });
        }

        const shiftDate = new Date(application.shiftDate)
            .toLocaleDateString("sv-SE");

        const shiftEnd = new Date(shiftDate + "T" + application.endTime);

        if (new Date() < shiftEnd) {
            return callback(null, {
                success: false,
                message: "Attendance cannot be recorded before the shift ends."
            });
        }

        AttendanceDAL.getAttendanceByApplication(applicationID, function(err, attendance) {

            if (err) {
                return callback(err, null);
            }

            if (attendance) {
                return callback(null, {
                    success: false,
                    message: "Attendance has already been recorded."
                });
            }

            let hoursCompleted = 0;

            if (attendanceStatus === "Attended") {
                hoursCompleted = calculateHours(
                    application.startTime,
                    application.endTime
                );
            }

            AttendanceDAL.addAttendance(
                applicationID,
                attendanceStatus,
                hoursCompleted,
                function(err, result) {

                    if (err) {
                        return callback(err, null);
                    }

                    callback(null, {
                        success: true,
                        message: "Attendance recorded successfully!",
                        shiftID: application.shiftID
                    });

                }
            );

        });

    });
}



module.exports = { getAttendance, markAttendance};