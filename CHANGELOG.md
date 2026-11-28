# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.4.0] - 2026-11-29

### Added

- `severity` field in the JSON records of `createLogger`, with the names that Cloud Logging reads (`DEBUG`, `INFO`, `WARNING`, `ERROR`, `CRITICAL`). The numeric `level` is kept. Not written with the pretty transport.

## [0.3.0] - 2026-01-05

### Fixed

- Fix mixin returning direct baseBindings reference causing mutation by Pino's Object.assign, leading to log pollution across requests

## [0.2.0] - 2026-01-04

### Fixed

- ESM compatibility: disabled tsup code splitting to generate a single bundled output, fixing `ERR_UNSUPPORTED_DIR_IMPORT` errors in pure ESM Node.js environments

## [0.1.1] - 2025-12-30

### Added

- Application-level observability helpers for tracing and logging
- Explicit OpenTelemetry initialization with OTLP and console exporters
- Pino logger factory with trace correlation support
- Optional pretty logging in development/test via `pino-pretty` (opt-in with `LOG_PRETTY=true`, fallback to `NODE_ENV=development|test`)
- Shared conventions for attribute names and span naming
- Unit, integration, and e2e tests using node:test
- Gherkin feature documentation for logging and tracing

[0.3.0]: https://github.com/emmett-community/emmett-observability/releases/tag/0.3.0
[0.2.0]: https://github.com/emmett-community/emmett-observability/releases/tag/0.2.0
[0.1.1]: https://github.com/emmett-community/emmett-observability/releases/tag/0.1.1
