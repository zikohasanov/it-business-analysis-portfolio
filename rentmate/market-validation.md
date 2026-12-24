# RentMate — competitor review and product validation plan

**24 December 2026 · desk research and proposed discovery · AI-assisted practice portfolio**

## Market evidence

The target market is **not empty**. This review describes publicly visible information, not transaction volume, business performance, a validated competitive gap or a feature-by-feature audit.

| Alternative | Observed public evidence | Implication |
|---|---|---|
| [Roommate.az](https://roommate.az/about) · [listings](https://www.roommate.az/) | The service says it started in 2021, serves students and others looking for housing or roommates, and permits free posting. Its homepage shows listings with price, location and other attributes, including recently posted listings. | A general housing-and-roommate portal is not sufficient differentiation. Compare the decision journey, not just feature count. |
| [Lalafo, Baku roommate search](https://lalafo.az/baku/nedvizhimost/q-otaq-yolda%C5%9F%C4%B1-axtar%C4%B1ram) | A broader classifieds marketplace already carries roommate and room listings, with price and location search. | Existing discovery channels are a practical baseline. A purpose-built product must reduce a specific friction worth switching for. |
| [AzMİU student dormitory](https://azmiu.edu.az/index.php/az/pages/100) | The university describes a dormitory with 252 places and a student-committee application process for eligible students registered outside the city. | Dormitory placement is another alternative. Capacity alone proves neither a shortage nor unmet demand. Students who opted for shared private housing may be a relevant research group. |

Sources accessed 24 December 2026. We have not verified listings, occupancy, competitor conversion, or features behind sign-in.

## Prioritized product hypothesis

**H1:** Students who compare offers primarily through price, location and chat may make faster, better-informed shortlists if each option clearly explains **total monthly cost per person, campus travel time, and household preference compatibility**. This is a hypothesis, not a claim that competitors lack these features.

Before adding a backend, test whether the decision aid actually changes behavior.

### Example decision aid — fictional comparison data

Assume a student has a maximum all-in housing budget of 230 AZN per month and a 30-minute campus commute preference. Travel times and costs below are invented for testing, not rental offers.

| Option | Rent/person | Estimated utilities/person | Estimated total/person | Campus commute | Household preferences |
|---|---:|---:|---:|---:|---|
| A | 185 AZN | 25 AZN | 210 AZN | 22 min | Quiet evenings; no smoking |
| B | 165 AZN | 50 AZN | 215 AZN | 38 min | Social household; preferences unconfirmed |

A is consistent with both criteria; B appears cheaper by rent alone but is more expensive in total and exceeds the commute preference. Neither is necessarily safe or available. Unknown costs and unverified preferences must be displayed as unknown, not zero or guaranteed compatibility.

## Discovery and experiment

Recruit five consenting adult students who have looked for off-campus housing recently; no contact campaign has been run. Use anonymized participant IDs. No names, exact addresses, phone numbers, or sensitive personal data are needed.

1. Ask where they last searched, what made them reject options, which details they had to clarify, and how they decided they could contact a listing owner.
2. Give each participant two comparable fictional housing tasks: one with conventional rent/location cards and one with the enhanced decision aid. Counterbalance the order and use distinct, equivalent fixtures to reduce learning effects.
3. Record elapsed time from first card to viable shortlist, number of missing-information questions, whether the participant stayed within all-in budget and commute preference, and self-rated confidence on a 1–5 scale.
4. Discuss confusing estimates and whether they would actually use the feature. Store anonymized observations, not participant identities.

### Decision rules (proposed before testing)

- **Prototype further** if at least 4/5 can explain total cost correctly and the median shortlist time improves by at least 20% without increasing incorrect selections.
- **Revise** if the aid is understood but not faster, or if estimates cause mistaken confidence. Improve cost breakdown, units, and unknown-value handling.
- **Deprioritize** if most participants do not care about this decision or the conventional cards work just as well. Investigate a better-supported pain point.
- A five-person exploratory test cannot establish market size, statistical significance or willingness to pay. A larger pilot follows only if findings warrant it.

## Proposed acceptance criteria for the next increment

| ID | Testable acceptance condition |
|---|---|
| VAL-01 | All-in monthly estimate equals rent per person plus explicitly estimated recurring extras; missing components are marked unknown. |
| VAL-02 | Travel estimate declares destination, method and source; if unavailable, display unknown and do not fabricate a duration. |
| VAL-03 | Preference comparison explains matching and mismatching opt-in factors rather than promising personal compatibility. |
| VAL-04 | A shortlist can be made, changed, and reset using fictional fixtures; no real contact information is needed. |

**Current status:** desk research verified, example and test plan drafted. No interviews, usability results, live listing verification or demand validation completed. The existing frontend code and test evidence are linked in the [case study](README.md) and [prototype](prototype/README.md).
