package io.maestra.rn_sdk

import android.app.Activity
import android.app.Application
import android.content.Context
import android.content.Intent
import android.util.Log
import com.facebook.react.ReactApplication
import com.facebook.react.ReactInstanceManager
import com.facebook.react.bridge.ReactContext
import com.facebook.react.ReactActivity
import io.maestra.mobile_sdk.Maestra
import io.maestra.mobile_sdk.logger.Level

internal class MaestraEventEmitter (
    private val application: Application
) : MaestraEventSubscriber {

    private var jsDelivery: MaestraJsDelivery? = null

    override fun onEvent(event: MaestraSdkLifecycleEvent) {
        when (event) {
            is MaestraSdkLifecycleEvent.NewIntent -> handleNewIntent(event.reactContext, event.intent)
            is MaestraSdkLifecycleEvent.ActivityCreated -> handleActivityCreated(event.reactContext, event.activity)
            is MaestraSdkLifecycleEvent.ActivityDestroyed -> handleActivityDestroyed()
        }
    }

    private fun handleNewIntent(context: ReactContext, intent: Intent) {
        Maestra.writeLog("[RN] Handle new intent in event emitter. ", Level.INFO)
        Maestra.onNewIntent(intent)
        Maestra.onPushClicked(context, intent)
        jsDelivery?.sendPushClicked(intent)
    }

    private fun handleActivityCreated(reactContext:ReactContext, activity: Activity) {
        Maestra.writeLog("[RN] Handle activity created", Level.INFO)
        runCatching {
            reactContext.let { reactContext ->
                initializeAndSendIntent(reactContext, activity)
            }
        }
    }

    private fun initializeAndSendIntent(context: ReactContext, activity: Activity) {
        Maestra.writeLog("[RN] Initialize MaestraJsDelivery", Level.INFO)
        jsDelivery = MaestraJsDelivery.Shared.getInstance(context)
        val currentActivity = context.currentActivity ?: activity
        currentActivity.intent?.let { handleNewIntent(context, it) }
    }

    private fun handleActivityDestroyed() {
        jsDelivery = null
    }
}
