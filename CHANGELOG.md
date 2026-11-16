# Changelog

## [3.0.0] - Unreleased

### Changes
- The SDK is published as `maestra-sdk` and every name follows: native module `MaestraSdk`, event emitter `MaestraJsDelivery`, `MaestraEmbeddedBlock`, pod `MaestraSdk`, Android package `io.maestra.rn_sdk`.
- Built on the Maestra native SDKs 3.0.0: pods `Maestra` and `MaestraNotifications`, `io.maestra:mobile-sdk`.
- `executeSyncOperation` reports backend errors with `type: 'MaestraError'`.
- Android push is Firebase only: automatic initialization loads only the Firebase provider, and `getTokens` returns only the `FCM` token.

## [2.16.0] - 2026-11-05

### Changes
- Initial release of the Maestra SDK, based on version 2.16.0.
