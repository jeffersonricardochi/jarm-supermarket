# Member 3 development evidence

## 12 December 2026 — role correction and planning

- Repository review identified Jefferson on Home/Deals, Angel on Catalogue/Product Details and Muhammad on Comparator. Member 3 had empty placeholders only; no cart-specific assignment or implementation was found in the checked branches/issues. Named allocation is still to be acknowledged by the team.
- Rachel instructed the change of focus to Member 3 (Shopping Cart).
- Created `feature/cart-page` from upstream main `34bc628`, keeping the comparator separate. Existing comparator commits and merged fork PR #1 remain intact.
- Reviewed catalogue/product details and shared header: cart navigation exists, but add-to-cart integration and a shared cart contract do not yet exist.
- Created CART_PLAN.md and a corrected Sprint 4 draft. Cart implementation and accessibility tests have not started. No functional testing claimed for this planning-only change.

## 14 December 2026 — working cart milestone

- Implemented cart.html, cart.css, cart.js and reusable cart-state.js with actual catalogue loading, product selection, add/repeated-add, explicit quantity updates, remove/clear and GBP totals calculated in integer pence.
- Added positive-integer/stock validation (maximum 99), current-price calculation, invalid saved-record recovery, versioned ID/quantity persistence and storage-denied fallback. Clear-cart removes only its own key. Cross-tab storage events refresh the visible cart; this is not transactional concurrency control.
- Added native controls and product-specific labels, linked inline errors, concise status feedback and focus recovery after update/removal/clear. Main-content layouts checked at 320/768/1280px with root text size 100%/200%.
- Verification: `node --test modules/member3/tests/cart-state.test.cjs` passed 5 tests. Playwright regression suite passed in headless Chrome 159.0.8154.59: real-catalogue add/update/totals, invalid quantity preserving state, reload, keyboard remove/clear/focus, cross-tab change, narrow/enlarged text, corrupt/blocked storage and failed HTTP load. No uncaught browser errors. Syntax and whitespace checks passed.
- Screenshot `evidence/cart-milestone-mobile.png` captured and visually inspected. It shows only Member 3 main content, not the shared layout. Automated browser files are served through request routing; no deployed-server integration test is implied.
- No changes to catalogue, comparator or shared files. Integration contract documented in README.md for teammate agreement. WAVE, screen-reader review, real zoom and full-page shared-layout evaluation remain pending.
- Upstream access dry-run still returned permission denied to reychelle-li despite the reported permission grant. Work can continue and be reviewed on Rachel's fork; invitation/permission acceptance may still need checking.
- This milestone was performed and committed on the actual date, 14 December; no work is backdated to the planned earlier days.

## 15 December 2026 — browsing-to-cart integration

- Fetched both remotes. Rachel’s merged PR #2 is `cbf6682`; upstream main remains `34bc628` with no new changes to integrate. Created feature/cart-integration from origin/main. Original unbounded fetch stalled; bounded SSH retry succeeded. The first fetch later reported a remote-ref lock mismatch because the successful retry had already advanced origin/main; verified refs are correct.
- Added shared cart-link.js/cart-link.css and minimal catalogue/product-details changes. Each eligible product has a product-specific Add to cart link outside existing detail links. Unavailable products have explanatory text. Pages explain that one pack is added before the cart opens.
- Cart consumes one validated add parameter and removes it from URL history before updating state. Refresh therefore does not duplicate an add. Unknown, empty, repeated or unavailable requests preserve valid contents and display feedback. Browsing integration also works in the cart’s memory fallback without storage access.
- This is a reviewable integration on Rachel’s fork; Angel’s approval has not been recorded. No shared header/footer or Muhammad comparator files were edited.
- Verification on 15 December: 5 state tests and the expanded browser suite passed in Chrome 159.0.8154.59. New checks exercise actual catalogue/product navigation, keyboard activation, no nested product links, duplicate-on-refresh protection, invalid request handling, P017 unavailable state and blocked-storage handoff. Existing core cart and responsive tests also passed. JS syntax/whitespace checks passed.
- Screenshot evidence captures the populated cart after catalogue/product navigation. WAVE, screen-reader announcements, actual zoom and deployed-server tests remain pending.

## 15 December 2026 — accessibility evaluation and refinement

- Verified merged fork PR #3 at `0b1d929`; fetched remotes and found upstream main still at `34bc628`. Created feature/cart-accessibility from the merged fork main. Team push permission remains pending; no upstream push was attempted.
- Added a repeatable Playwright/axe-core accessibility suite. axe-core 4.14.1 runs against five cart main-content states and a populated whole page in Chrome 159.0.8154.59. Raw findings and main-content screenshot are saved in evidence; ACCESSIBILITY_EVALUATION.md interprets results and lists pending manual checks.
- Five scoped scans reported zero violation/incomplete rules. The whole-page scan found two violation rules affecting 14 elements: footer contrast (13) and header brand label/name mismatch (1). Three categories need manual review. Whole-page widths exceeded 320px and 768px viewports, while cart main content fit at all six tested width/text-size combinations. Shared defects remain open and are not presented as cart or whole-page conformance.
- Regression reproduced a storage failure after initial load: valid selections remained and a visible warning appeared, but the live status reported only success. The new assertion failed before the fix. Updated cart.js to append a persistence-loss warning to the existing live status on transition to memory-only use; the regression then passed with quantity 2 and subtotal £3.78 retained. Actual screen-reader announcements remain untested.
- Verification: five state tests, existing browsing/cart browser regression and new accessibility suite passed. JS syntax/whitespace checks passed. Screenshot cart-storage-warning.png was visually inspected. Tests use local request routing, not deployment; root font enlargement is not real browser zoom. WAVE and assistive-technology/manual checks are pending.
- Fork main also contains the previous comparator milestone. A future PR to the team must review that broader diff or use a cart-only integration branch, preserving Muhammad's comparator ownership.

## 15 December 2026 — HTTP verification and report update

- Verified Rachel's merged PR #4 at `6b6bbf3` and created feature/cart-report-evidence from origin/main. No team push attempted while permission remains pending.
- Added tests/cart.http.cjs using an ephemeral local server and actual HTTP file requests. Chrome 159.0.8154.59 passed keyboard catalogue-to-cart, product-details-to-cart, shared layout loading, £3.14 subtotal and reload without duplicate additions. No observed failed file responses, page errors or cart CSP violations. JSON and main-content screenshot saved in evidence. This is local HTTP evidence, not a public-deployment test.
- Corrected an interpretation error in the previous notes: the raw JSON contains five scoped cart-state scans and one whole-page scan (six scans total). The original raw evidence is unchanged; zero detected violations applies to each of the five scoped states.
- Re-read the coursework requirements and revised the working Word report outside the repository: approximately 2,426 main-body words including headings, actual implementation/results, Harvard references, two screenshots and an evidence table. References verified against primary W3C, BCS and legislation sources. Added SUBMISSION_CHECKLIST.md with contribution boundaries and remaining evaluation/integration steps.
- Report remains a draft: student ID, personal review, manual tests and final team/deployment outcomes remain pending. No participant research, screen-reader results or whole-page conformance is claimed.

## 15 December 2026 — team integration branch

- Rachel reported that team access was granted. Fetched upstream: main remains `34bc628`; a new unrelated feat--improve-css branch is available but is not merged into main. Refreshed the fork as well.
- Created feature/cart-team from upstream/main and cherry-picked only the five cart milestones. Original author and author dates are preserved; hashes change because their parent history excludes the comparator. Mapping: edaf234 → e8750be, 77795d6 → 48d3098, 4df85f9 → 0d44720, 207bdee → c01c3b7, ea4becd → 3e86939. Original fork commits remain available.
- Confirmed cart and Member 2 integration files match the tested fork milestone before metadata updates. The diff from team main has no Member 4 or shared-layout edits. The working report remains outside the repository.
- Dry-run push to upstream succeeded with the repository's dedicated reychelle-li SSH key. GitHub connector authentication is still Cofucan, so use the verified Rachel browser session for PR creation.
- Rechecked state tests (5 passing), cart/browsing browser regression, scoped accessibility checks and real local HTTP journey on this branch. Shared findings and pending manual/deployment checks remain documented; preparing a team branch does not imply teammate approval or a completed merge.

## 16 December 2026 — PR #51 review

Following [Angel’s review](https://github.com/jeffersonricardochi/jarm-supermarket/pull/51#issuecomment-7765996616), restored both catalogue files to team main. A shopper now opens product details before adding an item. This adds one step but preserves the tested card layout. The single action follows availability and aligns right at 320 and 1280 CSS pixels.

Five state tests, browser regression, local HTTP and scoped axe checks passed. The [new HTTP result](evidence/cart-http-2026-12-16.json) supersedes the earlier direct catalogue journey. Shared page findings remain open.
