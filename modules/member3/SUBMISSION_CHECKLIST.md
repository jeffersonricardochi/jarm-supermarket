# Member 3 contribution and submission checklist

Updated 15 December 2026. This is a preparation record, not a claim that submission or team integration is complete.

## Contribution manifest

| Files | Rachel's cart contribution | Boundary |
| --- | --- | --- |
| cart.html, cart.css, cart.js | Cart page, quantities, totals, state rendering, messages and focus handling | Member 3 implementation |
| cart-state.js | Validation, integer-pence totals, persistence/recovery and reusable API | Member 3 implementation |
| cart-link.js, cart-link.css | Eligible-product Add to cart links and scoped link styling | Member 3 implementation |
| ../member2/catalogue.html and catalogue.js | Load cart assets and append product-specific cart links | Small integration additions; Angel's catalogue remains Angel's work |
| ../member2/product.html and product.js | Load cart assets and show a product-specific cart action | Small integration additions; Angel's product-details page remains Angel's work |
| tests/, evidence/, CART_PLAN.md, README.md, DEVELOPMENT_LOG.md, ACCESSIBILITY_EVALUATION.md | Reproducible tests, observed results, decisions and limitations | Cart evidence; shared findings are identified separately |
| Shared assets/data, CSS, layout components and images | Required to run and evaluate the complete journey | Team dependencies; not claimed as Rachel's work |
| ../member4/ | Earlier comparator work remains on the fork | Separate history, not included as cart development or cart test evidence |

The Word report and editable prose are stored outside the repository in the workspace's `outputs/member3-report` folder. The revised working report includes actual implementation, evaluation and HTTP evidence, screenshots and Harvard references. Approximate main-body count including headings: 2,426 words; recount after changes. The report remains a draft for Rachel's review and personalisation.

## Completed evidence

- [x] Working cart, browsing integration and accessibility refinement merged through fork PRs #2–#4.
- [x] Five dependency-free state tests; request-routed browser regression; five cart-state axe scans and one whole-page scan.
- [x] Live storage-loss warning: custom regression failed before the fix and passed after it. No screen-reader result is implied.
- [x] Real local HTTP browsing-to-cart journey, shared file loading, reload protection and cart CSP checks. Evidence: evidence/cart-http-2026-12-15.json.
- [x] Shared contrast, label/name and overflow findings documented, with manual checks distinguished from automated results.
- [x] Revised report references, figures and evidence table; each rendered page visually reviewed.

## Before submission

- [ ] Add student ID; review and personalise the report, confirm role acknowledgement and contribution boundaries.
- [ ] Complete WAVE, assistive-technology, actual browser zoom and visual keyboard checks; record actual results and retests. The brief permits an appropriate evaluation tool such as WAVE or Lighthouse; axe is the automated tool currently used. Do not claim WAVE results from axe output.
- [ ] Resolve/review shared findings with the relevant teammates and repeat whole-page evaluation. Retain explicit limitations for anything unresolved.
- [x] Prepare a cart-only team branch from upstream/main: feature/cart-team carries the five cart milestones with original authorship/dates preserved. Its diff contains no Member 4 changes. Team review/merge is still pending.
- [ ] Confirm team integration and repeat the journey on the final deployment/serving configuration. Local HTTP is not public-deployment evidence.
- [ ] Verify tutor `mspbarry` has access to the team repository. This is an assignment requirement; no invitation has been sent or verified here.
- [ ] Package the personally contributed files and any shared dependencies required to run them. Keep this manifest with the artefact and identify integration edits clearly; exclude credentials, Git internals and installed test dependencies.
- [ ] Recount the final main body in Word, check Harvard references and figure/table references, remove draft notes and submit the individual report plus the required source/evidence files through Canvas before the deadline.

The supplied assignment brief specifies an individual report of at most 2,500 words excluding supporting materials, identifiable personal source contributions, a team repository link and tutor access. Those are coursework requirements, distinct from actions already completed in this workspace.
