# RentMate — Student Housing & Roommate Discovery

**Personal product concept · AI-assisted React/TypeScript frontend prototype · Backend pending**

## Product problem

Students looking for shared accommodation need to coordinate rent, location, amenities and lifestyle preferences. Generic property listings may not make it easy to discover compatible potential roommates. RentMate explores a localized Azerbaijani-language experience for both searches.

This is a self-initiated product exercise, not a claim of verified market demand or a launched business.

## Prototype evidence

The supplied React/TypeScript prototype includes these identifiable interface and state-management components:

| Area | Prototype capability |
|---|---|
| Property discovery | Listing cards, details, filters for city, district, university, price, rooms, property type and amenities |
| Roommate discovery | Student profiles, university/budget/lifestyle filters and compatibility sorting |
| Listing publication | Multi-step listing creation and listing status model |
| Saved items and communication | Local-state favorites and conversation UI |
| Administration concepts | Report, notification and audit history state |

The prototype uses browser `localStorage` and fictional seed data. It does **not** establish secure authentication, shared multi-user persistence, real-time messaging, production moderation or server-side authorization. Original sample contact records are excluded; the published source uses sanitized fictional demonstration data and local placeholders.

## MVP user journey

```mermaid
flowchart TD
  A[Choose housing search or roommate search] --> B[Set preferences]
  B --> C[View filtered results]
  C --> D{Relevant result?}
  D -- No --> B
  D -- Yes --> E[Open details]
  E --> F[Save or request contact]
  F --> G[Arrange follow-up outside RentMate MVP]
```

## Proposed product requirements

| ID | User need / system requirement | Acceptance condition |
|---|---|---|
| RM-01 | Find housing within a maximum monthly rent per person | With a budget filter applied, over-budget results are excluded. |
| RM-02 | Narrow housing by relevant location and amenities | Results satisfy the chosen location and every selected amenity. |
| RM-03 | Discover other students by compatible preferences | The current student is excluded; filters apply and the scoring rationale is explainable. |
| RM-04 | Create a listing with essential information | Missing required fields prevent submission; valid submissions enter review. |
| RM-05 | Save relevant listings and profiles | Saving and removing favorites persists for the authenticated account. |
| RM-06 | Enforce listing ownership and moderation | Only authorized owners or moderators can change listing status. |
| RM-07 | Request contact safely | Contact initiation respects user blocks, consent and anti-abuse controls. |
| RM-08 | Report suspicious listings | A report records a reason and enters a moderator review queue. |

These are proposed requirements; only the visible prototype behaviors are evidenced, and the acceptance conditions have not been executed against a backend.

## Backend roadmap

1. Define user, profile, listing, availability, favorite, conversation and report entities.
2. Deliver server-validated registration and access control; store only needed profile data.
3. Add listing/search endpoints and status transitions, server-side validation and moderation.
4. Implement safe contact requests, rate limits, blocking and report workflows.
5. Pilot with consenting students and measure search-to-contact rate, time to find relevant results, listing quality and report handling. Do not treat matching scores as verified compatibility.

Payments, deposits and tenancy agreements are deliberately out of initial scope.

## Product decisions

Search transparency and trust are more important than claims of an AI matching algorithm. Compatibility ranking should be understandable and adjustable; sensitive personal attributes should not be required. Verify listings and protect personal information before allowing public contact.

## Status

Frontend prototype created with AI assistance. Backend, security, moderation controls, interviews, cross-device testing and launch validation remain future work. No transactions, active user metrics or verified business impact are claimed.

## Frontend source code

[Open the sanitized React/TypeScript prototype and setup instructions](prototype/README.md). Seven dependency-free helper tests and the Vite production build passed; a browser smoke test could not be completed in the available environment. No backend or secure authentication is implemented. This is a demo, not a live accommodation marketplace.

## Market validation

[Competitor review and proposed student discovery experiment](market-validation.md) compares existing local alternatives and defines a measurable decision-aid hypothesis. Public desk research only; interviews and demand validation remain pending.

## Monthly cost decision aid (design increment)

[Requirements, decision table, traceability and verification](monthly-cost-decision-aid.md): distinguish known subtotal from complete estimate, unknown costs from explicitly included charges, and affordability from missing data. The standalone proposed helper has 12 passing acceptance checks plus 2 characterization tests for the old helper; 7 original helper tests also passed when rerun (21 total). The existing frontend is not integrated with the new helper, and no new UI or backend verification is claimed.
