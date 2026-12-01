import { readFileSync } from 'fs'
import { join } from 'path'

jest.mock('react-native', () => {
  const actualReactNative = jest.requireActual('react-native')

  actualReactNative.NativeModules.MaestraSdk = {
    initialize: jest.fn(() => Promise.resolve(true)),
    executeSyncOperation: jest.fn(),
    onPushClickedIsRegistered: jest.fn(),
    writeNativeLog: jest.fn(() => Promise.resolve(true)),
  }

  actualReactNative.NativeModules.MaestraJsDelivery = {
    addListener: jest.fn(),
    removeListeners: jest.fn(),
  }

  return actualReactNative
})

const readSource = (...segments: string[]) => readFileSync(join(__dirname, '..', '..', ...segments), 'utf8')

const ANDROID_SOURCES = ['android', 'src', 'main', 'java', 'io', 'maestra', 'rn_sdk']

const packageJson = JSON.parse(readSource('package.json'))

describe('JS side of the bridge', () => {
  const { NativeModules } = require('react-native')
  const MaestraSdk = require('../index').default

  const runSyncOperation = async (nativeResponse: object) => {
    NativeModules.MaestraSdk.executeSyncOperation.mockReturnValueOnce(Promise.resolve(JSON.stringify(nativeResponse)))
    const onSuccess = jest.fn()
    const onError = jest.fn()

    MaestraSdk.executeSyncOperation({ operationSystemName: 'operation.sync', operationBody: {}, onSuccess, onError })
    await new Promise((resolve) => setTimeout(resolve, 0))

    return { onSuccess, onError }
  }

  it('calls the MaestraSdk native module', async () => {
    await MaestraSdk.initialize({ domain: 'api.maestra.io', endpointId: 'endpoint' })

    expect(NativeModules.MaestraSdk.initialize).toHaveBeenCalledWith(JSON.stringify({ domain: 'api.maestra.io', endpointId: 'endpoint' }))
  })

  it('listens for push clicks on the MaestraJsDelivery emitter', () => {
    MaestraSdk.onPushClickReceived(() => {})

    expect(NativeModules.MaestraJsDelivery.addListener).toHaveBeenCalledWith('pushNotificationClicked')

    MaestraSdk.removeOnPushClickReceived()
  })

  it.each(['MaestraError', 'NetworkError', 'InternalError'])('routes a %s from native code to onError', async (type) => {
    const error = { type, data: { errorMessage: 'failed' } }

    const { onSuccess, onError } = await runSyncOperation(error)

    expect(onError).toHaveBeenCalledWith(error)
    expect(onSuccess).not.toHaveBeenCalled()
  })

  it('routes a backend response to onSuccess', async () => {
    const response = { status: 'Success' }

    const { onSuccess, onError } = await runSyncOperation(response)

    expect(onSuccess).toHaveBeenCalledWith(response)
    expect(onError).not.toHaveBeenCalled()
  })
})

describe('native side of the bridge', () => {
  it('registers the module as MaestraSdk on both platforms', () => {
    expect(readSource(...ANDROID_SOURCES, 'MaestraSdkModule.kt')).toMatch(/override fun getName\(\): String \{\s*return "MaestraSdk"/)
    expect(readSource('ios', 'MaestraSdk.m')).toContain('RCT_EXTERN_MODULE(MaestraSdk, NSObject)')
    expect(readSource('ios', 'MaestraSdk.swift')).toContain('@objc(MaestraSdk)')
  })

  it('exports the iOS event emitter as MaestraJsDelivery with the events JS listens to', () => {
    const source = readSource('ios', 'MaestraJsDelivery.m')

    expect(source).toContain('@implementation MaestraJsDelivery')
    expect(source).toContain('RCT_EXPORT_MODULE();')
    expect(source).toContain('@[@"pushNotificationClicked", @"Click", @"Dismiss"]')
  })

  it('exposes the notification tap bridge the iOS SDK looks up by name', () => {
    const source = readSource('ios', 'MaestraJsDeliveryBridge.swift')

    expect(source).toContain('@objc(MaestraJsDeliveryBridge)')
    expect(source).toMatch(/@objc public static func emit\(_ response: UNNotificationResponse\)/)
  })

  it('emits push clicks on Android under the event name JS listens to', () => {
    expect(readSource(...ANDROID_SOURCES, 'MaestraJsDelivery.kt')).toContain('sendEvent("pushNotificationClicked", bundle)')
  })

  it('reads the manifest keys the Android SDK modules declare', () => {
    expect(readSource(...ANDROID_SOURCES, 'MaestraSdkInitProvider.kt')).toContain('AUTO_INIT_ENABLED_KEY = "io.maestra.sdk.AUTO_INIT_ENABLED"')
    expect(readSource(...ANDROID_SOURCES, 'MaestraPushServicesDiscovery.kt')).toContain('FIREBASE_PROVIDER_KEY = "io.maestra.push.provider.firebase"')
  })

  it('discovers only the Firebase push provider and reports only its token on Android', () => {
    const discovery = readSource(...ANDROID_SOURCES, 'MaestraPushServicesDiscovery.kt')
    const module = readSource(...ANDROID_SOURCES, 'MaestraSdkModule.kt')

    expect(discovery).toContain('.filter { it == FIREBASE_PROVIDER_KEY }')
    expect(module).toContain('const val FIREBASE_TOKEN_KEY = "FCM"')
    expect(module).toContain('promise.resolve(firebaseTokenOnly(tokens))')
  })

  it('names the embedded block view the same in the codegen spec and on both platforms', () => {
    expect(readSource('src', 'MaestraEmbeddedBlockNativeComponent.ts')).toContain("codegenNativeComponent<NativeProps>('MaestraEmbeddedBlockView')")
    expect(readSource(...ANDROID_SOURCES, 'embedded', 'MaestraEmbeddedBlockViewManager.kt')).toContain('const val NAME = "MaestraEmbeddedBlockView"')
    expect(packageJson.codegenConfig.ios.componentProvider).toEqual({ MaestraEmbeddedBlockView: 'MaestraEmbeddedBlockViewComponentView' })

    const iosView = readSource('ios', 'EmbeddedBlock', 'MaestraEmbeddedBlockView.mm')
    expect(iosView).toContain('@interface MaestraEmbeddedBlockViewComponentView')
    expect(iosView).toContain('Class<RCTComponentViewProtocol> MaestraEmbeddedBlockViewCls(void)')
    expect(iosView).toContain('@interface MaestraEmbeddedBlockViewManager : RCTViewManager')
  })

  it('includes the codegen output under the spec name from package.json', () => {
    const specName = packageJson.codegenConfig.name

    expect(specName).toBe('MaestraSdkSpec')
    expect(readSource('ios', 'EmbeddedBlock', 'MaestraEmbeddedBlockView.mm')).toContain(`#import <react/renderer/components/${specName}/ComponentDescriptors.h>`)
    expect(packageJson.codegenConfig.android.javaPackageName).toBe('io.maestra.rn_sdk')
  })

  it('ships the podspec under the pod name the Swift header is imported by', () => {
    expect(packageJson.files).toContain('MaestraSdk.podspec')
    expect(readSource('MaestraSdk.podspec')).toContain('s.name         = "MaestraSdk"')
    expect(readSource('ios', 'EmbeddedBlock', 'MaestraEmbeddedBlockView.mm')).toContain('#import <MaestraSdk/MaestraSdk-Swift.h>')
  })
})
