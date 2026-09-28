"use strict";

/**
 * @namespace Account
 */

var server = require("server");

var csrfProtection = require("*/cartridge/scripts/middleware/csrf");
var userLoggedIn = require("*/cartridge/scripts/middleware/userLoggedIn");
var Transaction = require('dw/system/Transaction');

server.post(
    "Submit",

    function (req, res, next) {
        var querystring = req.querystring; // PId, email

        var CustomObjectMgr = require('dw/object/CustomObjectMgr');

        var pId = req.form.PId;
        var email = req.form.email;
        var a= request;
        var b= req.form;

        // Get existing custom object using PId as the key
        var notifyMe = CustomObjectMgr.getCustomObject("notifyMe1", pId);

        if (notifyMe) {
            // Existing PId
            var emailIds = notifyMe.custom.emailIds || "";

            // Convert comma-separated string into array
            var emails = emailIds ? emailIds.split(",") : [];

            // Check if email already exists
            if (emails.indexOf(email) === -1) {
                emails.push(email);

                // Update emailIds
                Transaction.wrap(function () {
                    notifyMe.custom.emailIds = emails.join(",");
                });
            }
        } else {
            try {
                // PId does not exist, create new object
            Transaction.wrap(function () {
                notifyMe = CustomObjectMgr.createCustomObject("notifyMe1", pId);
                notifyMe.custom.emailIds = email;
            });
            } catch (error) {
                var aa=error;
                var b=10;
            }
            
        }
        res.json({ Notify: "Data Saved Successfully, Thank you", success: true });

        next();
    },
);
module.exports = server.exports();
