export type InitializationData = {
  domain: string
  endpointId: string
  subscribeCustomerIfCreated?: boolean
  shouldCreateCustomer?: boolean
  previousInstallId?: string
  previousUuid?: string
  operationsDomain?: string
  /**
   * Android only, ignored on iOS. Specifies whether the app versionCode is included
   * in the app version reported to Maestra. When false, only versionName is reported.
   * Default value is true.
   */
  shouldIncludeVersionCode?: boolean
  /**
   * Turns off collection of the device tracking identifier
   * (GAID from Google Mobile Services) that the SDK otherwise reports to Maestra together with
   * the application events. Pass true to stop the collection.
   * On iOS, true stops setAdvertisingIdentifier from passing the IDFA and clears the one passed earlier.
   * On Android this is the only supported way to
   * opt out: removing the AD_ID permission affects the whole app. The SDK never requests a runtime
   * permission for it. The value is applied on every initialization, so it
   * can be turned on or off in a later app version. A changed value takes effect once initialize
   * has run in that version; native work started earlier (push services set up at app start,
   * background token refresh) still uses the previous value.
   * Default value is false (the identifier is collected).
   */
  disableTrackingIds?: boolean
}
