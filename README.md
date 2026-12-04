# Maestra SDK for React Native

The Maestra SDK allows developers to integrate mobile push notifications, in-app messages, and client events into your React Native projects.

## Getting Started

These instructions will help you integrate the Maestra SDK into your React Native app.

### Requirements

- React Native 0.87 or later.
- iOS 15.0 or later. Xcode with Swift Package Manager support (the iOS SDK is distributed through Swift Package Manager only).
- Android: `mavenCentral()` in your project's repositories.

### Installation

Add the package:

```sh
npm install maestra-sdk
# or
yarn add maestra-sdk
```

iOS: install the pods. The `MaestraSdk` pod pulls the [Maestra iOS SDK](https://github.com/maestra-io/ios-sdk) 4.x through Swift Package Manager (React Native's `spm_dependency`), so there is no `Maestra` pod to add. Make sure your `Podfile` targets iOS 15.0 or later.

```sh
cd ios && pod install
```

iOS notification extensions (rich push): in Xcode, choose **File → Add Package Dependencies...**, enter `https://github.com/maestra-io/ios-sdk`, pick **Up to Next Major Version** from `4.0.0`, and add the products to the extension targets:

- `MaestraNotificationsService` to the Notification Service Extension;
- `MaestraNotificationsContent` to the Notification Content Extension.

Then `import MaestraNotifications` in the extension code. Do not add the extensions to your `Podfile`.

Migrating from 3.x: remove `pod 'MaestraNotifications'` (and any `pod 'Maestra'`) from your `Podfile`, link the extension products as above, and rename the iOS types you use (`MBConfiguration` → `MaestraConfiguration` and the like, see the [CHANGELOG](CHANGELOG.md)). If your app shipped with the pre-rename SDK, set the `MaestraLegacyAppGroup` key in the Info.plist of the app and of both extensions to the App Group it used, so the SDK carries the stored data over.

Android: no extra setup. The native SDK (`io.maestra:mobile-sdk` 4.0.0) is resolved from Maven Central, so make sure `mavenCentral()` is in your project's repositories.

### Initialization

Initialize the Maestra SDK in your React Native app. You can find the necessary code snippet and explanations [here](https://developers.maestra.io/docs/2-initializing-sdk).

### Operations

Learn how to send events to Maestra. Different operations and their usage are detailed [here](https://developers.maestra.io/docs/8-integrating-actions-in-your-app).

### Push Notifications

Maestra SDK aids in handling push notifications. It offers configurations and usage instructions, found in the SDK documentation [Android(FCM)](https://developers.maestra.io/docs/31-android-sending-push-notifications-via-firebase), [IOS](https://developers.maestra.io/docs/41-ios-sending-push-notifications) and [IOS(Rich)](https://developers.maestra.io/docs/312-sending-rich-push-notifications-using-appdelegate-copy).

## Troubleshooting

Feel free to refer to the [Example of integration](example) in case of any issues.

## Further Help

If you need further assistance, don't hesitate to contact us.

For a comprehensive understanding, we recommend reading the Maestra [React Native SDK](https://developers.maestra.io/docs/react-native-sdk) documentation.
