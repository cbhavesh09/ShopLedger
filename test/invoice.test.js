var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function checkFigures(order, expectedInvoice, expectedRows, expectedCheckout) {
  var printed = invoice.computeInvoiceFigures(order);
  var checkout = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(
    [printed.subtotal, printed.discount, printed.tax, printed.cgst, printed.sgst, printed.total],
    expectedInvoice,
    'Invoice subtotal, discount, GST, CGST, SGST, and total'
  );
  assert.deepEqual(
    printed.rows.map(function (row) {
      return [row.hsn, row.gstPercent, row.line, row.lineTax];
    }),
    expectedRows,
    'Invoice line HSN, GST rate, gross, and GST amount'
  );
  assert.deepEqual(
    [checkout.subtotal, checkout.discount, checkout.tax, checkout.cgst, checkout.sgst, checkout.total],
    expectedCheckout,
    'Checkout subtotal, discount, GST, CGST, SGST, and total'
  );
}

// Saved-style lines use HSN when gstRate is absent.
test('CURRENT BEHAVIOUR: #1001 prints the checkout GST slabs for 5% and 12% items', function () {
  checkFigures({
    coupon: '',
    items: [
      { hsn: '0713', price: 165, qty: 2 },
      { hsn: '0405', price: 140, qty: 2 }
    ]
  }, [610, 0, 50.10, 25.05, 25.05, 660.10], [
    ['0713', 5, 330, 16.50],
    ['0405', 12, 280, 33.60]
  ], [610, 0, 50.10, 25.05, 25.05, 660.10]);
});

test('CURRENT BEHAVIOUR: #1002 applies SAVE10 before GST', function () {
  checkFigures({
    coupon: 'SAVE10',
    items: [
      { hsn: '1006', price: 640, qty: 1 },
      { hsn: '1512', price: 190, qty: 2 }
    ]
  }, [1020, 102, 45.90, 22.95, 22.95, 963.90], [
    ['1006', 5, 640, 28.80],
    ['1512', 5, 380, 17.10]
  ], [1020, 102, 45.90, 22.95, 22.95, 963.90]);
});

test('CURRENT BEHAVIOUR: #1004 applies the Rs 150 SAVE10 cap on the invoice', function () {
  checkFigures({
    coupon: 'SAVE10',
    items: [{ hsn: '1508', price: 1120, qty: 2 }]
  }, [2240, 150, 104.50, 52.25, 52.25, 2194.50], [
    ['1508', 5, 2240, 104.50]
  ], [2240, 150, 104.50, 52.25, 52.25, 2194.50]);
});

test('CURRENT BEHAVIOUR: #1008 matches checkout for 18% items with no coupon', function () {
  checkFigures({
    coupon: '',
    items: [
      { hsn: '0902', price: 140, qty: 1, gstRate: 18 },
      { hsn: '2106', price: 180, qty: 2 }
    ]
  }, [500, 0, 90, 45, 45, 590], [
    ['0902', 18, 140, 25.20],
    ['2106', 18, 360, 64.80]
  ], [500, 0, 90, 45, 45, 590]);
});

test('invoice matches checkout for mixed GST slabs and a capped coupon', function () {
  checkFigures({
    coupon: 'SAVE10',
    items: [
      { hsn: '1006', price: 640, qty: 1 },
      { hsn: '0405', price: 800, qty: 2 }
    ]
  }, [2240, 150, 209, 104.50, 104.50, 2299], [
    ['1006', 5, 640, 29.86],
    ['0405', 12, 1600, 179.14]
  ], [2240, 150, 209, 104.50, 104.50, 2299]);
});
