'use strict';

var assert = require('chai').assert;
var proxyquire = require('proxyquire').noCallThru().noPreserveCache();
var sinon = require('sinon');

var ArrayList = require('../../../../../mocks/dw.util.Collection');

describe('basket merge hook', function () {
    var addProductToCartStub;
    var ensureAllShipmentsHaveMethodsStub;
    var calculateTotalsStub;
    var getLineItemOptionsStub;
    var loggerWarnStub;

    var mergeHook;

    beforeEach(function () {
        addProductToCartStub = sinon.stub();
        ensureAllShipmentsHaveMethodsStub = sinon.stub();
        calculateTotalsStub = sinon.stub();
        getLineItemOptionsStub = sinon.stub().returns([{ optionId: 'color', selectedValueId: 'red' }]);
        loggerWarnStub = sinon.stub();

        mergeHook = proxyquire('../../../../../../cartridges/app_storefront_base/cartridge/scripts/hooks/basket/merge', {
            'dw/system/Logger': {
                warn: loggerWarnStub
            },
            'dw/system/Status': (function () {
                function Status(code) {
                    this.status = code;
                }

                Status.OK = 'OK';
                return Status;
            }()),
            'dw/system/Transaction': {
                wrap: function (callback) {
                    return callback();
                }
            },
            '*/cartridge/scripts/cart/cartHelpers': {
                addProductToCart: addProductToCartStub,
                ensureAllShipmentsHaveMethods: ensureAllShipmentsHaveMethodsStub
            },
            '*/cartridge/scripts/helpers/productHelpers': {
                getLineItemOptions: getLineItemOptionsStub
            },
            '*/cartridge/scripts/helpers/basketCalculationHelpers': {
                calculateTotals: calculateTotalsStub
            },
            '*/cartridge/scripts/util/collections': proxyquire('../../../../../../cartridges/app_storefront_base/cartridge/scripts/util/collections', {
                'dw/util/ArrayList': ArrayList
            })
        });
    });

    it('should merge stored basket items and coupons into the current basket', function () {
        var bundleChildLineItem = {
            productID: 'child-sku',
            quantityValue: 2
        };
        var standardLineItem = {
            productID: 'simple-sku',
            quantityValue: 1,
            product: {
                bundle: false
            },
            optionProductLineItems: new ArrayList([])
        };
        var bundleLineItem = {
            productID: 'bundle-sku',
            quantityValue: 3,
            product: {
                bundle: true
            },
            optionProductLineItems: new ArrayList([]),
            bundledProductLineItems: new ArrayList([bundleChildLineItem])
        };
        var bonusLineItem = {
            productID: 'bonus-sku',
            quantityValue: 1,
            bonusProductLineItem: true,
            product: {
                bundle: false
            },
            optionProductLineItems: new ArrayList([])
        };
        var storedBasket = {
            productLineItems: new ArrayList([standardLineItem, bundleLineItem, bonusLineItem]),
            couponLineItems: new ArrayList([
                { couponCode: 'SAVE10' }
            ])
        };
        var currentBasket = {
            createCouponLineItem: sinon.stub()
        };

        addProductToCartStub.onCall(0).returns({ error: false });
        addProductToCartStub.onCall(1).returns({ error: true });

        var result = mergeHook.mergeBasket(storedBasket, currentBasket);

        assert.equal(result.status, 'OK');
        assert.equal(addProductToCartStub.callCount, 2);
        assert.isTrue(addProductToCartStub.firstCall.calledWith(
            currentBasket,
            'simple-sku',
            1,
            [],
            [{ optionId: 'color', selectedValueId: 'red' }]
        ));
        assert.isTrue(addProductToCartStub.secondCall.calledWith(
            currentBasket,
            'bundle-sku',
            3,
            [{ pid: 'child-sku', quantity: 2 }],
            [{ optionId: 'color', selectedValueId: 'red' }]
        ));
        assert.isTrue(currentBasket.createCouponLineItem.calledOnce);
        assert.isTrue(currentBasket.createCouponLineItem.calledWith('SAVE10', true));
        assert.isTrue(ensureAllShipmentsHaveMethodsStub.calledOnce);
        assert.isTrue(ensureAllShipmentsHaveMethodsStub.calledWith(currentBasket));
        assert.isTrue(calculateTotalsStub.calledOnce);
        assert.isTrue(calculateTotalsStub.calledWith(currentBasket));
        assert.isTrue(loggerWarnStub.calledOnce);
    });

    it('should return OK without merging when either basket is missing', function () {
        var result = mergeHook.mergeBasket(null, {});

        assert.equal(result.status, 'OK');
        assert.isTrue(addProductToCartStub.notCalled);
        assert.isTrue(ensureAllShipmentsHaveMethodsStub.notCalled);
        assert.isTrue(calculateTotalsStub.notCalled);
    });
});
