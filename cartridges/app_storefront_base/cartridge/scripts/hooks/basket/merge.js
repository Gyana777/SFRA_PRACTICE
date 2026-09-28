'use strict';

var Logger = require('dw/system/Logger');
var Status = require('dw/system/Status');
var Transaction = require('dw/system/Transaction');

var cartHelper = require('*/cartridge/scripts/cart/cartHelpers');
var productHelper = require('*/cartridge/scripts/helpers/productHelpers');
var basketCalculationHelpers = require('*/cartridge/scripts/helpers/basketCalculationHelpers');
var collections = require('*/cartridge/scripts/util/collections');

/**
 * Build a child product payload compatible with cart helpers for bundle merging.
 *
 * @param {dw.order.ProductLineItem} lineItem - Source bundle line item
 * @returns {Object[]} child product payload
 */
function getChildProducts(lineItem) {
    return collections.map(lineItem.bundledProductLineItems, function (bundleItem) {
        return {
            pid: bundleItem.productID,
            quantity: bundleItem.quantityValue
        };
    });
}

/**
 * Build the selected option payload compatible with cart helpers.
 *
 * @param {dw.order.ProductLineItem} lineItem - Source line item
 * @returns {Object[]} selected options
 */
function getSelectedOptions(lineItem) {
    return productHelper.getLineItemOptions(lineItem.optionProductLineItems, lineItem.productID);
}

/**
 * Merge source basket line items into the current basket.
 *
 * @param {dw.order.Basket} source - Registered shopper's stored basket
 * @param {dw.order.Basket} currentBasket - Guest basket transferred to current customer
 * @returns {dw.system.Status} merge status
 */
function mergeBasket(source, currentBasket) {
    if (!source || !currentBasket) {
        return new Status(Status.OK);
    }

    var skippedProducts = [];

    Transaction.wrap(function () {
        collections.forEach(source.productLineItems, function (sourceLineItem) {
            if (sourceLineItem.bonusProductLineItem) {
                return;
            }

            var result = cartHelper.addProductToCart(
                currentBasket,
                sourceLineItem.productID,
                sourceLineItem.quantityValue,
                sourceLineItem.product.bundle ? getChildProducts(sourceLineItem) : [],
                getSelectedOptions(sourceLineItem)
            );

            if (result.error) {
                skippedProducts.push(sourceLineItem.productID);
            }
        });

        collections.forEach(source.couponLineItems, function (couponLineItem) {
            try {
                currentBasket.createCouponLineItem(couponLineItem.couponCode, true);
            } catch (e) {
                Logger.warn('Cart merge skipped coupon {0}: {1}', couponLineItem.couponCode, e.message);
            }
        });

        cartHelper.ensureAllShipmentsHaveMethods(currentBasket);
        basketCalculationHelpers.calculateTotals(currentBasket);
    });

    if (skippedProducts.length) {
        Logger.warn('Cart merge skipped products due to validation or inventory limits: {0}', skippedProducts.join(','));
    }

    return new Status(Status.OK);
}

module.exports = {
    mergeBasket: mergeBasket
};
