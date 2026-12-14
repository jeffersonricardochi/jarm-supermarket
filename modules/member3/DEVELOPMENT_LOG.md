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
