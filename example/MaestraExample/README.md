To run the example application with functioning mobile push notifications (complete only step 5 for in-app functionality to work), follow these steps:

1) Change the package identifier in the **app/build.gradle** file in Android
   Change team and bundle identifier and App Groups name in iOS for next targets:
    - MaestraExample
    - MaestraNotificationServiceExtension
    - MaestraNotificationContentExtension

   Tip: app group name template: group.io.maestra.<your_bundle_id>

2) Add your application to a Firebase project, following the instructions provided at:
   [Firebase Key Generation](https://developers.maestra.io/docs/firebase-key-setup)
   or add app in your existing project for Android

   [Get keys and configuring APNS](https://developers.maestra.io/docs/ios-get-keys) for iOS

3) Copy the **google-services.json** file (for Firebase) into the app folder of your project

4) Configure your endpoints [iOS](https://developers.maestra.io/docs/add-ios-integration), [Android](https://developers.maestra.io/docs/add-android-integration)

5) Set your domain and endpoints in the HomeScreen.tsx within the configuration builder: replace the placeholder endpoint ids `YourProject.IosApp` and `YourProject.AndroidApp` with the endpoints you created in step 4

6) Run the application

7) After 5 minutes check your user in your Maestra admin panel

8) Run in-app and send mobile push

## Building before the native SDKs are published

The example uses the SDK from this repository (`"maestra-sdk": "file:../.."`). The native Maestra SDKs it depends on
are not on CocoaPods trunk or Maven Central yet, so build them locally first:

- Android: in a clone of [maestra-io/android-sdk](https://github.com/maestra-io/android-sdk) run
  `./gradlew publishToMavenLocal`. The SDK's `android/build.gradle` and this app both read `mavenLocal()`.
- iOS: point CocoaPods at a clone of [maestra-io/ios-sdk](https://github.com/maestra-io/ios-sdk):
  `MAESTRA_IOS_SDK_PATH=/path/to/ios-sdk pod install`.

## Pinned dependencies

- `react-native-permissions` is pinned to 5.6.0: 5.6.1+ raises the pod's deployment target to iOS 15.1, above the
  13.4 this app inherits from React Native 0.74 (`min_ios_version_supported`) and the 12.0 that `MaestraSdk` needs.
- `react-native-safe-area-context` is pinned to 4.10.9: 4.9.x does not compile against React Native 0.74 on Android.
