package io.maestra.rn_sdk.embedded

import io.maestra.mobile_sdk.annotations.InternalMaestraApi
import io.maestra.mobile_sdk.embedded.MaestraEmbeddedBlockAppearance
import io.maestra.mobile_sdk.embedded.MaestraEmbeddedBlockLoadingStrategy

@OptIn(InternalMaestraApi::class)
internal object EmbeddedBlockWire {
    const val OUTCOME_LOAD = "load"
    const val OUTCOME_EMPTY = "empty"
    const val OUTCOME_FAIL = "fail"

    fun loadingStrategyOf(word: String?): MaestraEmbeddedBlockLoadingStrategy? = when (word) {
        null, "", "automatic" -> MaestraEmbeddedBlockLoadingStrategy.AUTOMATIC
        "placeholder" -> MaestraEmbeddedBlockLoadingStrategy.PLACEHOLDER
        "hidden" -> MaestraEmbeddedBlockLoadingStrategy.HIDDEN
        else -> null
    }

    fun nameOf(appearance: MaestraEmbeddedBlockAppearance): String = when (appearance) {
        MaestraEmbeddedBlockAppearance.PLACEHOLDER -> "placeholder"
        MaestraEmbeddedBlockAppearance.CONTENT -> "content"
        MaestraEmbeddedBlockAppearance.ERROR -> "error"
        MaestraEmbeddedBlockAppearance.COLLAPSED -> "collapsed"
    }
}
