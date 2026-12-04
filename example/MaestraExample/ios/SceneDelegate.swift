import UIKit
import React
import Maestra

class SceneDelegate: UIResponder, UIWindowSceneDelegate {

    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene,
              let bridge = (UIApplication.shared.delegate as? AppDelegate)?.bridge else { return }

        let rootView = RCTRootView(bridge: bridge, moduleName: "MaestraExample", initialProperties: nil)
        let rootViewController = UIViewController()
        rootViewController.view = rootView

        let window = UIWindow(windowScene: windowScene)
        window.rootViewController = rootViewController
        window.makeKeyAndVisible()
        self.window = window
        (UIApplication.shared.delegate as? AppDelegate)?.window = window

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

    private func trackUniversalLink(_ userActivity: NSUserActivity) {
        let trackVisitData = TrackVisitData()
        trackVisitData.universalLink = userActivity
        Maestra.shared.track(data: trackVisitData)
    }
}
