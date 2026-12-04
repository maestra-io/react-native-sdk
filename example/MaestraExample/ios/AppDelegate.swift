import UIKit
import React
import UserNotifications
import Maestra
import MaestraSdk


// https://developers.maestra.io/docs/41-ios-sending-push-notifications
@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate, UNUserNotificationCenterDelegate {

    // RN 0.74 RCTDeviceInfo reads UIApplication.delegate.window; SceneDelegate sets it
    var window: UIWindow?
    var bridge: RCTBridge!

    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {

        // Set the current instance of UNUserNotificationCenter's delegate to self.
        // This enables the AppDelegate to respond to notification events
        UNUserNotificationCenter.current().delegate = self

        // Setting up React Native bridge
        // The window and root view are created in SceneDelegate
        bridge = RCTBridge(delegate: self, launchOptions: launchOptions)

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
      if let bridge = bridge, let eventEmitter = bridge.module(for: NotificationModule.self) as? NotificationModule {
      eventEmitter.notifyReactNative()
      }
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

extension AppDelegate: RCTBridgeDelegate {
    func sourceURL(for bridge: RCTBridge!) -> URL! {
        #if DEBUG
            return RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
        #else
            return Bundle.main.url(forResource: "main", withExtension: "jsbundle")
        #endif
    }

    func extraModules(for bridge: RCTBridge!) -> [RCTBridgeModule]! {
      var modules = [RCTBridgeModule]()
      modules.append(NotificationModule())
      return modules
   }
}
