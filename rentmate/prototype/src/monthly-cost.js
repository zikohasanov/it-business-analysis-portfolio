// Proposed, dependency-free decision aid. Amounts are AZN qəpik PER PERSON per month.
// null/undefined means unknown; an explicit 0 means no separate charge.
export const COMPONENTS = Object.freeze(['rentMinor', 'electricityMinor', 'gasMinor', 'waterMinor', 'internetMinor', 'otherRecurringMinor']);

function validAmount(value, field) {
  if (value == null) return null;
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(field + ' must be a non-negative safe integer in qəpik or null');
  }
  return value;
}

export function evaluateMonthlyCost(costs, budgetMinor = null) {
  if (!costs || typeof costs !== 'object' || Array.isArray(costs)) {
    throw new TypeError('costs must be an object');
  }
  const budget = validAmount(budgetMinor, 'budgetMinor');
  const unknownComponents = [];
  const knownComponents = [];
  let knownSubtotalMinor = 0;
  for (const key of COMPONENTS) {
    const value = validAmount(costs[key], key);
    if (value === null) {
      unknownComponents.push(key);
    } else {
      knownComponents.push({component: key, amountMinor: value});
      knownSubtotalMinor += value;
      if (!Number.isSafeInteger(knownSubtotalMinor)) {
        throw new RangeError('subtotal exceeds safe integer range');
      }
    }
  }
  const complete = unknownComponents.length === 0;
  // One-off deposit is intentionally separate, never added to a monthly estimate.
  let affordability = 'NO_BUDGET';
  if (budget !== null) {
    if (knownSubtotalMinor > budget) affordability = 'OVER_BUDGET';
    else if (!complete) affordability = 'UNKNOWN';
    else affordability = 'WITHIN_BUDGET';
  }
  return {
    knownSubtotalMinor,
    monthlyEstimateMinor: complete ? knownSubtotalMinor : null,
    unknownComponents,
    knownComponents,
    complete,
    budgetMinor: budget,
    affordability,
    // Remaining budget is meaningful only for all known costs.
    remainingMinor: complete && budget !== null ? budget - knownSubtotalMinor : null
  };
}
