/** Parsed value of the JSON string `getTokens` passes to its callback. A key is missing until its token is known. */
export type PushTokens = {
  /** Firebase Cloud Messaging token, Android only. */
  FCM?: string
  /** APNs device token, iOS only. */
  APNS?: string
}
