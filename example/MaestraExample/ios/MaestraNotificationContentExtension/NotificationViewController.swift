import UIKit
import UserNotifications
import UserNotificationsUI
import MaestraNotifications

// https://developers.maestra.io/docs/312-sending-rich-push-notifications-using-appdelegate-copy
class NotificationViewController: UIViewController, UNNotificationContentExtension {
    
    // Lazy initialization of MaestraNotificationService to handle notification content.
    lazy var maestraService = MaestraNotificationService()

    // This method is called when the notification is delivered to the notification content extension.
    func didReceive(_ notification: UNNotification) {
        // Using MaestraService to process the received notification and display custom content.
        maestraService.didReceive(notification: notification, viewController: self, extensionContext: extensionContext)
    }
}
