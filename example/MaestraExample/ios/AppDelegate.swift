import UIKit
import React
import UserNotifications
import Maestra
import MaestraSdk


// https://developers.maestra.io/docs/41-ios-sending-push-notifications
@main
class AppDelegate: UIResponder, UIApplicationDelegate, UNUserNotificationCenterDelegate {

    // React Native reads UIApplication.delegate.window (RCTDeviceInfo, RCTKeyWindow); SceneDelegate sets it
    var window: UIWindow?

    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {

        // Set the current instance of UNUserNotificationCenter's delegate to self.
        // This enables the AppDelegate to respond to notification events
        UNUserNotificationCenter.current().delegate = self

        // React Native, the window and the root view are created in SceneDelegate

        // https://developers.maestra.io/docs/react-native-sdk
        // Tracking app launch for analytics
        let trackVisitData = TrackVisitData()
        trackVisitData.launchOptions = launchOptions
        Maestra.shared.track(data: trackVisitData)

        // Register background tasks for iOS 13 and later, or set background fetch interval for earlier versions
        if #available(iOS 13.0, *) {
            Maestra.shared.registerBGTasks()
        } else {
            UIApplication.shared.setMinimumBackgroundFetchInterval(UIApplication.backgroundFetchIntervalMinimum)
        }

        return true
    }
    func notifyReactNative() {
        NotificationCenter.default.post(name: NotificationModule.newNotification, object: nil)
    }
    // Handling remote notification fetch completion
    func application(_ application: UIApplication, didReceiveRemoteNotification userInfo: [AnyHashable : Any], fetchCompletionHandler completionHandler: @escaping (UIBackgroundFetchResult) -> Void) {
        Maestra.shared.application(application, performFetchWithCompletionHandler: completionHandler)
        notifyReactNative()
    }

    // Updating APNS token in Maestra
    func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        Maestra.shared.apnsTokenUpdate(deviceToken: deviceToken)
    }

    // Displaying notifications when the app is active
    func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification, withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
        notifyReactNative()
        completionHandler([.alert, .sound, .badge])
    }

    // Handling push notification clicks
    func userNotificationCenter(_ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse, withCompletionHandler completionHandler: @escaping () -> Void) {
        // https://developers.maestra.io/docs/42-ios-click-counts-for-mobile-push
        Maestra.shared.pushClicked(response: response)
        // https://developers.maestra.io/docs/react-native-sdk
        // Tracking push notification clicks for analytics
        let trackVisitData = TrackVisitData()
        trackVisitData.push = response
        Maestra.shared.track(data: trackVisitData)

        // Emitting event for further handling in JavaScript
        // https://developers.maestra.io/docs/5-navigating-push-notification-clicks
        MaestraJsDelivery.emitEvent(response)

        completionHandler()
    }
}
