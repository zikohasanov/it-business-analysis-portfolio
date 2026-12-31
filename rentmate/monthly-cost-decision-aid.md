# RentMate — monthly cost decision aid (v0.2 design increment)

**31 December 2026 · AI-assisted self-initiated BA case study · synthetic data only**

## Problem and evidence

Students need to decide whether shared accommodation fits a monthly budget. A displayed low rent can mislead if utilities are unknown. The existing `getTotalMonthlyWithUtilities` helper in [matching.js](prototype/src/matching.js) substitutes zero for missing utility amounts, and does not reject negative or malformed charges. Two characterization tests C01/C02 reproduce these behaviors against the existing helper. These tests **pass because they demonstrate current behavior**, not because the old behavior is suitable.

Example: 185 AZN rent, 20 AZN known recurring expenses, gas unknown, 230 AZN budget. The known subtotal is 205 AZN; the all-in estimate and affordability are still unknown. Showing "205 AZN total" or "within budget" would create unjustified confidence.

## Scope and stakeholders

Student (accurate shortlist); listing owner (clear cost breakdown); product owner (explainable decision support); developer/QA (strict data contract and acceptance cases). **In scope:** recurring per-person cost, missing data, affordability decision, input validation. **Out of scope:** real rental prices, actual utility bills, payment, tenancy contract, roommate compatibility score redesign, backend and UI integration. Proposed costs are estimates, not guarantees.

## Requirements and traceability

| ID | Proposed requirement | Priority | Acceptance tests |
|---|---|---|---|
| COST-01 | Compute all-in monthly estimate only when every recurring component is explicitly known. | Must | AC01, AC03, AC04, AC12 |
| COST-02 | Preserve missing values as unknown; distinguish explicit zero from unknown. | Must | AC03, AC04, AC12 |
| COST-03 | Provide four deterministic affordability statuses; never mark incomplete costs within budget. | Must | AC02, AC03, AC05, AC06, AC07, AC09 |
| COST-04 | Exclude one-off deposit from recurring estimates; show it separately in future UI. | Must | AC08 |
| COST-05 | Represent money in integer AZN qəpik; reject malformed, fractional, negative and overflowing values. | Must | AC01, AC10, AC11 |
| COST-06 | Explain the known subtotal, unknown list and remaining budget; remaining is shown only when complete and budget provided. | Must | AC01, AC03, AC04, AC09 |
| COST-07 | UI and backend must display original cost source, estimate date, per-person unit/contract terms and avoid implying verification. | Must before release | integration/UI scenarios below, not run |

COST-01–06 expand the earlier [RM-01 and VAL-01](market-validation.md) with explicit acceptance conditions. COST-07 is not implemented by the helper.

## Data contract (proposed / not an HTTP endpoint)

`evaluateMonthlyCost(costs, budgetMinor)` expects **non-negative safe integers, AZN qəpik per person per month**, or null/absent for unknown amounts. Required cost categories: rent, electricity, gas, water, internet, other recurring costs. Zero explicitly means included/no separate charge; absent does not. Input conversion and household-to-person splitting must be confirmed by the future API/UI adapter, never guessed; the helper does not parse AZN strings, currencies or whole-house prices.

Output includes known components, unknown components, subtotal, complete estimate (nullable), affordability, and remaining budget (nullable). A deposit is separate, not part of recurring cost. The input owner must supply truthful per-person estimates; no external provider or cost validation is implemented.

| Budget | Known subtotal | Missing costs | Result |
|---|---|---|---|
| Not provided | Any valid | Any | NO_BUDGET |
| Provided | Greater than budget | Any | OVER_BUDGET |
| Provided | At or below budget | At least one | UNKNOWN |
| Provided | At or below budget | None | WITHIN_BUDGET |
| Invalid money | — | — | Reject input |

```mermaid
flowchart TD
  A[Enter per-person recurring estimates] --> B{Valid minor units?}
  B -- No --> X[Validation error]
  B -- Yes --> C[Sum known amounts and list unknowns]
  C --> D{Budget given?}
  D -- No --> E[NO_BUDGET]
  D -- Yes --> F{Known subtotal > budget?}
  F -- Yes --> G[OVER_BUDGET]
  F -- No --> H{All components known?}
  H -- No --> I[UNKNOWN]
  H -- Yes --> J[WITHIN_BUDGET]
```

## User story and examples

As a student with a maximum monthly housing budget, I want an explained recurring-cost estimate so I can shortlist accommodation without assuming unknown bills are free.

| Synthetic listing | Rent | Known extras | Unconfirmed | Budget | Result |
|---|---:|---:|---|---:|---|
| A | 185 AZN | 25 AZN | None | 230 AZN | 210 AZN, 20 AZN remaining |
| B | 185 AZN | 20 AZN | Gas | 230 AZN | At least 205 AZN; affordability UNKNOWN |
| C | 240 AZN | Unknown | Utilities | 230 AZN | At least 240 AZN; OVER_BUDGET |

Do not rank B as cheaper than A based solely on its subtotal. User-facing proposed labels: “Məlum xərclər: 205 ₼”, “Qaz xərci məlum deyil”, “Büdcəyə uyğunluğu müəyyən edilməyib”.

## Verification

- Original frontend helper tests: **7/7 re-run passed**.
- Two new characterization checks reproduce the old helper's missing/invalid cost behavior.
- Twelve executable cases AC01–AC12 passed against the **separate proposed** decision aid. Run `npm test` under `rentmate/prototype`; no dependency installation is required for these Node tests. Node v24.24.0 was used.
- Total **21/21 local helper tests** (7 original + 2 characterization + 12 proposed acceptance). These are not integration or production UAT.
- Source: [monthly-cost.js](prototype/src/monthly-cost.js), [monthly-cost.test.js](prototype/tests/monthly-cost.test.js), [run evidence](prototype/MONTHLY_COST_TEST_RESULTS.txt).
- Original interface and existing matching helper remain unchanged. The new helper is not wired into the UI. None of the following proposed integration scenarios has been run:

| ID | Future acceptance scenario | Expected behavior |
|---|---|---|
| INT-01 | Owner marks water included but gas estimate absent | Display explicit zero water and unknown gas; no complete total |
| INT-02 | Listing entered as whole-house cost | Require occupancy/split rule and unit validation before calculating per-person values |
| INT-03 | Student filters up to 230 AZN | Clearly separate complete-within from unknown; never label unknown as within |
| INT-04 | Backend updates a recurring bill estimate | Refresh affected shortlist and show estimate timestamp/source |
| INT-05 | Owner edits deposit | Recurring estimate does not change; separate up-front cost updates |
| INT-06 | Tampered API submits invalid cost | Server rejects, logs non-sensitive error, no invalid listing data persists |

## Release decision

**Ready for discussion / helper-level validation; NOT ready to ship.** Next: agree cost categories and split/inclusion semantics with stakeholders; integrate the helper with the listing form/card/filter and server-side validation; test both desktop/mobile UI, validate with consenting students. Proposed success measures: correct cost interpretation, fewer erroneous budget selections, time to shortlist; baseline and target are not yet measured.
