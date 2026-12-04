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

## Native SDKs

The example runs on React Native 0.88 (New Architecture) and uses the SDK from this repository (`"maestra-sdk": "file:../.."`).

- iOS: the Maestra iOS SDK comes through Swift Package Manager from https://github.com/maestra-io/ios-sdk (4.x). The
  `MaestraSdk` pod adds the `Maestra` product during `pod install`; the notification extensions link
  `MaestraNotificationsService` and `MaestraNotificationsContent` directly in `MaestraExample.xcodeproj` and are not
  part of the `Podfile`.
- Android: `io.maestra` artifacts are resolved from Maven Central.
