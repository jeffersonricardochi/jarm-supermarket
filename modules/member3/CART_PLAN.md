# Rachel — Member 3 shopping cart plan

**Working role:** Member 3, Shopping Cart. Rachel has agreed to switch focus after reviewing existing team work; explicit named team allocation is not documented in GitHub issue #16.
**Current branch:** `feature/cart-team`, based on team `upstream/main` at `34bc628`, with the five cart milestones carried over from Rachel's fork. Initial cart branch: `feature/cart-page`, also based on `34bc628`.
**Working days:** 12–16 December 2026. **Buffer:** 17 December.
**Submission deadline:** before 15:00 GMT / 16:00 Lagos, Friday 18 December 2026.

## Role correction and preserved work

The README assigns Member 1 to Home/Deals, Member 2 to Catalogue and Member 4 to the Comparator. Current contributions map these to Jefferson, Angel and Muhammad respectively. Member 3 contains only empty example files, and no cart-specific issue, open PR or feature branch was found in the repository review on 12 December. This is repository evidence, not proof that no offline work exists.

Rachel previously implemented a comparator while working under the Member 4 assumption. It is preserved on `origin/feature/compare-page` at `ef807db` and on Rachel's fork main after merged PR #1 (`f6338ef`). Do not delete, overwrite, copy attribution from, or merge Muhammad's comparator without coordination. The original cart branch started from upstream main to keep its initial review focused. Later milestones are based on Rachel's merged fork main, which also contains that comparator; check the full diff before a team PR.

## Deliverable and scope

Implement `cart.html`, `cart.js`, `cart.css`, a small reusable cart-state script if needed, tests and evidence under Member 3. Produce an accessible prototype that adds products, changes quantities, removes items and calculates accurate totals. No real payment, delivery or personal-data collection is needed.

### Current integration baseline

- At initial planning, the shared header linked to a missing cart page. The cart page is now implemented.
- The catalogue and product details use `assets/data/products.json`. Only product details loads the cart integration in team PR #51.
- Use existing HTML/CSS/vanilla JavaScript, shared layout, global tokens and external deferred scripts compatible with the CSP.
- Coordinate add-to-cart controls with Angel before editing Member 2 files. Coordinate a cart interface with Muhammad if his comparator needs it. No messages or interface agreements have been completed.
- Keep the cart independently testable while integration is pending: include a clearly labelled product selector and Add to cart control on the cart page, using the actual catalogue.

### Proposed state contract — pending team agreement

Use a versioned key such as `jarmCart:v1` and payload `{"version":1,"items":[{"productId":"P001","quantity":2}]}`. Store IDs and quantities only. Read prices, names and availability from the current catalogue; do not trust saved prices or totals. Share a small add/read/update/remove API rather than duplicating storage logic across modules. Choose final names before teammates integrate.

Validate stored structure, known IDs and positive integer quantities; merge or reject duplicate records consistently. Handle malformed/unavailable localStorage gracefully, with an in-memory fallback and clear persistence feedback. Do not infer or store personal dietary preferences. A clear-cart action must remove only the cart key, never all site storage.

### Functional acceptance criteria

- Empty, loading, failed-data and populated states have useful messages and navigation.
- Add known in-stock products; repeated adds increase quantity. Reject unknown products and quantities above known stock. Define a sensible prototype cap if stock is absent; explain its limit.
- Quantities accept positive whole numbers only. Reject empty, fractional, negative, non-finite and excessive input without silently changing unrelated items.
- Product availability/stock changes on reload are explained; unavailable items cannot produce an apparently valid purchase total.
- Calculate line/subtotals in integer pence and format GBP using Intl.NumberFormat. Label totals clearly; do not invent tax/shipping costs. Do not imply a completed order or payment.
- Remove and clear actions update totals and state. Invalid saved records and unavailable storage cannot crash the page.
- If localStorage is used, selection survives reload; handle changes from another tab without silently presenting stale state.

### Accessibility acceptance criteria

- Semantic headings/landmarks; labelled selectors and product-specific quantity inputs/buttons; native controls and visible keyboard focus.
- Use an appropriate list or semantic table for cart items. Preserve reading and header relationships at small widths.
- Provide concise live feedback for add/update/remove/clear and inline errors linked to inputs. Do not move focus for ordinary successful quantity changes. After removal, focus a logical surviving control; after clearing, focus the add-product control.
- Controls remain operable by keyboard at narrow widths and enlarged text sizes. Test whole-page overflow separately from known shared footer issues.
- Test automated findings and manually inspect keyboard behaviour, screen-reader announcements and real browser zoom. Treat tool results as evidence, not a conformance guarantee.

## Five-day schedule

| Date | Work and outcome | Suggested meaningful commit |
| --- | --- | --- |
| Sat 12 Dec | Correct role/update; create independent cart branch and plan; build semantic cart page and accessible add-product controls; begin evidence log. | `feat: add accessible shopping cart page and product controls` |
| Sun 13 Dec | Implement validated cart state, add/update/remove, stock rules and integer-pence totals; test core calculations and invalid inputs. | `feat: implement cart quantities and accurate totals` |
| Mon 14 Dec | Persistence/fallbacks, clear-cart, focus recovery, status/error feedback; test reload, malformed state and narrow/enlarged-text layouts. | `feat: improve cart persistence and accessible interactions` |
| Tue 15 Dec | Integrate agreed catalogue/product entry points with Angel; comparator only if agreed; test full journey and run WAVE/manual checks. | `feat: integrate shopping cart with product browsing` |
| Wed 16 Dec | Fix/retest findings, complete evidence and contribution summary, prepare report draft and review-ready PR. | `fix: address cart evaluation findings and document results` |

17 December: team review, reference/word-count checks, packaging/submission verification. Keep development commits genuinely dated. Adapt messages to actual completed work; do not claim scheduled tasks are complete.

## Evidence and individual report

Keep `DEVELOPMENT_LOG.md` with actual dates, decisions, commit IDs, tool/browser versions, observed failures/fixes/retests and limitations. Collect screenshots during testing and distinguish cart-owned changes from shared layout issues.

Report target: 2,400–2,500 words with Harvard references, personal contribution, team repository link and evidence. Cover project/users and role; design/development; accessibility evaluation; responsible computing and reflection. Discuss transparent totals, stock/quantity errors, minimal storage, accessibility costs and shared-interface trade-offs. Verify legal/professional/standards sources before making claims. Confirm tutor access before submission.

## Status

- Role review completed; working focus changed to Member 3 by Rachel's instruction.
- Comparator preserved. Working cart milestone implemented on 14 December: add/update/remove, accurate totals, persistence/fallback and responsive keyboard checks. See DEVELOPMENT_LOG.md and README.md.
- On 16 December, Angel requested a product-details-only action in [PR #51](https://github.com/jeffersonricardochi/jarm-supermarket/pull/51#issuecomment-7765996616). The revised journey opens details before adding a product.
- PR #3 merged on Rachel's fork. Accessibility milestone on 15 December: five scoped axe scans, one whole-page scan, keyboard/error assertions and live storage-loss warning fix. See ACCESSIBILITY_EVALUATION.md for evidence and limits.
- PR #4 merged. Added a passing real local HTTP journey and revised the Word report with actual results, screenshots and references; submission checklist identifies remaining work. Corrected the scan count: five cart states plus one whole-page scan, not six cart states.
- Rachel reported team access on 15 December. A dry-run push succeeded using the dedicated SSH key. Prepared feature/cart-team directly from upstream/main with cart commits only; the diff contains Member 3 work and four small Member 2 integration edits, with no Member 4 changes.
- Pending: team acknowledgement of allocation, Angel’s integration review, shared-layout fixes, WAVE/screen-reader/actual zoom checks, final deployment and report review. The team PR still needs review and merge before team integration is complete.
