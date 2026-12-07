import Maestra
import MaestraLogger

enum CustomError: Error {
    case tokenAPNSisNull
    case tokenAPNSisNotHex
}

extension CustomError: LocalizedError {
    public var errorDescription: String? {
        switch self {
        case .tokenAPNSisNull:
            return NSLocalizedString("APNS token cannot be nullable", comment: "APNS token is null")
        case .tokenAPNSisNotHex:
            return NSLocalizedString("APNS token must be a hex string", comment: "APNS token is not hex")
        }
    }
}

/// Decodes an APNs token passed from JS as hex (e.g. "a1b2...", also the legacy "<a1b2 c3d4 ...>"
/// NSData description) into the raw bytes `apnsTokenUpdate(deviceToken:)` expects.
/// Returns nil unless the string is non-empty, even-length hex.
func apnsTokenData(fromHex token: String) -> Data? {
    let hex = token.filter { $0 != " " && $0 != "<" && $0 != ">" }
    guard !hex.isEmpty, hex.count % 2 == 0 else { return nil }

    var data = Data(capacity: hex.count / 2)
    var index = hex.startIndex
    while index < hex.endIndex {
        let next = hex.index(index, offsetBy: 2)
        // UInt8(_:radix:) alone would accept a "+" sign, so check every character is a hex digit
        guard hex[index..<next].allSatisfy({ $0.isHexDigit }),
              let byte = UInt8(hex[index..<next], radix: 16) else { return nil }
        data.append(byte)
        index = next
    }
    return data
}

struct PayloadData: Codable {
    var domain: String
    var endpointId: String
    var subscribeCustomerIfCreated: Bool?
    var shouldCreateCustomer: Bool?
    var previousInstallId: String?
    var previousUuid: String?
    var operationsDomain: String?
}

@objc(MaestraSdk)
class MaestraSdk: NSObject {

    private var urlInappDelegate: URLInappMessageDelegate?
    private var copyInappDelegate: CopyInappMessageDelegate?
    private var emptyInappDelegate: InAppMessagesDelegate?
    private var customClass: InAppMessagesDelegate?
    private var compositeDelegate: CompositeInappMessageDelegate?

    @objc
    static func requiresMainQueueSetup() -> Bool {
        return true
    }

    @objc(initialize:resolve:rejecter:)
    func initialize(_ payloadString: String, resolve: @escaping RCTPromiseResolveBlock, rejecter reject: RCTPromiseRejectBlock) -> Void {
        do {
            let payload = try JSONDecoder().decode(PayloadData.self, from: payloadString.data(using: .utf8)!)

            let configuration = try MaestraConfiguration(
                endpoint: payload.endpointId,
                domain: payload.domain,
                operationsDomain: payload.operationsDomain,
                previousInstallationId: payload.previousInstallId,
                previousDeviceUUID: payload.previousUuid,
                subscribeCustomerIfCreated: payload.subscribeCustomerIfCreated ?? false,
                shouldCreateCustomer: payload.shouldCreateCustomer ?? true
            )

            Maestra.shared.initialization(configuration: configuration)

            resolve(true)
        } catch {
            reject("Error", error.localizedDescription, error)
        }
    }

    @objc(getDeviceUUID:rejecter:)
    func getDeviceUUID(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: RCTPromiseRejectBlock) -> Void {
        Maestra.shared.getDeviceUUID{
            deviceUUID in resolve(deviceUUID)
        }
    }

    @objc(getAPNSToken:rejecter:)
    func getAPNSToken(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: RCTPromiseRejectBlock) -> Void {
        Maestra.shared.getAPNSToken{
            ApnsToken in resolve(ApnsToken)
        }
    }

    @objc(getTokens:rejecter:)
    func getTokens(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: RCTPromiseRejectBlock) -> Void {
        Maestra.shared.getAPNSToken{
            ApnsToken in resolve("{\"APNS\":\"\(ApnsToken)\"}")
        }
    }

    @objc func registerCallbacks(_ callbacks: [String]) {
        var cb = [InAppMessagesDelegate]()

        for callback in callbacks {
            switch callback {
                case "urlInAppCallback":
                    urlInappDelegate = URLInappDelegate()
                    if let urlInappDelegate = urlInappDelegate {
                        cb.append(urlInappDelegate)
                    }
                case "copyPayloadInAppCallback":
                    copyInappDelegate = CopyInappDelegate()
                    if let copyInappDelegate = copyInappDelegate {
                        cb.append(copyInappDelegate)
                    }
                case "emptyInAppCallback":
                    emptyInappDelegate = EmptyInappDelegate()
                    if let emptyInappDelegate = emptyInappDelegate {
                        cb.append(emptyInappDelegate)
                    }
                default:
                    customClass = CustomInappDelegate()
                    if let customClass = customClass {
                        cb.append(customClass)
                    }
            }
        }

        compositeDelegate = CompositeInappDelegate()
        compositeDelegate?.delegates = cb
        Maestra.shared.inAppMessagesDelegate = compositeDelegate
    }

    @objc(updateAPNSToken:resolve:rejecter:)
    func updateAPNSToken(_ token: String, resolve: @escaping RCTPromiseResolveBlock, rejecter reject: RCTPromiseRejectBlock) -> Void {
        do {
            guard let tokenData = apnsTokenData(fromHex: token) else { throw CustomError.tokenAPNSisNotHex }

            Maestra.shared.apnsTokenUpdate(deviceToken: tokenData)

            resolve(true)
        } catch {
            reject("Error", error.localizedDescription, error)
        }
    }

    @objc(executeAsyncOperation:operationBody:resolve:rejecter:)
    func executeAsyncOperation(_ operationSystemName: String, operationBody: String, resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping  RCTPromiseRejectBlock) -> Void {
        Maestra.shared.executeAsyncOperation(operationSystemName: operationSystemName, json: operationBody)
        resolve(true)
    }

    @objc(executeSyncOperation:operationBody:resolve:rejecter:)
    func executeSyncOperation(_ operationSystemName: String, operationBody: String, resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping  RCTPromiseRejectBlock) -> Void {
        Maestra.shared.executeSyncOperation(operationSystemName: operationSystemName, json: operationBody) { result in
            switch result {
            case .success(let response):
                resolve(response.createJSON())
            case .failure(let error):
                resolve(error.createJSON())
            }
        }
    }

    @objc
    static func moduleName() -> String {
        return "MaestraSdk"
    }

    @objc
    func constantsToExport() -> [AnyHashable: Any] {
        return [:]
    }

    @objc(setLogLevel:)
    func setLogLevel(_ level: Int) -> Void {
        switch (level) {
        case 0:
            Maestra.logger.logLevel = .debug
        case 1:
            Maestra.logger.logLevel = .info
        case 2:
            Maestra.logger.logLevel = .default
        case 3:
            Maestra.logger.logLevel = .error
        case 4:
            Maestra.logger.logLevel = .fault
        default:
            Maestra.logger.logLevel = .none
        }
    }

    @objc
    func getSdkVersion() -> String {
        return Maestra.shared.sdkVersion
    }

    @objc(getSdkVersion:rejecter:)
    func getSdkVersion(_ resolve: RCTPromiseResolveBlock, rejecter reject: RCTPromiseRejectBlock) {
        do {
            resolve(Maestra.shared.sdkVersion)
        } catch {
            reject("Error", error.localizedDescription, error)
        }
    }

    @objc(pushDelivered:)
    func pushDelivered(_ uniqKey: String) {
        Maestra.shared.pushDelivered(uniqueKey: uniqKey)
    }

    @objc
    func refreshNotificationPermissionStatus() {
        Maestra.shared.refreshNotificationPermissionStatus()
    }

    @objc(setAdvertisingIdentifier:)
    func setAdvertisingIdentifier(_ value: String?) {
        guard let value, !value.isEmpty else {
            Maestra.shared.setAdvertisingIdentifier(nil)
            return
        }
        guard let identifier = UUID(uuidString: value) else {
            Maestra.logger.log(level: .error, message: "[RN] setAdvertisingIdentifier: the value is not a UUID, the advertising identifier stays unchanged")
            return
        }
        Maestra.shared.setAdvertisingIdentifier(identifier)
    }

    @objc
    func writeNativeLog(_ message: String, level: Int) {

        let logLevel: LogLevel

        switch level {
        case 0:
            logLevel = .debug
        case 1:
            logLevel = .info
        case 2:
            logLevel = .default
        case 3:
            logLevel = .error
        case 4:
            logLevel = .fault
        default:
            logLevel = .none
        }
        Maestra.logger.log(level: logLevel, message: message)
    }
}
