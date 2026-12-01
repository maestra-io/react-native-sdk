package io.maestra.rn_sdk

import android.app.Activity
import android.content.Intent
import com.facebook.react.bridge.ReactContext

internal sealed class MaestraSdkLifecycleEvent {
    data class NewIntent(val reactContext: ReactContext, val intent: Intent) : MaestraSdkLifecycleEvent()
    data class ActivityCreated(val reactContext: ReactContext, val activity: Activity) : MaestraSdkLifecycleEvent()
    data class ActivityDestroyed(val activity: Activity) : MaestraSdkLifecycleEvent()
}
