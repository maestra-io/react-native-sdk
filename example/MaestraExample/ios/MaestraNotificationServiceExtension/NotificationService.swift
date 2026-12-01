import UserNotifications
import MaestraNotifications

// https://developers.maestra.io/docs/312-sending-rich-push-notifications-using-appdelegate-copy
class NotificationService: UNNotificationServiceExtension {

    static let suiteName = "group.io.maestra.io.maestra.example.rn"
    // Lazy initialization of MaestraNotificationService
    lazy var maestraService = MaestraNotificationService()

    // Handles the received notification request and modifies the content accordingly.
    override func didReceive(_ request: UNNotificationRequest, withContentHandler contentHandler: @escaping (UNNotificationContent) -> Void) {
        // Processing the incoming notification
        maestraService.didReceive(request, withContentHandler: contentHandler)
        saveNotification(request: request)
    }

    override func serviceExtensionTimeWillExpire() {
        // Handling expiration of service extension time
        maestraService.serviceExtensionTimeWillExpire()
    }

    // save data from notification to userDefaults
    // don't use userDefault on your application, it's only for example
    func saveNotification(request: UNNotificationRequest) {
            guard let pushData = maestraService.getMaestraPushData(userInfo: request.content.userInfo) else {
                print("Failed to get Maestra push data")
                return
            }

            let maestraRemoteMessage = MaestraRemoteMessage(
                uniqueKey: pushData.uniqueKey ?? UUID().uuidString,
                title: pushData.aps?.alert?.title ?? "",
                description: pushData.aps?.alert?.body ?? "",
                pushLink: pushData.clickUrl,
                imageUrl: pushData.imageUrl,
                pushActions: pushData.buttons?.map { PushAction(uniqueKey: $0.uniqueKey ?? UUID().uuidString, text: $0.text ?? "", url: $0.url ?? "") } ?? [],
                payload: pushData.payload
            )

            let userDefaults = UserDefaults(suiteName: NotificationService.suiteName)
            let notificationsJson = userDefaults?.string(forKey: "notifications") ?? "[]"

            do {
                var notifications = try JSONDecoder().decode([String].self, from: Data(notificationsJson.utf8))

                let jsonData = try JSONEncoder().encode(maestraRemoteMessage)
                if let jsonString = String(data: jsonData, encoding: .utf8) {
                    notifications.append(jsonString)
                } else {
                    print("Failed to encode maestraRemoteMessage to String")
                }

                let updatedNotificationsData = try JSONEncoder().encode(notifications)
                if let updatedNotificationsString = String(data: updatedNotificationsData, encoding: .utf8) {
                    userDefaults?.set(updatedNotificationsString, forKey: "notifications")
                } else {
                    print("Failed to encode updated notifications to String")
                }
            } catch {
                print("Error processing notifications: \(error)")
            }
            userDefaults?.synchronize()
        }
}
