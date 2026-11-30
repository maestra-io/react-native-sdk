package io.maestra.example.rn

import android.util.Log
import io.maestra.maestra_firebase.MaestraFirebase
import io.maestra.mobile_sdk.Maestra
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage

// https://developers.maestra.io/docs/31-android-sending-push-notifications-via-firebase
class MaestraFirebaseMessagingService : FirebaseMessagingService() {
    override fun onNewToken(token: String) {
        Maestra.updatePushToken(applicationContext, token, MaestraFirebase)
    }

    override fun onMessageReceived(remoteMessage: RemoteMessage) {

        val channelId = "default_channgel_id"
        val channelName = "default_channel_name"
        val channelDescription = "default_channel_description"
        val pushSmallIcon = R.mipmap.ic_launcher

        // The method returns a boolean to allow for a fallback in handling push notifications
        val messageWasHandled = Maestra.handleRemoteMessage(
            context = applicationContext,
            message = remoteMessage,
            activities = mapOf(),
            channelId = channelId,
            channelName = channelName,
            pushSmallIcon = pushSmallIcon,
            defaultActivity = MainActivity::class.java,
            channelDescription = channelDescription
        )

        // https://developers.maestra.io/docs/android-sdk-methods#converttomaestraremotemessage
        val maestraMessage = MaestraFirebase.convertToMaestraRemoteMessage(remoteMessage)
        if (maestraMessage != null) {
            val app = applicationContext as MainApplication
            app.saveNotification(maestraMessage)
        }

        // If the push notification was not from Maestra or contains incorrect data, a fallback can be implemented for its handling
        if (!messageWasHandled) {
            Log.d("PushNotification", "Received an unsupported or incorrect push notification.")
        }
    }
}
