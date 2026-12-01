package io.maestra.rn_sdk

import android.app.Activity
import android.content.Context
import android.os.Handler
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

import io.maestra.mobile_sdk.inapp.presentation.InAppCallback
import io.maestra.mobile_sdk.inapp.presentation.callbacks.ComposableInAppCallback
import io.maestra.mobile_sdk.inapp.presentation.callbacks.CopyPayloadInAppCallback
import io.maestra.mobile_sdk.inapp.presentation.callbacks.DeepLinkInAppCallback
import io.maestra.mobile_sdk.inapp.presentation.callbacks.EmptyInAppCallback
import io.maestra.mobile_sdk.inapp.presentation.callbacks.LoggingInAppCallback
import io.maestra.mobile_sdk.inapp.presentation.callbacks.UrlInAppCallback
import io.maestra.mobile_sdk.Maestra
import io.maestra.mobile_sdk.logger.Level
import io.maestra.mobile_sdk.MaestraConfiguration
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.WritableMap
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReadableArray
import com.facebook.react.modules.core.DeviceEventManagerModule
import org.json.JSONObject

class MaestraSdkModule(private val reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {
  private companion object {
    const val FIREBASE_TOKEN_KEY = "FCM"
  }

  private var deviceUuidSubscription: String? = null
  private var fmsTokenSubscription: String? = null
  private var getTokensSubscription: String? = null

  override fun getName(): String {
    return "MaestraSdk"
  }

  @ReactMethod
  fun initialize(payloadString: String, promise: Promise) {
    try {
      val payload = JSONObject(payloadString)
      val context: Context = reactApplicationContext.applicationContext
      val activity: Activity? = reactApplicationContext.currentActivity

      if (activity != null && context != null) {
        val configurationBuilder = MaestraConfiguration.Builder(
          context = context,
          domain = payload.getString("domain"),
          endpointId = payload.getString("endpointId")
        )

        if (payload.has("subscribeCustomerIfCreated")) {
          configurationBuilder.subscribeCustomerIfCreated(payload.optBoolean("subscribeCustomerIfCreated", false))
        }
        if (payload.has("shouldCreateCustomer")) {
          configurationBuilder.shouldCreateCustomer(payload.optBoolean("shouldCreateCustomer", true))
        }
        if (payload.has("previousInstallId")) {
          configurationBuilder.setPreviousInstallationId(payload.optString("previousInstallId", ""))
        }
        if (payload.has("previousUuid")) {
          configurationBuilder.setPreviousDeviceUuid(payload.optString("previousUuid", ""))
        }
        if (payload.has("operationsDomain")) {
          configurationBuilder.operationsDomain(payload.optString("operationsDomain", ""))
        }
        if (payload.has("shouldIncludeVersionCode")) {
          configurationBuilder.shouldIncludeVersionCode(payload.optBoolean("shouldIncludeVersionCode", true))
        }
        if (payload.has("disableTrackingIds")) {
          configurationBuilder.disableTrackingIds(payload.optBoolean("disableTrackingIds", false))
        }
        val configuration = configurationBuilder.build()

        val handler = Handler(context.mainLooper)
        handler.post(Runnable {
          Maestra.init(activity, configuration, listOf())
        })

        promise.resolve(true)
      } else {
        promise.resolve(false)
      }
    } catch (error: Throwable) {
      promise.reject(error)
    }
  }

  @ReactMethod
  fun registerCallbacks(
    callbacks: ReadableArray
  ) {
    val cb = mutableListOf<InAppCallback>()
    for (i in 0 until callbacks.size()) {
      when (val callback = callbacks.getString(i)) {
        "urlInAppCallback" -> {
          cb.add(UrlInAppCallback())
          cb.add(DeepLinkInAppCallback())
          cb.add(LoggingInAppCallback())
        }

        "copyPayloadInAppCallback" -> {
          cb.add(CopyPayloadInAppCallback())
          cb.add(LoggingInAppCallback())
        }

        "emptyInAppCallback" -> {
          cb.add(EmptyInAppCallback())
        }

        else -> {
          cb.add(object : InAppCallback {
            override fun onInAppClick(id: String, redirectUrl: String, payload: String) {
                val params = Arguments.createMap().apply {
                    putString("id", id)
                    putString("redirectUrl", redirectUrl)
                    putString("payload", payload)
                }
                reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java).emit("Click", params)
            }

            override fun onInAppDismissed(id: String) {
                val params = Arguments.createMap().apply {
                    putString("id", id)
                }

             reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java).emit("Dismiss", params)
            }
          })
        }
      }
    }
    Maestra.registerInAppCallback(ComposableInAppCallback(cb))
  }

  @ReactMethod
  fun getDeviceUUID(promise: Promise) {
    try {
      if (this.deviceUuidSubscription != null) {
        Maestra.disposeDeviceUuidSubscription(this.deviceUuidSubscription!!)
      }

      this.deviceUuidSubscription = Maestra.subscribeDeviceUuid {
        deviceUUID -> promise.resolve(deviceUUID)
      }
    } catch (error: Throwable) {
      promise.reject(error)
    }
  }

  @ReactMethod
  fun getFMSToken(promise: Promise) {
    try {
      if (this.fmsTokenSubscription != null) {
        Maestra.disposePushTokenSubscription(this.fmsTokenSubscription!!)
      }

      this.fmsTokenSubscription = Maestra.subscribePushToken {
        fmsToken -> promise.resolve(fmsToken)
      }
    } catch (error: Throwable) {
      promise.reject(error)
    }
  }

  @ReactMethod
  fun getTokens(promise: Promise) {
   try {
      if (this.getTokensSubscription != null) {
          Maestra.disposePushTokenSubscription(this.getTokensSubscription!!)
      }

      this.getTokensSubscription = Maestra.subscribePushTokens {
          tokens -> promise.resolve(firebaseTokenOnly(tokens))
      }
   } catch (error: Throwable) {
        promise.reject(error)
    }
  }

  private fun firebaseTokenOnly(tokens: String?): String? {
    if (tokens.isNullOrEmpty()) {
      return tokens
    }
    return runCatching {
      val firebaseOnly = JSONObject()
      JSONObject(tokens).optString(FIREBASE_TOKEN_KEY, "").takeIf { it.isNotEmpty() }?.let {
        firebaseOnly.put(FIREBASE_TOKEN_KEY, it)
      }
      firebaseOnly.toString()
    }.getOrDefault(tokens)
  }

  @ReactMethod
  fun updateFMSToken(token: String, promise: Promise) {
    try {
      //It's stub. Used because deprecate updateToken on RN sdk
      Maestra.updateNotificationPermissionStatus(reactApplicationContext.applicationContext)
      promise.resolve(true)
    } catch (error: Throwable) {
      promise.reject(error)
    }
  }

  @ReactMethod
  fun executeAsyncOperation(operationSystemName: String, operationBody: String, promise: Promise) {
    Maestra.executeAsyncOperation(reactApplicationContext.applicationContext, operationSystemName, operationBody)
    promise.resolve(true)
  }

  @ReactMethod
  fun executeSyncOperation(operationSystemName: String, operationBody: String, promise: Promise) {
    Maestra.executeSyncOperation(
      context = reactApplicationContext.applicationContext,
      operationSystemName = operationSystemName,
      operationBodyJson = operationBody,
      onSuccess = {
          response -> promise.resolve(response)
      },
      onError = {
          error -> promise.resolve(error.toJson())
      }
    )
  }

  @ReactMethod
  fun onPushClickedIsRegistered(isRegistered: Boolean) {
    MaestraJsDelivery.Shared.hasListeners = isRegistered
  }

  @ReactMethod
  fun setLogLevel(level: Int) {
    val logLevel : Level = Level.values()[level]
    Maestra.setLogLevel(logLevel)
  }

  @ReactMethod
  fun getSdkVersion(promise: Promise) {
    try {
      promise.resolve(Maestra.getSdkVersion())
    } catch (error: Throwable) {
      promise.reject(error)
    }
  }

  @ReactMethod
  fun pushDelivered(uniqKey: String) {
    Maestra.onPushReceived(
      context = reactApplicationContext.applicationContext,
      uniqKey = uniqKey,
    )
  }

  @ReactMethod
  fun refreshNotificationPermissionStatus() {
    Maestra.updateNotificationPermissionStatus(
      context = reactApplicationContext.applicationContext,
    )
  }

  @ReactMethod
  fun writeNativeLog(message: String, logLevel: Int) {
    val logLevel : Level = Level.values()[logLevel]
    Maestra.writeLog(message, logLevel)
  }
}
