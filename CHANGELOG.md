# Changelog

## [4.1.0] - 2026-12-07

### Added
- iOS: `setAdvertisingIdentifier(identifier: string | null)` passes the app's IDFA to the native SDK, which then uses it instead of reading the IDFA itself. `null`, an empty string or the all-zeros UUID mean there is no IDFA; a value that is not a UUID is ignored and logged. A value set before `initialize` is held until `initialize` runs. Does nothing on Android.

### Changes
- iOS: `disableTrackingIds: true` now applies on iOS too: `setAdvertisingIdentifier` passes no IDFA and the one passed earlier is cleared.
- iOS: the Maestra iOS SDK 4.1.0 or later is required (`spm_dependency` up to next major from 4.1.0).

## [4.0.0] - 2026-12-04

### Breaking
- iOS: the Maestra iOS SDK 4.0.0 comes through Swift Package Manager (`https://github.com/maestra-io/ios-sdk`, up to next major from 4.0.0). The `MaestraSdk` pod declares it with React Native's `spm_dependency`; the `Maestra` and `MaestraNotifications` pods are no longer used.
- React Native 0.87 or later is required: older versions' `spm_dependency` corrupts the Pods project when it adds the Swift package.
- iOS SDK types are renamed: `MBConfiguration` → `MaestraConfiguration`, `MBDate` → `MaestraDate`, `MBDatabaseError` → `MaestraDatabaseError`, `MBPushNotification` → `MaestraPushNotification`, `MBAps` → `MaestraAps`, `MBApsAlert` → `MaestraApsAlert`, `MBPushNotificationButton` → `MaestraPushNotificationButton`, `MBLogger` → `MaestraSDKLogger`. Update native code that uses them.
- Notification extensions link the Swift package products instead of `pod 'MaestraNotifications'`: `MaestraNotificationsService` for the Notification Service Extension and `MaestraNotificationsContent` for the Notification Content Extension.
- Apps migrating from the pre-rename SDK must set the `MaestraLegacyAppGroup` Info.plist key (app and both extensions) to their previous App Group so the SDK migrates the stored data; without it no migration happens.
- Android: built on `io.maestra:mobile-sdk` 4.0.0.

### Fixed
- Android: the main activity is recognised when the launcher is an `activity-alias` (its `targetActivity` is resolved).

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
