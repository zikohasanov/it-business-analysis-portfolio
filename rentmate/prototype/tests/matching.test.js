import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatAZN, formatDateAZ, calculateCompatibility, getTotalMonthlyWithUtilities } from '../src/matching.js';

const a = {id:'a', budget:260, university:'U', district:'Yasamal', lifestyle:['Siqaret çəkmirəm','Sakit mühitə üstünlük verirəm'], moveInDate:'2026-09-01', housingType:'shared_apartment'};
const b = {...a,id:'b'};

test('same-person and unknown matches are rejected', () => {
  assert.equal(calculateCompatibility(a, a), null);
  assert.equal(calculateCompatibility(a, null), null);
  assert.equal(calculateCompatibility({id:'c'}, {id:'d'}), null);
});
test('identical preferences between different profiles give full score', () => {
  assert.equal(calculateCompatibility(a,b).score,100);
});
test('budget distance lowers score', () => {
  assert.ok(calculateCompatibility(a,{...b,budget:600}).score < 100);
});
test('smoking conflict lowers the shared lifestyle score', () => {
  const conflicting = {...b,lifestyle:['Siqaret çəkirəm','Sakit mühitə üstünlük verirəm']};
  assert.ok(calculateCompatibility(a,conflicting).score < calculateCompatibility(a,b).score);
});
test('move-in date mismatch lowers score', () => {
  assert.ok(calculateCompatibility(a,{...b,moveInDate:'2027-01-01'}).score < 100);
});
test('monthly total includes utility charges but excludes one-off deposit', () => {
  assert.equal(getTotalMonthlyWithUtilities({rentPerPerson:250, deposit:125, utilities:{electricity:15,gas:12,water:6,internet:12}}),295);
  assert.equal(getTotalMonthlyWithUtilities(null),0);
});
test('formatters handle empty input', () => {
  assert.equal(formatAZN(undefined),'0 ₼');
  assert.equal(formatDateAZ(''),'Qeyd edilməyib');
});
