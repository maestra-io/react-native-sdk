package io.maestra.rn_sdk.embedded

import com.facebook.react.bridge.ReactContext
import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.UIManagerHelper
import com.facebook.react.uimanager.ViewManagerDelegate
import com.facebook.react.uimanager.annotations.ReactProp
import com.facebook.react.uimanager.events.Event
import com.facebook.react.viewmanagers.MaestraEmbeddedBlockViewManagerDelegate
import com.facebook.react.viewmanagers.MaestraEmbeddedBlockViewManagerInterface

@ReactModule(name = MaestraEmbeddedBlockViewManager.NAME)
internal class MaestraEmbeddedBlockViewManager :
    SimpleViewManager<MaestraEmbeddedBlockHostView>(),
    MaestraEmbeddedBlockViewManagerInterface<MaestraEmbeddedBlockHostView> {
    private val managerDelegate = MaestraEmbeddedBlockViewManagerDelegate(this)

    override fun getDelegate(): ViewManagerDelegate<MaestraEmbeddedBlockHostView> = managerDelegate

    override fun getName(): String = NAME

    override fun createViewInstance(context: ThemedReactContext): MaestraEmbeddedBlockHostView =
        MaestraEmbeddedBlockHostView(context)

    override fun addEventEmitters(reactContext: ThemedReactContext, view: MaestraEmbeddedBlockHostView) {
        super.addEventEmitters(reactContext, view)
        view.onAppearance = { appearance, isRevealAnimated, revealDurationMs ->
            dispatch(view) { surfaceId, tag -> AppearanceChangeEvent(surfaceId, tag, appearance, isRevealAnimated, revealDurationMs) }
        }
        view.onOutcome = { outcome, reason ->
            dispatch(view) { surfaceId, tag -> BlockOutcomeEvent(surfaceId, tag, outcome, reason) }
        }
    }

    override fun onAfterUpdateTransaction(view: MaestraEmbeddedBlockHostView) {
        super.onAfterUpdateTransaction(view)
        view.commitProps()
    }

    override fun onDropViewInstance(view: MaestraEmbeddedBlockHostView) {
        view.release()
        super.onDropViewInstance(view)
    }

    override fun prepareToRecycleView(
        reactContext: ThemedReactContext,
        view: MaestraEmbeddedBlockHostView,
    ): MaestraEmbeddedBlockHostView? = null

    @ReactProp(name = "placeSystemName")
    override fun setPlaceSystemName(view: MaestraEmbeddedBlockHostView, value: String?) {
        view.setPlaceSystemName(value)
    }

    @ReactProp(name = "blockHeight", defaultDouble = 0.0)
    override fun setBlockHeight(view: MaestraEmbeddedBlockHostView, value: Double) = Unit

    @ReactProp(name = "timeoutMs", defaultDouble = 0.0)
    override fun setTimeoutMs(view: MaestraEmbeddedBlockHostView, value: Double) {
        view.setTimeoutMs(value)
    }

    @ReactProp(name = "loadingStrategy")
    override fun setLoadingStrategy(view: MaestraEmbeddedBlockHostView, value: String?) {
        view.setLoadingStrategy(value)
    }

    @ReactProp(name = "animatesReveal", defaultBoolean = true)
    override fun setAnimatesReveal(view: MaestraEmbeddedBlockHostView, value: Boolean) {
        view.setAnimatesReveal(value)
    }

    @ReactProp(name = "hasPlaceholder", defaultBoolean = false)
    override fun setHasPlaceholder(view: MaestraEmbeddedBlockHostView, value: Boolean) {
        view.setHasPlaceholder(value)
    }

    @ReactProp(name = "hasErrorView", defaultBoolean = false)
    override fun setHasErrorView(view: MaestraEmbeddedBlockHostView, value: Boolean) {
        view.setHasErrorView(value)
    }

    @ReactProp(name = "hostVisible", defaultBoolean = true)
    override fun setHostVisible(view: MaestraEmbeddedBlockHostView, value: Boolean) {
        view.setHostVisible(value)
    }

    override fun getExportedCustomDirectEventTypeConstants(): MutableMap<String, Any> = mutableMapOf(
        AppearanceChangeEvent.EVENT_NAME to mutableMapOf("registrationName" to "onAppearanceChange"),
        BlockOutcomeEvent.EVENT_NAME to mutableMapOf("registrationName" to "onBlockOutcome"),
    )

    private inline fun dispatch(
        view: MaestraEmbeddedBlockHostView,
        event: (surfaceId: Int, viewTag: Int) -> Event<*>,
    ) {
        val reactContext = view.context as? ReactContext ?: return
        val dispatcher = UIManagerHelper.getEventDispatcherForReactTag(reactContext, view.id) ?: return
        dispatcher.dispatchEvent(event(UIManagerHelper.getSurfaceId(view), view.id))
    }

    internal companion object {
        const val NAME = "MaestraEmbeddedBlockView"
    }
}
