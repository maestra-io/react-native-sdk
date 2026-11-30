package io.maestra.example.rn

import android.content.Context
import android.content.Intent
import android.os.Bundle
import io.maestra.mobile_sdk.Maestra
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.ReactInstanceManager
import com.facebook.react.bridge.ReactContext
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import io.maestra.rn_sdk.MaestraJsDelivery

class MainActivity : ReactActivity() {
    private var jsDelivery: MaestraJsDelivery? = null
    override fun getMainComponentName(): String = "MaestraExample"

    override fun createReactActivityDelegate(): ReactActivityDelegate =
        DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

    // Initializes MaestraJsDelivery and sends the current intent to React Native
    // https://developers.maestra.io/docs/5-navigating-push-notification-clicks
    private fun initializeAndSentIntent(context: ReactContext) {
        jsDelivery = MaestraJsDelivery.Shared.getInstance(context)
        if (context.hasCurrentActivity()) {
            sendIntent(context, context.getCurrentActivity()!!.getIntent())
        } else {
            sendIntent(context, this.getIntent())
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val reactInstanceManager = getReactNativeHost().getReactInstanceManager();
        val reactContext = reactInstanceManager.getCurrentReactContext();

        // Initialize and send intent if React context is already available
        // https://developers.maestra.io/docs/5-navigating-push-notification-clicks
        if (reactContext != null) {
            initializeAndSentIntent(reactContext);
        } else {
            // Add listener to initialize and send intent once React context is initialized
            reactInstanceManager.addReactInstanceEventListener(object :
                ReactInstanceManager.ReactInstanceEventListener {
                override fun onReactContextInitialized(context: ReactContext) {
                    initializeAndSentIntent(context)
                    reactInstanceManager.removeReactInstanceEventListener(this)
                }
            })
        }
    }

    // Handles new intents received by the activity
    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        sendIntent(this, intent)
    }

    // Sends the received intent to Maestra and React Native
    // https://developers.maestra.io/docs/34-android-tracking-clicks-on-mobile-push-notifications
    private fun sendIntent(context: Context, intent: Intent) {
        Maestra.onNewIntent(intent)
        //send click action
        Maestra.onPushClicked(context, intent)
        jsDelivery?.sendPushClicked(intent);
    }
}
