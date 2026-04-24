# Playwright Learning Framework

Practical Playwright learning framework with level-based examples from fundamentals through advanced topics.

## Run

```bash
npm install
npm test
npm run test:headed
npm run test:ui
npm run report
```

## Learning Path

- `tests/level-1-basic/1-fundamentals.spec.js`
- `tests/level-2-locator-handling/1-locator-fundamentals.spec.js`
- `tests/level-3-assertions-waits/1-assertions-waits.spec.js`
- `tests/level-4-iframe-multitab/1-iframe-multitab.spec.js`
- `tests/level-5-data-handling/1-data-handling.spec.js`
- `tests/level-6-fixtures-hooks/1-fixtures-pom.spec.js`
- `tests/level-7-advanced/1-advanced-topics.spec.js`

## Notes

- `playwright.config.js` includes multiple browser and mobile projects.
- Reports are generated in HTML, JSON, and JUnit formats.
- Empty folders such as `data/`, `fixtures/`, `page-objects/`, and `utils/` are kept for future expansion.
