package io.maestra.rn_sdk

import android.os.Bundle
import android.util.Log
import io.maestra.mobile_sdk.pushes.MaestraPushService

internal class MaestraPushServicesDiscovery(private val meta: Bundle?) {

    companion object {
        private const val TAG = "MaestraPushServicesDiscovery"
        private const val FIREBASE_PROVIDER_KEY = "io.maestra.push.provider.firebase"
    }

    val services: List<MaestraPushService> by lazy(LazyThreadSafetyMode.NONE) {
        if (meta == null) {
            return@lazy emptyList()
        }
        meta.keySet()
            .asSequence()
            .filter { it == FIREBASE_PROVIDER_KEY }
            .mapNotNull { key -> meta.getString(key)?.takeIf { it.isNotBlank() } }
            .mapNotNull { className -> loadPushService(className) }
            .distinctBy { it::class.java.name }
            .toList()
            .also { list ->
                Log.i(TAG, "Found ${list.size} push services: ${list.joinToString { it.tag }}")
                list
            }
    }

    private fun loadPushService(className: String): MaestraPushService? {
        return runCatching {
            val clazz = Class.forName(className)

            if (!MaestraPushService::class.java.isAssignableFrom(clazz)) {
                Log.w(TAG, "Class $className does not implement MaestraPushService")
                return@runCatching null
            }
            getPushServiceInstance(clazz)?.also {
                Log.i(TAG, "Loaded push provider: $className")
            } ?: run {
                Log.e(TAG, "Failed to create instance for provider: $className")
                null
            }
        }.getOrElse { exception ->
            when (exception) {
                is ClassNotFoundException -> Log.e(TAG, "Push provider class not found: $className", exception)
                else -> Log.e(TAG, "Failed to load push provider: $className", exception)
            }
            null
        }
    }

    private fun getPushServiceInstance(clazz: Class<*>): MaestraPushService? {
        return runCatching {
            val instanceField = clazz.getDeclaredField("INSTANCE")
            instanceField.isAccessible = true
            instanceField.get(null) as? MaestraPushService
        }.getOrElse {
            Log.w(TAG, "Failed to get instance for ${clazz.name}")
            null
        }
    }
}
