# Changelog

## [3.1.0] - 2026-12-04

### Changes
- iOS code can use the type names of Maestra iOS SDK 4.0 through `import MaestraSdk`: `MaestraConfiguration`, `MaestraDate`, `MaestraDatabaseError`, `MaestraPushNotification`, `MaestraAps`, `MaestraApsAlert`, `MaestraPushNotificationButton`. They are aliases of the `MB*` types, so code written with them needs no changes when moving to `maestra-sdk` 4.0.0. The `MB*` names keep working.
- Still built on pods `Maestra` and `MaestraNotifications` 3.0.0. Android and JS are unchanged.

## [3.0.1] - 2026-12-04

### Fixed
- iOS `updateToken` sent a wrongly encoded APNs token: the hex string was passed to the native SDK as its UTF-8 bytes, so APNs rejected it (`BadDeviceToken`) and it overwrote a correctly registered token. The string is now decoded from hex; a string that is not even-length hex is rejected and the token is left unchanged.

## [3.0.0] - 2026-12-01

### Changes
- The SDK is published as `maestra-sdk` and every name follows: native module `MaestraSdk`, event emitter `MaestraJsDelivery`, `MaestraEmbeddedBlock`, pod `MaestraSdk`, Android package `io.maestra.rn_sdk`.
- Built on the Maestra native SDKs: pods `Maestra` and `MaestraNotifications` 3.0.0, `io.maestra:mobile-sdk` 3.0.1.
- `executeSyncOperation` reports backend errors with `type: 'MaestraError'`.
- `executeSyncOperation`: `TransactionAlreadyProcessed` is typed as a success status (`onSuccess`), matching both native SDKs; it is no longer part of the error type.
- `executeSyncOperation`: `onError` is optional. Without it, errors are written to the native log instead of throwing a `TypeError`; a rejected native call is reported to `onError` as `type: 'InternalError'`.
- `executeSyncOperation` error types: `httpStatusCode` is `string | number` (iOS sends a string, Android a number) and `statusCode?: number` is added for Android.
- Android push is Firebase only: automatic initialization loads only the Firebase provider, and `getTokens` returns only the `FCM` token.

## [2.16.0] - 2026-11-05

### Changes
- Initial release of the Maestra SDK, based on version 2.16.0.
