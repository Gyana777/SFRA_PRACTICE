var processInclude = require("./util");

$(document).ready(function () {
    console.log("MyCustom.js loaded");
    processInclude(require("./myClient/myCustomClient"));
});
