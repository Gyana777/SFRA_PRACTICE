'use strict';

var CustomObjectMgr = require('dw/object/CustomObjectMgr');
var Status = require('dw/system/Status');
var Site = require('dw/system/Site');
var ProductMgr = require('dw/catalog/ProductMgr');
var Transaction = require('dw/system/Transaction');
var emailHelpers = require('*/cartridge/scripts/helpers/emailHelpers');
var ProductSearchModel = require('dw/catalog/ProductSearchModel');
var File = require('dw/io/File');
var FileWriter = require('dw/io/FileWriter');
var CSVStreamWriter = require('dw/io/CSVStreamWriter');

/**
 * Checks whether a product currently has inventory available for sale.
 *
 * @param {dw.catalog.Product} product - Product to check
 * @returns {boolean} Whether the product is back in stock
 */
function isBackInStock(product) {
    var inventoryRecord;

    if (!product || !product.online) {
        return false;
    }

    inventoryRecord = product.availabilityModel.inventoryRecord;
    return !!inventoryRecord &&
        (inventoryRecord.perpetual || inventoryRecord.ATS.value > 0);
}

/**
 * Sends back-in-stock notifications for the stored notify-me subscriptions.
 * If a productId is supplied as a job parameter, only that custom object is
 * processed. Otherwise, all notifyMe1 custom objects are processed.
 *
 * @param {Object} args - Job arguments
 * @returns {dw.system.Status} Job execution status
 */
function notifyMeNotification(args) {
    var productId = args && args.PId;
    var notifyMeObjects;
    var iterator;
    var from = Site.current.getCustomPreferenceValue('customerServiceEmail') ||
        'no-reply@testorganization.com';

    if (productId) {
        notifyMeObjects = [CustomObjectMgr.getCustomObject('notifyMe1', productId)];
    } else {
        iterator = CustomObjectMgr.queryCustomObjects('notifyMe1', '', null);
        notifyMeObjects = [];
        try {
            while (iterator.hasNext()) {
                notifyMeObjects.push(iterator.next());
            }
        } finally {
            iterator.close();
        }
    }

    notifyMeObjects.forEach(function (notifyMe) {
        var subscribedProductId;
        var product;
        var sentEmail = false;

        if (!notifyMe || !notifyMe.custom.emailIds) {
            return;
        }

        subscribedProductId = notifyMe.custom.pid || notifyMe.key;
        product = ProductMgr.getProduct(subscribedProductId);

        if (!isBackInStock(product)) {
            return;
        }

        notifyMe.custom.emailIds.split(',').forEach(function (email) {
            var recipient = email.trim();

            if (!recipient || !emailHelpers.validateEmail(recipient)) {
                return;
            }

            emailHelpers.sendEmail({
                to: recipient,
                subject: 'Your product ' + subscribedProductId + ' is back in stock',
                from: from,
                type: emailHelpers.emailTypes.notifyMe
            }, 'product/notifyMeEmail', {
                productId: subscribedProductId
            });
            sentEmail = true;
        });

        if (sentEmail) {
            Transaction.wrap(function () {
                CustomObjectMgr.remove(notifyMe);
            });
        }
    });

    return new Status(Status.OK);
}

function notifyMeNotification(args) {
var FileWriter = require('dw/io/FileWriter');
var File = require('dw/io/File');
var file = new File(File.IMPEX+File.SEPARATOR+'scr'+ File.SEPARATOR+ 'Google'+ 'productDetails.csv');
var fileWriter = new FileWriter(file);
var CSVStreamWriter = require('dw/io/CSVStreamWriter');
var CSVStreamWriter = new CSVStreamWriter (fileWriter);

    return new Status(Status.OK);

}




function exportProductsAbove400UsingSearch() {
    var searchModel = new ProductSearchModel();
    var directory = new File(
        File.IMPEX + File.SEPARATOR + 'src' + File.SEPARATOR + 'Google'
    );
    var file = new File(directory, 'products-over-400.csv');
    var csvWriter;
    var hits;
    var status;

    if (!directory.exists() && !directory.mkdirs()) {
        throw new Error('Unable to create export directory: ' + directory.fullPath);
    }

    csvWriter = new CSVStreamWriter(new FileWriter(file, 'UTF-8'));

    try {
        searchModel.setPriceMin(400);
        status = searchModel.search();

        if (status.isError()) {
            throw new Error('Product search failed.');
        }

        csvWriter.writeNext(['ID', 'NAME', 'Price', 'Online']);
        hits = searchModel.getProductSearchHits();

        while (hits.hasNext()) {
            var hit = hits.next();
            var products = hit.getRepresentedProducts();
            var productIterator = products.iterator();

            try {
                while (productIterator.hasNext()) {
                    var product = productIterator.next();
                    var price = product.priceModel.price;

                    if (price && price.available && price.value > 400) {
                        csvWriter.writeNext([
                            product.ID,
                            product.name,
                            price.toNumberString(),
                            String(product.online)
                        ]);
                    }
                }
            } finally {
                productIterator.close();
            }
        }
    } finally {
        if (hits) {
            hits.close();
        }
        csvWriter.close();
    }
}
module.exports = {
    notifyMeNotification: notifyMeNotification,
    exportProductsAbove400UsingSearch: exportProductsAbove400UsingSearch
};
