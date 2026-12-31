import assert from 'node:assert/strict';
import { test } from 'node:test';
import { evaluateMonthlyCost } from '../src/monthly-cost.js';
import { getTotalMonthlyWithUtilities } from '../src/matching.js';

const complete = {rentMinor:18500, electricityMinor:1000, gasMinor:500, waterMinor:500, internetMinor:500, otherRecurringMinor:0};

test('C01: old helper silently treats missing utilities as zero (characterization)', () => {
  assert.equal(getTotalMonthlyWithUtilities({rentPerPerson:185}),185);
  assert.equal(getTotalMonthlyWithUtilities({rentPerPerson:185,utilities:{electricity:null}}),185);
});
test('C02: old helper allows negative charges and malformed amount NaN (characterization)', () => {
  assert.equal(getTotalMonthlyWithUtilities({rentPerPerson:185,utilities:{gas:-50}}),135);
  assert.ok(Number.isNaN(getTotalMonthlyWithUtilities({rentPerPerson:185,utilities:{gas:'unknown'}})));
});
test('AC01: complete estimate and money in integer minor units', () => {
  const r = evaluateMonthlyCost(complete,23000);
  assert.equal(r.monthlyEstimateMinor,21000);
  assert.equal(r.knownSubtotalMinor,21000);
  assert.equal(r.affordability,'WITHIN_BUDGET');
  assert.equal(r.remainingMinor,2000);
  assert.equal(r.complete,true);
});
test('AC02: exact budget is within', () => {
  assert.equal(evaluateMonthlyCost(complete,21000).affordability,'WITHIN_BUDGET');
});
test('AC03: unknown amount never silently becomes zero', () => {
  const r = evaluateMonthlyCost({...complete,gasMinor:null},23000);
  assert.equal(r.knownSubtotalMinor,20500);
  assert.equal(r.monthlyEstimateMinor,null);
  assert.deepEqual(r.unknownComponents,['gasMinor']);
  assert.equal(r.affordability,'UNKNOWN');
  assert.equal(r.remainingMinor,null);
});
test('AC04: absent field is unknown; explicitly included charge is zero', () => {
  const r = evaluateMonthlyCost({rentMinor:18500,waterMinor:0},23000);
  assert.equal(r.monthlyEstimateMinor,null);
  assert.deepEqual(r.knownComponents,[{component:'rentMinor',amountMinor:18500},{component:'waterMinor',amountMinor:0}]);
  assert.ok(r.unknownComponents.includes('internetMinor'));
  assert.ok(!r.unknownComponents.includes('waterMinor'));
});
test('AC05: known subtotal already over budget even if estimate incomplete', () => {
  const r = evaluateMonthlyCost({rentMinor:24000},23000);
  assert.equal(r.monthlyEstimateMinor,null);
  assert.equal(r.affordability,'OVER_BUDGET');
});
test('AC06: incomplete subtotal equal to budget remains unknown', () => {
  assert.equal(evaluateMonthlyCost({rentMinor:23000},23000).affordability,'UNKNOWN');
});
test('AC07: complete estimate over budget', () => {
  assert.equal(evaluateMonthlyCost(complete,20000).affordability,'OVER_BUDGET');
});
test('AC08: one-off deposit does not alter recurring cost', () => {
  assert.equal(evaluateMonthlyCost({...complete,depositMinor:10000},23000).monthlyEstimateMinor,21000);
});
test('AC09: no budget is distinct from explicit zero', () => {
  assert.equal(evaluateMonthlyCost(complete).affordability,'NO_BUDGET');
  assert.equal(evaluateMonthlyCost(complete,0).affordability,'OVER_BUDGET');
});
test('AC10: invalid, negative, fractional and string amounts rejected', () => {
  for(const value of [-100,2.5,'500','unknown',NaN,Infinity,true]) {
    assert.throws(()=>evaluateMonthlyCost({...complete,gasMinor:value},23000), RangeError);
    assert.throws(()=>evaluateMonthlyCost(complete,value), RangeError);
  }
  assert.throws(()=>evaluateMonthlyCost(null),TypeError);
});
test('AC11: overflow rejected instead of returning imprecise money', () => {
  assert.throws(()=>evaluateMonthlyCost({...complete,rentMinor:Number.MAX_SAFE_INTEGER}),RangeError);
});
test('AC12: all unknown does not imply zero-cost housing', () => {
  const r = evaluateMonthlyCost({},23000);
  assert.equal(r.knownSubtotalMinor,0);
  assert.equal(r.monthlyEstimateMinor,null);
  assert.equal(r.affordability,'UNKNOWN');
  assert.equal(r.unknownComponents.length,6);
});
