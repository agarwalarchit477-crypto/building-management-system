# OpenBuilding Management

A small, local-first, open-source equipment register for building and facilities teams. The starter application helps record equipment by system, location, and condition, search the register, and export a CSV backup.

> **Scope and safety:** This is an inventory and record-keeping tool. It does not perform engineering design, equipment sizing, code compliance checks, inspection certification, or life-safety calculations. Do not use it as a substitute for qualified engineering review or applicable local regulations.

## Features

- Register equipment under Fire safety, Electrical, HVAC, Plumbing, Security, or General.
- Record floor/location, condition, and notes.
- Search and filter the equipment register.
- View summary counts for assets, fire-safety assets, attention items, and locations.
- Store records in the browser's local storage.
- Export a CSV backup.
- Run the domain-logic tests with Node's built-in test runner; no third-party runtime dependencies.

## Run locally

The interface uses JavaScript modules, so serve the folder over HTTP rather than opening `index.html` directly.

```bash
npm start
```

Then visit <http://localhost:8000>.

Alternatively, with Python installed:

```bash
python3 -m http.server 8000
```

## Run tests

Requires Node.js 18 or later.

```bash
npm test
```

## Data and privacy

The app saves data only in the current browser profile using `localStorage`. There is no server, account system, analytics, or cloud backup. Anyone using the same browser profile can access the stored records. Export CSV backups regularly. Clearing browser storage will remove the saved data.

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md), open an issue to discuss larger changes, and include tests for changes to domain logic.

## Project status

This is an early-stage starter project. Features should be considered experimental until reviewed and tested in the intended operating environment.

## License

MIT. See [LICENSE](LICENSE).
