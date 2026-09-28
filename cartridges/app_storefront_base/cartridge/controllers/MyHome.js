var server = require("server");
var URLUtils = require("dw/web/URLUtils");
var renderTemplateHelper = require('*/cartridge/scripts/renderTemplateHelper');
var ProductMgr = require("dw/catalog/ProductMgr");
var csrfProtection = require('*/cartridge/scripts/middleware/csrf');
var consentTracking = require('*/cartridge/scripts/middleware/consentTracking');


server.get("Show", function (req, res, next) {
    var ProductMgr = require("dw/catalog/ProductMgr");
    var renderTemplateHelper = require('*/cartridge/scripts/renderTemplateHelper');

    var t = req.querystring;
    var id = req.querystring.pid;
    var product = ProductMgr.getProduct(id);
    var nameArray = [22,34,56,767,765,77,11];
    var car = {
        brand1: "BMW",
        brand2: "BAJAJ",
        brand3: '"TATA"',
    };
    var actionUrl = URLUtils.url('MyHome-AjaxCallISML').toString();
    res.setViewData({ Name: "GYAN" });
    var variationModel = product.getVariationModel();
var attrs = variationModel.getProductVariationAttributes();
var attrArray = attrs.toArray();
var result = [];

for (var i = 0; i < attrArray.length; i++) {
    var attr = attrArray[i];
    var allValues = variationModel.getAllValues(attr).toArray();
    var valueList = [];

    for (var j = 0; j < allValues.length; j++) {
        valueList.push(allValues[j].displayValue);
    }

    result.push({
        ID: attr.ID,
        name: attr.displayName,
        attributes: [
            {
                label: attr.displayName,
                value: valueList
            }
        ]
    });
}

var attributeContext = { product: { attributes: result } };
var attributeTemplate = 'product/components/attributesPre';
var attributesHtml = renderTemplateHelper.getRenderedHtml(
    attributeContext,
    attributeTemplate
);

var r= req.session;
var Y = req.session.currency  ;
req.session.privacyCache.set('name',100)  ;
req.session.privacyCache.set('MyClass',"MyUrl")  ;

var value = req.session.privacyCache.get('name');
var value1 = req.session.privacyCache.get('MyClass');

var ContentMgr = require('dw/content/ContentMgr');
  var contect = ContentMgr.getContent('cookie_hint');

var Cookie = require('dw/web/Cookie');
var cook = new Cookie("", "Gyan Cookie is good"); // de
Cookie.EMPTYNAME= "NewCookie";


 res.base.addHttpCookie(cook);
res.render("home/MyCustomHome", {
        product: product,
        car: car,
        actionUrl: actionUrl,
        renderHtml: attributesHtml,
        nameArray: nameArray
    });

    next();
});

server.get("AjaxCall", function (req, res, next) {
    res.json({
        myFullName: "Gyanaranjan nath",
    });

    next();
});

server.get("AjaxCallISML", function (req, res, next) {
    //res.render('error/notFound');
var product = ProductMgr.getProduct('25519318M');
    var variationModel = product.getVariationModel();
var attrs = variationModel.getProductVariationAttributes();
var attrArray = attrs.toArray();
var result = [];

for (var i = 0; i < attrArray.length; i++) {
    var attr = attrArray[i];
    var allValues = variationModel.getAllValues(attr).toArray();
    var valueList = [];

    for (var j = 0; j < allValues.length; j++) {
        valueList.push(allValues[j].displayValue);
    }

    result.push({
        ID: attr.ID,
        name: attr.displayName,
        attributes: [
            {
                label: attr.displayName,
                value: valueList
            }
        ]
    });
}

var attributeContext = { product: { attributes: result } };
var attributeTemplate = 'product/components/attributesPre';
var attributesHtml = renderTemplateHelper.getRenderedHtml(
    attributeContext,
    attributeTemplate
);
res.json({
        renderHtml: attributesHtml
    });
    next();
});

server.get("Login2",consentTracking.consent,
    server.middleware.https,
    csrfProtection.generateToken , function (req, res, next) {
var target=1;
var URLUtils = require('dw/web/URLUtils');
var actionUrl = URLUtils.url('Account-Login', 'rurl', target);
var createAccountUrl = URLUtils.url('Account-SubmitRegistration', 'rurl', target).relative().toString();
var navTabValue='';
var rememberMe= false;
var userName= "";


 var breadcrumbs = [
            {
                htmlValue: "Go to Home",
                url: URLUtils.home().toString()
            }
        ];

        if (req.currentCustomer.credentials) {
            rememberMe = true;
            userName = req.currentCustomer.credentials.username;
        }

        var loginForm = server.forms.getForm('profile');
                loginForm.clear();
        
                res.render('/home/myLogin', {
                    navTabValue: navTabValue || 'login',
                    actionUrl: actionUrl,
                    profileForm: loginForm,
                     rememberMe: rememberMe,
                    userName: userName,
                    breadcrumbs: breadcrumbs,
                    oAuthReentryEndpoint: 1,
                    createAccountUrl: createAccountUrl
                });

    next();
});

server.get('Locale', function (req, res, next) {
    var LocaleModel = require('*/cartridge/models/locale');
    var Locale = require('dw/util/Locale');
    var Site = require('dw/system/Site');

    var currentSite = Site.getCurrent();
    var siteId = currentSite.getID();
    var allowedLocales = currentSite.allowedLocales;
    var currentLocale = Locale.getLocale(req.locale.id);
    var localeModel = new LocaleModel(currentLocale, allowedLocales, siteId);

    var template = req.querystring.mobile
        ? '/components/header/mobileCountrySelector'
        : '/components/header/countrySelector';

    res.render(template, { localeModel: localeModel });
    next();
});

server.get('Show1', function (req, res, next) {
    var LocaleModel = require('*/cartridge/models/locale');
    var Locale = require('dw/util/Locale');
    var Site = require('dw/system/Site');

    var currentSite = Site.getCurrent();
    var siteId = currentSite.getID();

    res.render('home/MyCustom', { siteId: siteId });
    next();
});


module.exports = server.exports();
