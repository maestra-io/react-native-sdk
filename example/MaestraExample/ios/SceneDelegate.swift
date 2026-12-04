import UIKit
import React
import React_RCTAppDelegate
import ReactAppDependencyProvider
import Maestra

class SceneDelegate: RCTDefaultReactNativeFactoryDelegate, UIWindowSceneDelegate {

    var window: UIWindow?
    var reactNativeFactory: RCTReactNativeFactory?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        dependencyProvider = RCTAppDependencyProvider()
        reactNativeFactory = RCTReactNativeFactory(delegate: self)

        let window = UIWindow(windowScene: windowScene)
        self.window = window
        (UIApplication.shared.delegate as? AppDelegate)?.window = window

        reactNativeFactory?.startReactNative(
            withModuleName: "MaestraExample",
            in: window,
            connectionOptions: connectionOptions
        )

        // Under the scene lifecycle a universal link that cold-starts the app arrives here,
        // not in application(_:continue:restorationHandler:)
        for userActivity in connectionOptions.userActivities where userActivity.activityType == NSUserActivityTypeBrowsingWeb {
            trackUniversalLink(userActivity)
        }
    }

    // Handling Universal Links
    // https://developers.maestra.io/docs/universal-links
    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        trackUniversalLink(userActivity)
    }

    override func bundleURL() -> URL? {
        #if DEBUG
        RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
        #else
        Bundle.main.url(forResource: "main", withExtension: "jsbundle")
        #endif
    }

    private func trackUniversalLink(_ userActivity: NSUserActivity) {
        let trackVisitData = TrackVisitData()
        trackVisitData.universalLink = userActivity
        Maestra.shared.track(data: trackVisitData)
    }
}
