package io.maestra.rn_sdk

import android.app.Activity
import android.app.Application
import android.content.Intent
import android.os.Bundle
import com.facebook.react.ReactApplication
import com.facebook.react.ReactInstanceManager
import com.facebook.react.bridge.ActivityEventListener
import com.facebook.react.bridge.ReactContext
import java.util.concurrent.atomic.AtomicBoolean
import io.maestra.mobile_sdk.Maestra
import io.maestra.mobile_sdk.logger.Level
import io.maestra.mobile_sdk.pushes.MaestraPushService


internal class MaestraSdkLifecycleListener private constructor(
    private val application: Application,
    private val subscriber: MaestraEventSubscriber
) : Application.ActivityLifecycleCallbacks {

    companion object {
        @Volatile
        private var listener: MaestraSdkLifecycleListener? = null

        fun register(
            application: Application,
            subscriber: MaestraEventSubscriber = MaestraEventEmitter(application)
        ) {
            if (listener == null) {
                synchronized(this) {
                    if (listener == null) {
                        Maestra.writeLog("[RN] Initialize MaestraSdkLifecycleListener", Level.INFO)
                        val lifecycleListener = MaestraSdkLifecycleListener(application, subscriber)
                        application.registerActivityLifecycleCallbacks(lifecycleListener)
                        listener = lifecycleListener
                    }
                }
            }
        }
    }

    private val mainActivityClassName: String? by lazy { getLauncherActivityClassName() }

    private fun getLauncherActivityClassName(): String? {
        val pm = application.packageManager
        val component = pm.getLaunchIntentForPackage(application.packageName)?.component ?: return null
        // A launcher activity-alias resolves to the alias name; the running activity is its targetActivity.
        val targetActivity = runCatching { pm.getActivityInfo(component, 0).targetActivity }.getOrNull()
        return targetActivity ?: component.className
    }

    private fun isMainActivity(activity: Activity): Boolean {
        return activity.javaClass.name == mainActivityClassName
    }

    private var activityEventListener: ActivityEventListener? = null

    private fun onReactContextAvailable(reactContext: ReactContext, activity: Activity) {
        Maestra.writeLog("[RN] ReactContext ready", Level.INFO)
        addActivityEventListener(reactContext)
        subscriber.onEvent(MaestraSdkLifecycleEvent.ActivityCreated(reactContext, activity))
    }

    private fun registerReactContextListener(
        application: Application,
        onReady: (ReactContext) -> Unit
    ) {
        val reactInstanceManager = getReactInstanceManager()

        val wrapperListener = object : ReactInstanceManager.ReactInstanceEventListener {
            private val called = AtomicBoolean(false)
            override fun onReactContextInitialized(context: ReactContext) {
                if (called.compareAndSet(false, true)) {
                    Maestra.writeLog("[RN] ReactContext initialized (listener)", Level.INFO)
                    onReady(context)
                }
            }
        }

        reactInstanceManager?.addReactInstanceEventListener(wrapperListener)
        // RN 0.78+ introduced ReactHost.addReactInstanceEventListener(...).
        // Older RN versions (<= 0.74) expose only ReactInstanceManager.addReactInstanceEventListener(...).
        // In New Architecture the ReactInstanceManager listener might not fire
        // To support RN 0.78+ reliably while keeping backward compatibility,
        // we try to register via ReactHost using reflection (no compile-time dependency).
        // If ReactHost API is unavailable (older RN), this call is silently ignored and we rely on
        // the ReactInstanceManager path.
        addReactHostListener(application, wrapperListener)
    }

    override fun onActivityCreated(activity: Activity, savedInstanceState: Bundle?) {
        if (!isMainActivity(activity)) return

        val hasConsumedReactContext = AtomicBoolean(false)

        registerReactContextListener(application) { reactContext ->
            if (hasConsumedReactContext.compareAndSet(false, true)) {
                onReactContextAvailable(reactContext, activity)
            }
        }

        getReactContext()?.let {
            if (hasConsumedReactContext.compareAndSet(false, true)) {
                onReactContextAvailable(it, activity)
                Maestra.writeLog("[RN] ReactContext available (pre-existing)", Level.INFO)
            }
        }
    }

    private fun addActivityEventListener(reactContext: ReactContext) {
        activityEventListener?.let { reactContext.removeActivityEventListener(it) }

        activityEventListener = object : ActivityEventListener {
            override fun onNewIntent(intent: Intent) {
                reactContext.currentActivity
                    ?.takeIf { isMainActivity(it) }
                    ?.let {
                        subscriber.onEvent(
                            MaestraSdkLifecycleEvent.NewIntent(
                                reactContext,
                                intent
                            )
                        )
                    }
            }

            override fun onActivityResult(
                activity: Activity, requestCode: Int, resultCode: Int, data: Intent?
            ) {
            }
        }
        reactContext.addActivityEventListener(activityEventListener)
    }

    override fun onActivityDestroyed(activity: Activity) {
        if (!isMainActivity(activity)) return
        subscriber.onEvent(MaestraSdkLifecycleEvent.ActivityDestroyed(activity))
        getReactContext()?.removeActivityEventListener(activityEventListener)
        activityEventListener = null
    }

    override fun onActivityStarted(activity: Activity) {}
    override fun onActivityResumed(activity: Activity) {}
    override fun onActivityPaused(activity: Activity) {}
    override fun onActivityStopped(activity: Activity) {}
    override fun onActivitySaveInstanceState(activity: Activity, outState: Bundle) {}


    private fun getReactInstanceManager(): ReactInstanceManager? =
        runCatching {
            application.getReactApplication()
                ?.reactNativeHost
                ?.reactInstanceManager
        }.onFailure {
            Maestra.writeLog("[RN] Bridgeless: ReactInstanceManager unsupported. Fallback to ReactHost", Level.INFO)
        }.getOrNull()

    private fun Application.getReactApplication() = this as? ReactApplication

    private fun getReactContext(): ReactContext? {
        return getReactInstanceManagerContext() ?: getReactHostContext(application)
    }

    private fun getReactInstanceManagerContext(): ReactContext? {
        return getReactInstanceManager()?.currentReactContext
    }

    private fun getReactHostContext(application: Application): ReactContext? =
        runCatching {
            // RN 0.78+ moves reactContext from reactNativeHost.reactInstanceManager to reactHost
            val reactApplication = application as ReactApplication
            val getHostMethod = reactApplication.javaClass.getMethod("getReactHost")
            val reactHost = getHostMethod.invoke(reactApplication)
            val getContextMethod = reactHost.javaClass.getMethod("getCurrentReactContext")
            getContextMethod.invoke(reactHost) as? ReactContext
        }.onFailure {
            Maestra.writeLog("[RN] ReactHost currentReactContext unavailable", Level.INFO)
        }.getOrNull()

    private fun addReactHostListener(
        application: Application,
        wrapperListener: ReactInstanceManager.ReactInstanceEventListener
    ) {
        runCatching {
            val reactApplication = application as ReactApplication

            val hostClass = Class.forName("com.facebook.react.ReactHost")
            val listenerClass = Class.forName("com.facebook.react.ReactInstanceEventListener")

            val addMethod = hostClass.getMethod("addReactInstanceEventListener", listenerClass)
            val getHostMethod = reactApplication.javaClass.getMethod("getReactHost")
            val reactHost = getHostMethod.invoke(reactApplication)

            val proxy = java.lang.reflect.Proxy.newProxyInstance(
                listenerClass.classLoader,
                arrayOf(listenerClass)
            ) { _, method, args ->
                if (method.name == "onReactContextInitialized" && args?.size == 1 && args[0] is ReactContext) {
                    wrapperListener.onReactContextInitialized(args[0] as ReactContext)
                }
                null
            }

            addMethod.invoke(reactHost, proxy)
            Maestra.writeLog("[RN] success added react context listener for reactHost", Level.INFO)
        }.onFailure {
            Maestra.writeLog("[RN] failed added react context listener for reactHost ", Level.ERROR)
        }
    }
}

/**
 * Initializes push notification services for React Native integration.
 *
 * This method performs two crucial initialization steps:
 * 1. Initializes the specified push services (FCM) through Maestra SDK
 * 2. Registers the Maestra SDK lifecycle listener to handle React Native specific events
 *
 * @param application The Android Application context used for initialization
 * @param pushServices List of push notification services to initialize:
 *                     [MaestraFirebase] for Firebase Cloud Messaging
 *
 * @example
 * // Typical usage:
 * Maestra.initPushServicesForReactNative(
 *     application,
 *     listOf(MaestraFirebase)
 * )
 *
 * @note This method should be called once during application startup,
 *       in the Application.onCreate() method.
 */
public fun Maestra.initPushServicesForReactNative(application: Application, pushServices: List<MaestraPushService>) {
    Maestra.initPushServices(application, pushServices)
    MaestraSdkLifecycleListener.register(application)
}
