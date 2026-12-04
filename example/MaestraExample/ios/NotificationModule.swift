import Foundation
import React

@objc(NotificationModule)
class NotificationModule: RCTEventEmitter {

  static let suiteName = "group.io.maestra.io.maestra.example.rn"
  // Posted by AppDelegate: without the bridge there is no handle on this module's instance
  static let newNotification = Notification.Name("MaestraExampleNewNotification")

  override static func requiresMainQueueSetup() -> Bool {
    return true
  }

  override func supportedEvents() -> [String]! {
    return ["newNotification"]
  }

  // send notification data to RN
  @objc func getNotifications(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
    let userDefaults = UserDefaults(suiteName: "group.io.maestra.io.maestra.example.rn")
    let notificationsJson = userDefaults?.string(forKey: "notifications") ?? "[]"
    resolve(notificationsJson)
  }

  //clear notifications data on native part
  @objc func clearNotifications(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
    let userDefaults = UserDefaults(suiteName: NotificationModule.suiteName)
    userDefaults?.removeObject(forKey: "notifications")
    userDefaults?.synchronize()
    resolve(nil)
  }

  override func startObserving() {
    NotificationCenter.default.addObserver(self, selector: #selector(notifyReactNative), name: NotificationModule.newNotification, object: nil)
  }

  override func stopObserving() {
    NotificationCenter.default.removeObserver(self, name: NotificationModule.newNotification, object: nil)
  }

  // send event about new notification
  @objc private func notifyReactNative() {
    sendEvent(withName: "newNotification", body: nil)
  }
}
