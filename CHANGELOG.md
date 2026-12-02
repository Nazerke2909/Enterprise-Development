# Changelog

## Unreleased

### Added

- Documented local Docker image build/run and health-check verification.
- Added integration coverage for approval notifications, including request
  payload, single-POST behavior, downstream 503/422 responses, and persisted
  assignment status.

### Changed

- Assignment status notifications are sent after the transaction commits.
- Removed Watchtower; image updates are performed manually.
