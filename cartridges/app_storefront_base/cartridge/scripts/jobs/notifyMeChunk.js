'use strict';

var ProductSearchModel = require('dw/catalog/ProductSearchModel');
var SearchStatus = require('dw/system/SearchStatus');
var Logger = require('dw/system/Logger');
var File = require('dw/io/File');
var FileWriter = require('dw/io/FileWriter');
var CSVStreamWriter = require('dw/io/CSVStreamWriter');

var logger = Logger.getLogger('ProductExport', 'ProductExport');
var searchModel;
var productHitIterator;
var csvWriter;
var totalHitCount = 0;
var chunkNumber = 0;
var chunkHitCount = 0;
var totalExportedCount = 0;

/**
 * Creates the search once, so total-count-function and before-step-function
 * can safely initialize it in either call order.
 */
function initializeSearch() {
    var searchStatus;

    if (productHitIterator) {
        return;
    }

    searchModel = new ProductSearchModel();
    searchModel.setPriceMin(400);
    searchStatus = searchModel.search();

    if (searchStatus.statusCode !== SearchStatus.SUCCESSFUL &&
        searchStatus.statusCode !== SearchStatus.ROOT_SEARCH) {
        throw new Error('Product search failed: ' + searchStatus.description);
    }

    productHitIterator = searchModel.getProductSearchHits();
    totalHitCount = productHitIterator.count;

    if (totalHitCount < 0) {
        throw new Error('Product search did not return a known result count.');
    }
}

/**
 * Prepares the price-filtered product search and CSV output.
 */
function beforeStep() {
    var directory = new File(
        File.IMPEX + File.SEPARATOR + 'src' + File.SEPARATOR + 'Google'
    );
    var file = new File(directory, 'products-over-400.csv');

    initializeSearch();

    if (!directory.exists() && !directory.mkdirs()) {
        throw new Error('Unable to create export directory: ' + directory.fullPath);
    }

    csvWriter = new CSVStreamWriter(new FileWriter(file, 'UTF-8'));
    csvWriter.writeNext(['ID', 'NAME', 'Price', 'Online']);
}

/**
 * Reports how many search hits the chunk framework will read.
 *
 * @returns {number} Total product search hits
 */
function getTotalCount() {
    initializeSearch();
    return totalHitCount;
}

/**
 * Marks the start of a chunk for progress reporting.
 */
function beforeChunk() {
    chunkNumber += 1;
    chunkHitCount = 0;
    logger.info('Starting product export chunk {0}.', chunkNumber);
}

/**
 * Reads one product search hit for chunk processing.
 *
 * @returns {dw.catalog.ProductSearchHit|null} Next product hit
 */
function read() {
    if (!productHitIterator.hasNext()) {
        return null;
    }

    chunkHitCount += 1;
    return productHitIterator.next();
}

/**
 * Converts a search hit into CSV rows for represented products priced above 400.
 *
 * @param {dw.catalog.ProductSearchHit} hit - Product search hit
 * @returns {Array<Array<string>>} Rows to write
 */
function process(hit) {
    var representedProducts = hit.getRepresentedProducts();
    var productIterator = representedProducts.iterator();
    var rows = [];

    try {
        while (productIterator.hasNext()) {
            var product = productIterator.next();
            var price = product.priceModel.price;

            if (price && price.available && price.value > 400) {
                rows.push([
                    product.ID,
                    product.name,
                    price.toNumberString(),
                    String(product.online)
                ]);
                totalExportedCount += 1;
            }
        }
    } finally {
        productIterator.close();
    }

    return rows;
}

/**
 * Writes the processed CSV rows for the current chunk.
 *
 * @param {Array<Array<Array<string>>>} items - Processed rows
 */
function write(items) {
    items.forEach(function (rows) {
        rows.forEach(function (row) {
            csvWriter.writeNext(row);
        });
    });
}

/**
 * Reports the number of hits handled by the completed chunk.
 *
 * @param {boolean} success - Whether this chunk completed successfully
 */
function afterChunk(success) {
    if (!success) {
        logger.error('Product export chunk {0} failed.', chunkNumber);
        return;
    }

    logger.info(
        'Completed product export chunk {0}; processed {1} hits and exported {2} products total.',
        chunkNumber,
        chunkHitCount,
        totalExportedCount
    );
}

/**
 * Closes search and file resources after the chunk step.
 *
 * @param {boolean} success - Whether the step completed successfully
 */
function afterStep(success) {
    try {
        if (productHitIterator) {
            productHitIterator.close();
        }
    } finally {
        try {
            if (csvWriter) {
                csvWriter.close();
            }
        } finally {
            searchModel = null;
            productHitIterator = null;
            csvWriter = null;
        }

        if (success) {
            logger.info(
                'Product export completed; exported {0} products to IMPEX/src/Google/products-over-400.csv.',
                totalExportedCount
            );
        } else {
            logger.error('Product export failed after chunk {0}.', chunkNumber);
        }

        totalHitCount = 0;
        chunkNumber = 0;
        chunkHitCount = 0;
        totalExportedCount = 0;
    }
}

module.exports = {
    beforeStep: beforeStep,
    getTotalCount: getTotalCount,
    beforeChunk: beforeChunk,
    read: read,
    process: process,
    write: write,
    afterChunk: afterChunk,
    afterStep: afterStep
};
