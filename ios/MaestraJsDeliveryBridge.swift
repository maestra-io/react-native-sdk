import Foundation
import UserNotifications

@objc(MaestraJsDeliveryBridge)
public final class MaestraJsDeliveryBridge: NSObject {

    @objc public static func emit(_ response: UNNotificationResponse) {
        MaestraJsDelivery.emitEvent(response)
    }
}
