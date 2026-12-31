# RentMate — runnable frontend portfolio prototype

A sanitized adaptation of the original 6,304-line React/TypeScript prototype supplied by the portfolio owner. The original student-housing concept, property filters, roommate discovery, compatibility calculation, listing creation, favorites, local conversation UI, and moderation screens are retained. It is **not** a deployed or production-ready service.

## Run locally

Requires Node.js 18+ and npm. From this directory:

```bash
npm ci
npm run dev
```

Open the local address printed by Vite (normally http://localhost:5173). To create a production bundle use `npm run build`; to preview it, use `npm run preview`.

```bash
npm test
```

Seven dependency-free Node test cases cover compatibility scoring, insufficient information, smoke and budget conflicts, move-in date mismatch, utility totals, and formatting. All seven were run against the helper code and passed. The complete sanitized TSX was syntax-parsed in six top-level chunks. The official npm dependency installation succeeded; the generated lockfile is included. `npm test` passed **7/7** and `npm run build` completed successfully using Node.js 24.24.0 and Vite 6.3.6 (1,575 modules transformed). Browser smoke testing was attempted, but the local Chromium binary is unavailable and the managed browser cannot reach the loopback preview. Browser interactions are therefore not yet verified.

## Demo usage

The initial account is a fictional student. Browse listings or the roommate discovery page; use filters, review a profile, save a favorite, and inspect the local message interface. Log out then select **Demo moderator** to inspect moderation. Use the banner's **Demonu sıfırla** button to reset this prototype's browser data.

## Security and status

- All sample names and contact details were replaced with clearly fictional labels and non-deliverable `example.invalid` addresses; seed phone numbers were removed.
- Third-party stock photographs were replaced by original local vector placeholders.
- Real registration and password reset are disabled; role selection is **only a mock UI**, not authentication or authorization. No passwords or real personal information should be entered.
- Data lives in the current browser's namespaced `localStorage`. No backend, cross-user sync, real-time delivery, email, payment or server-side access controls exist.
- Compatibility scores express a heuristic, not validated suitability or a guarantee. Sample rentals and demo metrics are not actual market listings or validated results.
- Future work: secure backend and authentication, moderation rules, server-side validation, tested listing APIs, privacy review, and user research.

See [product case study](../README.md) for proposed requirements and acceptance conditions.

## Proposed cost decision aid

The separate [monthly-cost helper](src/monthly-cost.js) does not modify the current UI or the old matching helper. Run `npm test` for 21 local checks (7 original, 2 old-behavior characterization, 12 proposed cost acceptance). The [BA design and integration limits](../monthly-cost-decision-aid.md) and [test evidence](MONTHLY_COST_TEST_RESULTS.txt) explain the scope. Previous Vite build evidence applies to the original frontend; it is not a new integrated test.
