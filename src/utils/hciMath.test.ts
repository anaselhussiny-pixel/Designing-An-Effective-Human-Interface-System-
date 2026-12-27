import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  validateCheckoutForm,
  calculateSusScore,
  evaluateTaskPerformance,
  formatDuration,
  FREE_SHIPPING_THRESHOLD_CENTS,
  STANDARD_SHIPPING_CENTS,
} from './hciMath';

test('calculateCartTotals handles empty cart without shipping fee', () => {
  const totals = calculateCartTotals([]);
  assert.equal(totals.itemCount, 0);
  assert.equal(totals.subtotalCents, 0);
  assert.equal(totals.shippingCents, 0);
  assert.equal(totals.totalCents, 0);
  assert.equal(totals.qualifiesForFreeShipping, false);
});

test('calculateCartTotals applies standard shipping below threshold', () => {
  const totals = calculateCartTotals([{ unitPriceCents: 9400, quantity: 1 }]);
  assert.equal(totals.itemCount, 1);
  assert.equal(totals.subtotalCents, 9400);
  assert.equal(totals.shippingCents, STANDARD_SHIPPING_CENTS);
  assert.equal(totals.totalCents, 9400 + STANDARD_SHIPPING_CENTS);
  assert.equal(totals.amountToFreeShippingCents, FREE_SHIPPING_THRESHOLD_CENTS - 9400);
  assert.equal(totals.qualifiesForFreeShipping, false);
});

test('calculateCartTotals waives shipping at or above threshold', () => {
  const totals = calculateCartTotals([
    { unitPriceCents: 11200, quantity: 1 },
    { unitPriceCents: 9400, quantity: 1 },
  ]);
  assert.equal(totals.itemCount, 2);
  assert.equal(totals.subtotalCents, 20600);
  assert.equal(totals.shippingCents, 0);
  assert.equal(totals.totalCents, 20600);
  assert.equal(totals.qualifiesForFreeShipping, true);
  assert.equal(totals.freeShippingProgressPercent, 100);
});

test('validateCheckoutForm flags invalid fields and accepts valid input', () => {
  const invalid = validateCheckoutForm(
    { customerName: 'A', customerPhone: '123', shippingAddress: 'St', postalCode: '!' },
    'en',
  );
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.customerName);
  assert.ok(invalid.errors.customerPhone);
  assert.ok(invalid.errors.shippingAddress);
  assert.ok(invalid.errors.postalCode);

  const valid = validateCheckoutForm(
    {
      customerName: 'Farouk Ibrahim',
      customerPhone: '+20 100 555 0199',
      shippingAddress: '14 Tahrir Square, Cairo, Egypt',
      postalCode: '11511',
    },
    'en',
  );
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('calculateSusScore maps 1-5 ratings cleanly to 0-100 scale and grades', () => {
  assert.equal(
    calculateSusScore({
      learnability: 5,
      efficiency: 5,
      memorability: 5,
      errorPrevention: 5,
      satisfaction: 5,
    }).score,
    100,
  );
  assert.equal(
    calculateSusScore({
      learnability: 5,
      efficiency: 5,
      memorability: 5,
      errorPrevention: 5,
      satisfaction: 5,
    }).grade,
    'Excellent',
  );
  assert.equal(
    calculateSusScore({
      learnability: 1,
      efficiency: 1,
      memorability: 1,
      errorPrevention: 1,
      satisfaction: 1,
    }).score,
    0,
  );
  assert.equal(
    calculateSusScore({
      learnability: 4,
      efficiency: 4,
      memorability: 4,
      errorPrevention: 4,
      satisfaction: 4,
    }).score,
    75,
  );
});

test('evaluateTaskPerformance distinguishes optimal, satisfactory, and refinement states', () => {
  const optimal = evaluateTaskPerformance(12, 15, 0);
  assert.equal(optimal.withinTarget, true);
  assert.equal(optimal.errorFree, true);

  const mid = evaluateTaskPerformance(18, 15, 0);
  assert.equal(mid.withinTarget, false);
  assert.equal(mid.errorFree, true);

  const poor = evaluateTaskPerformance(40, 15, 2);
  assert.equal(poor.withinTarget, false);
  assert.equal(poor.errorFree, false);
});

test('formatDuration renders mm:ss zero-padded output', () => {
  assert.equal(formatDuration(0), '00:00');
  assert.equal(formatDuration(9), '00:09');
  assert.equal(formatDuration(75), '01:15');
});
