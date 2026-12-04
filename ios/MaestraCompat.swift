import Maestra

// Maestra iOS SDK 4.0 renames the public MB* types to Maestra*. These aliases let app code
// written against `import MaestraSdk` use the 4.0 names while the pod is still 3.0.0, so moving
// to maestra-sdk 4.0.0 needs no code changes. Removed in 4.0.0, where the real types exist.
public typealias MaestraConfiguration = MBConfiguration
public typealias MaestraDate = MBDate
public typealias MaestraDatabaseError = MBDatabaseError
public typealias MaestraPushNotification = MBPushNotification
public typealias MaestraAps = MBAps
public typealias MaestraApsAlert = MBApsAlert
public typealias MaestraPushNotificationButton = MBPushNotificationButton
