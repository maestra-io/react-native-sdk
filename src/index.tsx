import { EmitterSubscription, NativeEventEmitter, NativeModules, Platform } from 'react-native'

import type { InitializationData, ExecuteSyncOperationPayload, ExecuteAsyncOperationPayload } from './types'
import type { ExecuteSyncOperationError } from './types/ExecuteSyncOperationError'
import type { InAppCallback } from './InAppCallback'

import { LogLevel } from './LogLevel'

const { MaestraSdk: MaestraSdkNative, MaestraJsDelivery } = NativeModules

// Same format as Swift's UUID(uuidString:), which the native SDK uses to validate the IDFA
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

class MaestraSdkClass {
  private _initialized: boolean
  private _initializing: boolean
  private _disableTrackingIds?: boolean
  private _pendingAdvertisingIdentifier?: string | null
  private _callbacks: Array<() => void>
  private _maestraJsDeliveryEvents: NativeEventEmitter
  private _emitterSubscribtion?: EmitterSubscription
  private readonly _prefix: string = '[RN]'

  constructor() {
    this._initialized = false
    this._initializing = false
    this._callbacks = []
    this._maestraJsDeliveryEvents = new NativeEventEmitter(MaestraJsDelivery)
  }

  /**
   * @name initialized
   * @type {boolean}
   * @description Is MaestraSdk already initialized.
   */
  get initialized() {
    return this._initialized
  }

  /**
   * @name subscribedForPushClickedEvent
   * @type {boolean}
   * @description Is there any subscription on push notification tapped.
   */
  get subscribedForPushClickedEvent() {
    return !!this._emitterSubscribtion
  }

  public registerInAppCallbacks(callbacks: Array<InAppCallback>) {
    let customCallback: InAppCallback | undefined
    const callbackNames = callbacks.map((callback) => {
      const name = callback.getName()
      switch (name) {
        case 'urlInAppCallback': {
          break
        }
        case 'copyPayloadInAppCallback': {
          break
        }
        case 'emptyInAppCallback': {
          break
        }
        default: {
          customCallback = callback
        }
      }
      return name
    })
    this._maestraJsDeliveryEvents.addListener('Click', (event) => {
      customCallback?.onInAppClick(event.id, event.redirectUrl, event.payload)
    })
    this._maestraJsDeliveryEvents.addListener('Dismiss', (event) => {
      customCallback?.onInAppDismissed(event.id)
    })
    MaestraSdkNative.registerCallbacks(callbackNames)
  }

  /**
   * @name initialize
   * @description Initialization of MaestraSdk. It is recommended to do this on app's launch. You can call this method multiple times to set new configuration params.
   * @param {InitializationData} initializationData Initialization data
   *
   * @example
   * await MaestraSdk.initialize({
   *   domain: 'your-domain.example.com',
   *   endpointId: 'your-endpoint-id-here',
   *   subscribeCustomerIfCreated: true,
   *   shouldCreateCustomer: true,
   *   previousInstallId: '',
   *   previousUuid: '',
   *   operationsDomain: 'anonymizer.example.com',
   *   shouldIncludeVersionCode: false, // Android only (ignored on iOS). Default value is true
   *   disableTrackingIds: true, // Default value is false
   * });
   */
  public async initialize(initializationData: InitializationData) {
    if (this._initializing) {
      console.warn('MaestraSdk is already initializing')
      return
    }

    this._initializing = true

    if (!initializationData || typeof initializationData !== 'object') {
      this._initializing = false
      throw new Error('Wrong initialization data!')
    }

    const { domain, endpointId, subscribeCustomerIfCreated, shouldCreateCustomer, previousInstallId, previousUuid, operationsDomain, shouldIncludeVersionCode, disableTrackingIds } = initializationData

    if (!domain || !endpointId) {
      this._initializing = false
      throw new Error('Wrong initialization data!')
    }

    const payload: InitializationData = {
      domain,
      endpointId,
    }

    if (typeof shouldCreateCustomer !== 'undefined') {
      payload.shouldCreateCustomer = shouldCreateCustomer
    }

    if (typeof subscribeCustomerIfCreated !== 'undefined') {
      payload.subscribeCustomerIfCreated = subscribeCustomerIfCreated
    }

    if (typeof previousInstallId !== 'undefined' && previousInstallId.length > 0) {
      payload.previousInstallId = previousInstallId
    }

    if (typeof previousUuid !== 'undefined' && previousUuid.length > 0) {
      payload.previousUuid = previousUuid
    }

    if (typeof operationsDomain !== 'undefined' && operationsDomain.length > 0) {
      payload.operationsDomain = operationsDomain
    }

    if (typeof shouldIncludeVersionCode !== 'undefined') {
      payload.shouldIncludeVersionCode = shouldIncludeVersionCode
    }

    if (typeof disableTrackingIds !== 'undefined') {
      payload.disableTrackingIds = disableTrackingIds
    }

    this._disableTrackingIds = disableTrackingIds === true
    const pendingAdvertisingIdentifier = this._pendingAdvertisingIdentifier
    this._pendingAdvertisingIdentifier = undefined

    try {
      // Before the native initialization, so the first registration already uses the identifier.
      // Optional call: a native module built without the method must not break initialize.
      if (Platform.OS === 'ios') {
        if (this._disableTrackingIds) {
          MaestraSdkNative.setAdvertisingIdentifier?.(null)
        } else if (pendingAdvertisingIdentifier !== undefined) {
          MaestraSdkNative.setAdvertisingIdentifier?.(pendingAdvertisingIdentifier)
        }
      }

      const payloadString = JSON.stringify(payload)
      this._initialized = await MaestraSdkNative.initialize(payloadString)
      this._initializing = false
      this.writeNativeLog('Init in RN ', LogLevel.INFO)

      for (let i = 0; i < this._callbacks.length; i++) {
        this._callbacks[i]()
      }

      this._callbacks = []
    } catch (error) {
      this._initializing = false
      throw error
    }
  }

  /**
   * @name getDeviceUUID
   * @description Requires a callback that will return device UUID.
   * @param {function(deviceUUID: String): void} callback Callback will return device UUID
   *
   * @example
   * MaestraSdk.getDeviceUUID((uuid: string) => { ... });
   */
  public getDeviceUUID(callback: (deviceUUID: string) => void) {
    if (!callback || typeof callback !== 'function') {
      throw new Error('callback is required!')
    }

    const callbackHandler = () => {
      MaestraSdkNative.getDeviceUUID().then((deviceUUID: string) => callback(deviceUUID))
    }

    if (this._initialized) {
      callbackHandler()
    } else {
      this._callbacks.push(callbackHandler)
    }
  }

  /**
   * @name getToken
   * @description Requires a callback that will return FMS (Android) / APNS (iOS) token.
   * @param {function(token: String): void} callback Callback will return FMS (Android) / APNS (iOS) token
   * @deprecated since version 2.12.0. Use getTokens
   * @example
   * MaestraSdk.getToken((token: string) => { ... });
   */
  public getToken(callback: (token: string) => void) {
    if (!callback || typeof callback !== 'function') {
      throw new Error('callback is required!')
    }

    const callbackHandler = () => {
      let promise = null

      switch (Platform.OS) {
        case 'ios':
          promise = MaestraSdkNative.getAPNSToken()
          break

        case 'android':
          promise = MaestraSdkNative.getFMSToken()
          break

        default:
          promise = MaestraSdkNative.getAPNSToken()
          break
      }

      promise.then((token: string) => callback(token))
    }

    if (this._initialized) {
      callbackHandler()
    } else {
      this._callbacks.push(callbackHandler)
    }
  }
  /**
   * @name getTokens
   * @description Requires a callback that will return FCM (Android) / APNS (iOS) token.
   * The callback receives a JSON string of {@link PushTokens}: {"FCM":"token"} on Android, {"APNS":"token"} on iOS.
   * @param {function(token: String): void} callback Callback will return FCM (Android) / APNS (iOS) token
   * @example
   * MaestraSdk.getTokens((token: string) => { ... });
   */
  public getTokens(callback: (token: string) => void) {
    if (!callback || typeof callback !== 'function') {
      throw new Error('callback is required!')
    }

    const callbackHandler = () => {
      let promise = null
      promise = MaestraSdkNative.getTokens()
      promise.then((token: string) => callback(token))
    }

    if (this._initialized) {
      callbackHandler()
    } else {
      this._callbacks.push(callbackHandler)
    }
  }

  /**
   * @name updateToken
   * @description Updates your FMS/APNS token.
   * @param {String} token Your new fms/apns token
   * @deprecated since version 2.12.0. Use native methods
   * @example
   * await MaestraSdk.updateToken('your-fms/apns-token');
   */
  public async updateToken(token: string) {
    if (!token || typeof token !== 'string') {
      throw new Error('token is required!')
    }

    switch (Platform.OS) {
      case 'ios':
        try {
          await MaestraSdkNative.updateAPNSToken(token)
        } catch (error) {
          throw error
        }
        break

      case 'android':
        try {
          await MaestraSdkNative.updateFMSToken(token)
        } catch (error) {
          throw error
        }
        break

      default:
        try {
          await MaestraSdkNative.updateAPNSToken(token)
        } catch (error) {
          throw error
        }
        break
    }
  }

  /**
   * @name onPushClickReceived
   * @description Listens if push notification or push notification button were pressed.
   * @param {function(pushUrl: String, pushPayload: String): void} callback Callback will return push notification link or push notification button link
   *
   * @example
   * MaestraSdk.onPushClickReceived((pushClickRecievedData: string) => { ... });
   */
  public onPushClickReceived(callback: (pushUrl: string | null, pushPayload: string | null) => void) {
    if (!callback || typeof callback !== 'function') {
      this.writeNativeLog('PushClick callback is not set', LogLevel.ERROR)
      throw new Error('callback is required!')
    }

    this.removeOnPushClickReceived()
    this.writeNativeLog(`Set push click listener`, LogLevel.INFO)
    this._emitterSubscribtion = this._maestraJsDeliveryEvents.addListener('pushNotificationClicked', (dataString: string) => {
      const data = JSON.parse(dataString)
      callback(data.pushUrl || null, data.pushPayload || null)
    })
    if (Platform.OS === 'android') {
      this.writeNativeLog('Register push click listener for android', LogLevel.INFO)
      MaestraSdkNative.onPushClickedIsRegistered(true)
    }
  }

  /**
   * @name removeOnPushClickReceived
   * @description Removes onPushClickReceived subscribtion and event listener.
   *
   * @example
   * MaestraSdk.removeOnPushClickReceived();
   */
  public removeOnPushClickReceived() {
    if (this._emitterSubscribtion) {
      this._emitterSubscribtion.remove()
      this._emitterSubscribtion = undefined
      if (Platform.OS === 'android') {
        MaestraSdkNative.onPushClickedIsRegistered(false)
      }
    }
  }

  /**
   * @name executeAsyncOperation
   * @description Makes request to backend API without waiting any response.
   * @param {ExecuteAsyncOperationPayload} payload Payload with data
   * @param {String} payload.operationSystemName System name of the async operation
   * @param {Object} payload.operationBody Data for operation. Will be passed to the backed API
   *
   * @example
   * MaestraSdk.executeAsyncOperation({
   *   operationSystemName: '--YOUR SYSTEM NAME HERE--',
   *   operationBody: { ... },
   * });
   */
  public executeAsyncOperation(payload: ExecuteAsyncOperationPayload) {
    if (!payload || typeof payload !== 'object') {
      throw new Error('payload is required!')
    }

    const { operationSystemName, operationBody } = payload

    if (!operationSystemName || typeof operationSystemName !== 'string') {
      throw new Error('operationSystemName is required and must be a string!')
    }

    if (!operationBody || typeof operationBody !== 'object') {
      throw new Error('operationBody is required!')
    }

    const jsonStringPayload = JSON.stringify(operationBody)

    MaestraSdkNative.executeAsyncOperation(operationSystemName, jsonStringPayload)
  }

  /**
   * @name executeSyncOperation
   * @description Makes request to backend API and waits response.
   * @param {ExecuteSyncOperationPayload} payload Payload with data
   * @param {String} payload.operationSystemName System name of the async operation
   * @param {Object} payload.operationBody Data for operation. Will be passed to the backed API
   * @param {function(data: ExecuteSyncOperationSuccess): void} payload.onSuccess Callback will return data in case of successfull request
   * @param {function(error: ExecuteSyncOperationError): void} payload.onError Callback will return error data in case of unsuccessfull request
   *
   * @example
   * MaestraSdk.executeSyncOperation({
   *   operationSystemName: '--YOUR SYSTEM NAME HERE--',
   *   operationBody: { ... },
   *   onSuccess: (data) => { ... },
   *   onError: (error) => { ... },
   * });
   */
  public executeSyncOperation(payload: ExecuteSyncOperationPayload) {
    if (!payload || typeof payload !== 'object') {
      throw new Error('payload is required!')
    }

    const { operationSystemName, operationBody, onSuccess, onError } = payload

    if (!operationSystemName || typeof operationSystemName !== 'string') {
      throw new Error('operationSystemName is required and must be a string!')
    }

    if (!operationBody || typeof operationBody !== 'object') {
      throw new Error('operationBody is required!')
    }

    if (!onSuccess || typeof onSuccess !== 'function') {
      throw new Error('onSuccess callback is required!')
    }

    if (onError && typeof onError !== 'function') {
      throw new Error('onError callback must be a function!')
    }

    const jsonStringPayload = JSON.stringify(operationBody)

    const reportError = (error: ExecuteSyncOperationError) => {
      if (onError) {
        onError(error)
        return
      }
      this.writeNativeLog(`executeSyncOperation ${operationSystemName} failed and onError is not set: ${JSON.stringify(error)}`, LogLevel.ERROR)
    }

    // Two-argument then: only a native rejection goes to onError, not an exception thrown by onSuccess.
    MaestraSdkNative.executeSyncOperation(operationSystemName, jsonStringPayload).then(
      (data: string) => {
        const response = JSON.parse(data)

        if (response.type && ['MaestraError', 'NetworkError', 'InternalError'].includes(response.type)) {
          reportError(response)
        } else {
          onSuccess(response)
        }
      },
      (error: unknown) => {
        reportError({
          type: 'InternalError',
          data: {
            errorName: error instanceof Error ? error.name : undefined,
            errorMessage: error instanceof Error ? error.message : String(error),
          },
        })
      }
    )
  }

  /**
   * Method for managing sdk logging
   *
   * @param level - is used for showing Maestra SDK logs starts from [LogLevel]. Default
   * is [LogLevel.WARN]. [LogLevel.NONE] turns off all logs.
   */
  public setLogLevel(level: LogLevel) {
    MaestraSdkNative.setLogLevel(level)
  }

  /**
   * Returns SDK version
   */
  public getSdkVersion(callback: (sdkVersion: string) => void) {
    return MaestraSdkNative.getSdkVersion().then((version: string) => callback(version))
  }

  /**
   *
   * Creates and deliveries event of "Push delivered". Recommended call this method from
   * background thread.
   *
   * Use this method only if you have custom push handling you don't use [Maestra.handleRemoteMessage].
   * You must not call it otherwise.
   *
   * @param uniqKey unique identifier of push notification
   * @deprecated since version 2.10.3. Use native methods
   */
  public pushDelivered(uniqKey: string) {
    this.writeNativeLog('Used deprecated method pushDelivered. Use native methods', LogLevel.WARN)
    return MaestraSdkNative.pushDelivered(uniqKey)
  }

  /**
   * This method is kept for backward compatibility. The `granted` argument is ignored.
   * The SDK reads the current system authorization status and, if it differs
   * from the last known value, sends an update to the backend.
   *
   * @param granted current permission status
   * @deprecated Use `refreshNotificationPermissionStatus()` instead.
   */
  public updateNotificationPermissionStatus(granted: Boolean) {
    console.warn(`updateNotificationPermissionStatus(granted=${String(granted)}) is deprecated. Use refreshNotificationPermissionStatus instead.`)
    return MaestraSdkNative.refreshNotificationPermissionStatus()
  }

  /**
   * Checks the current system authorization status for push notifications
   * and reports any changes to Maestra.
   *
   * @example
   * MaestraSdk.refreshNotificationPermissionStatus()
   */
  public refreshNotificationPermissionStatus() {
    return MaestraSdkNative.refreshNotificationPermissionStatus()
  }

  /**
   * Passes the app's advertising identifier (IDFA) to Maestra Platform. iOS only, does nothing on Android.
   *
   * Once called, the native SDK uses this value instead of reading the IDFA itself and keeps it across
   * launches until the method is called again. `null`, an empty string or the all-zeros UUID mean there
   * is no IDFA (no tracking consent). A value that is not a UUID is ignored and logged. The IDFA becomes
   * the device UUID only when the installation is registered for the first time. A value set before
   * `initialize` is held and passed on by `initialize` once `disableTrackingIds` is known; with
   * `disableTrackingIds: true` the IDFA is never passed and `null` is sent instead.
   *
   * @param identifier the IDFA, or `null` when tracking is not authorized
   *
   * @example
   * MaestraSdk.setAdvertisingIdentifier(idfa)
   */
  public setAdvertisingIdentifier(identifier: string | null) {
    if (Platform.OS !== 'ios') {
      return
    }

    if (this._disableTrackingIds === undefined) {
      // A malformed value would replace a held valid IDFA and then be dropped by native at initialize
      if (identifier && !UUID_PATTERN.test(identifier)) {
        console.warn('MaestraSdk.setAdvertisingIdentifier: the value is not a UUID and is ignored')
        return
      }
      this._pendingAdvertisingIdentifier = identifier
      return
    }

    MaestraSdkNative.setAdvertisingIdentifier(this._disableTrackingIds ? null : identifier)
  }

  /**
   * Writes a log message to the native Maestra SDK logging system.
   *
   * Usage example:
   *
   *  MaestraSdk..writeNativeLog(
   *     message: "This is a debug message",
   *     logLevel: LogLevel.DEBUG,
   *  );
   *
   * @param message: The message to be logged.
   * @param logLevel: The severity level of the log message [LogLevel].
   */
  public writeNativeLog(message: String, logLevel: LogLevel) {
    const prefixedMessage = `${this._prefix} ${message}`
    return MaestraSdkNative.writeNativeLog(prefixedMessage, logLevel)
  }
}

const MaestraSdk = new MaestraSdkClass()

export default MaestraSdk

export { LogLevel } from './LogLevel'

export type { PushTokens } from './types'

export { InAppCallback, CopyPayloadInAppCallback, EmptyInAppCallback, UrlInAppCallback } from './InAppCallback'

export { MaestraEmbeddedBlock } from './MaestraEmbeddedBlock'

export type { MaestraEmbeddedBlockProps } from './MaestraEmbeddedBlock'

export { MaestraEmbeddedBlockFailReason } from './MaestraEmbeddedBlockFailReason'

export { MaestraEmbeddedBlockLoadingStrategy } from './MaestraEmbeddedBlockLoadingStrategy'
