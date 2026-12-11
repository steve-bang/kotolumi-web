# Fixtures

`content/` is a frozen copy of the first three lessons and the real-life groups, as they were
when the end-to-end tests were written. `npm run test:e2e` builds the app with
`CONTENT_DIR=tests/fixtures/content`, so adding lessons to the real curriculum never changes
what the tests walk through. The real curriculum is checked by `content/curriculum.test.ts`.
