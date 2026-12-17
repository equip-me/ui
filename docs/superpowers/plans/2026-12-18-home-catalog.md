# Home and catalog implementation

1. Capture baseline on main v0.18.0 plus README. On macOS, Vitest reports 126 passed and two failures in registerSchema (missing accept_agreement in the valid fixture).
2. Scope type, spacing, color, navigation and footer styles to the two pages. Preserve both locales and color schemes.
3. Replace ScrollHero, link the search and category shortcuts to listing URL parameters and render independent API sections. Share the new responsive result cards between home and catalog.
4. Refine catalog controls, loading, failure, reset and empty states. Verify simultaneous filter changes, sort and pagination.
5. Run focused tests, the baseline suite, lint, TypeScript and production build. Exercise real public data in Playwright, including narrow screens, keyboard, light/dark themes and both languages. Save local previews for review.
