# src

- Type roles: `.label` is metadata only (year, forces, tempo marks, field labels, nav and footer labels); a text link that acts uses `link-action`; every button uses `btn-primary`. One style per role keeps actions from reading like captions.
- Every tap target is at least 44px tall through padding or min-height, not a larger visual size; header, footer and language links stay small labels inside that hit area.
- 404 and error pages live in `__root.tsx` (`StavePage`) and take their language from the URL (`/en` is English, anything else Polish).
- Polish count words come from `src/lib/plural.ts`, never from string concatenation.
