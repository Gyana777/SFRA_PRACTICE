'use strict';

/**
 * @namespace Home
 */

var server = require('server');
var cache = require('*/cartridge/scripts/middleware/cache');
var consentTracking = require('*/cartridge/scripts/middleware/consentTracking');
var pageMetaData = require('*/cartridge/scripts/middleware/pageMetaData');

/**
 * Any customization on this endpoint, also requires update for Default-Start endpoint
 */
/**
 * Home-Show : This endpoint is called when a shopper navigates to the home page
 * @name Base/Home-Show
 * @function
 * @memberof Home
 * @param {middleware} - consentTracking.consent
 * @param {middleware} - cache.applyDefaultCache
 * @param {category} - non-sensitive
 * @param {renders} - isml
 * @param {serverfunction} - get
 */
server.get('Show', consentTracking.consent, cache.applyDefaultCache, function (req, res, next) {
    var Site = require('dw/system/Site');
    var PageMgr = require('dw/experience/PageMgr');
    var pageMetaHelper = require('*/cartridge/scripts/helpers/pageMetaHelper');

    pageMetaHelper.setPageMetaTags(req.pageMetaData, Site.current);

    var page = PageMgr.getPage('homepage');
    res.setViewData({Name: "GYAN"});
        var cars = [{
            brand1 : "BMW",
            brand2 : "BAJAJ",
            brand3 : '"TATA"'
        }, "Priti", "Priyanka"];

        var ProductMgr = require('dw/catalog/ProductMgr');
        var MasterPro = ProductMgr.getProduct("25688632M");
        var VarinatPro = ProductMgr.getProduct("701644259259M");
        var ProductSet = ProductMgr.getProduct("in-store-setM");
        var BoundlePro = ProductMgr.getProduct("womens-jewelry-bundleM");
        var OptionsPro = ProductMgr.getProduct("nikon-f700-bodyM");

    if (page && page.isVisible()) {
        res.page('homepage');
    } else {
        res.render('home/homePage', {cars : cars});
    }
    next();
}, pageMetaData.computedPageMetaData);

server.get('ErrorNotFound', function (req, res, next) {
    res.setStatusCode(404);
    res.render('error/notFound');
    next();
});

module.exports = server.exports();
