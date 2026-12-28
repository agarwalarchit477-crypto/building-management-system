# Architecture

OpenBuilding is a static browser application with no backend.

- `index.html` provides semantic interface structure.
- `src/styles.css` contains responsive presentation styles.
- `src/domain.js` contains pure data normalization, filtering, summary, and CSV functions.
- `src/app.js` connects the interface to the domain functions and browser local storage.
- `tests/domain.test.js` tests the pure domain functions using Node's built-in test runner.

The browser stores records under `openbuilding.assets.v1`. The application deliberately avoids third-party runtime libraries and network calls. This design is simple to host as a static site, but it does not provide account-based access control, synchronization, or backup.
