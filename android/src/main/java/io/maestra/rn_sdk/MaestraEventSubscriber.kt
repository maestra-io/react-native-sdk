package io.maestra.rn_sdk

internal interface MaestraEventSubscriber {
    fun onEvent(event: MaestraSdkLifecycleEvent)
}
