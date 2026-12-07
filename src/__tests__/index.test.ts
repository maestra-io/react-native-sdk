import { Platform } from 'react-native'

import { CUSTOMER_ID_KEY } from '../__fixtures__/wireProtocol'
import { LogLevel } from '../LogLevel'

jest.mock('react-native', () => {
  const actualReactNative = jest.requireActual('react-native')
  const wire = jest.requireActual('../__fixtures__/wireProtocol')

  actualReactNative.NativeModules.MaestraSdk = {
    initialize: jest.fn(
      (payloadString: string) =>
        new Promise(async (resolve, reject) => {
          if (payloadString && typeof payloadString === 'string') {
            try {
              const paylaod = JSON.parse(payloadString)

              if (!paylaod.domain || !paylaod.endpointId) {
                reject(new Error('Error'))
              } else {
                resolve(true)
              }
            } catch (error) {
              reject(error)
            }
            resolve(true)
          } else {
            reject(new Error('Error'))
          }
        })
    ),
    getDeviceUUID: jest.fn(
      () =>
        new Promise((resolve) => {
          resolve('UUID')
        })
    ),
    getAPNSToken: jest.fn(
      () =>
        new Promise((resolve) => {
          resolve('APNS')
        })
    ),
    getFMSToken: jest.fn(
      () =>
        new Promise((resolve) => {
          resolve('FMS')
        })
    ),
    getTokens: jest.fn(
      () =>
        new Promise((resolve) => {
          resolve('Tokens')
        })
    ),
    updateAPNSToken: jest.fn(
      (payloadString: string) =>
        new Promise((resolve, reject) => {
          if (payloadString && typeof payloadString === 'string') {
            resolve(true)
          } else {
            reject(new Error('Error'))
          }
        })
    ),
    updateFMSToken: jest.fn(
      (payloadString: string) =>
        new Promise((resolve, reject) => {
          if (payloadString && typeof payloadString === 'string') {
            resolve(true)
          } else {
            reject(new Error('Error'))
          }
        })
    ),
    executeAsyncOperation: jest.fn(
      (operationSystemName: string, operationBodyString: string) =>
        new Promise((resolve, reject) => {
          if (operationSystemName && typeof operationSystemName === 'string' && operationSystemName.length > 0 && operationBodyString && typeof operationBodyString === 'string' && operationBodyString.length > 0) {
            resolve(true)
          } else {
            reject(new Error('Error'))
          }
        })
    ),
    executeSyncOperation: jest.fn(
      (operationSystemName: string, operationBodyString: string) =>
        new Promise((resolve, reject) => {
          if (operationSystemName && typeof operationSystemName === 'string' && operationBodyString && typeof operationBodyString === 'string') {
            if (operationSystemName !== 'personalReco.sync') {
              resolve(
                JSON.stringify({
                  type: 'MaestraError',
                  data: {
                    status: 'ProtocolError',
                    errorMessage: 'Operation WrongOperationName.sync not found',
                    errorId: 'fb6f5556-7e88-415f-950f-5d483bc0f3d1',
                    httpStatusCode: 400,
                  },
                })
              )
            } else if (operationBodyString !== JSON.stringify({ recommendation: { limit: '10' } })) {
              resolve(
                JSON.stringify({
                  type: 'MaestraError',
                  data: {
                    status: 'ProtocolError',
                    errorMessage: '/recommendation/limit: "ururu" is not a valid integer. The field must contain an integer not exceeding 2147483647.',
                    errorId: 'afa03759-52e8-43b7-83ad-ad7b48d559f3',
                    httpStatusCode: 400,
                  },
                })
              )
            } else {
              resolve(
                JSON.stringify({
                  status: 'Success',
                  recommendations: [
                    {
                      ids: {
                        [wire.CUSTOMER_ID_KEY]: 1528,
                        website: '4733',
                      },
                      productGroup: {
                        ids: {
                          website: '3063',
                        },
                      },
                      name: 'NikeCourt Advantage RF',
                      description: "Made from sweat-wicking fabric, the NikeCourt Advantage RF Men's Tennis Polo helps keep you cool and dry when the match heats up.",
                      displayName: 'NikeCourt Advantage RF',
                      url: 'https://demoshop.example.com/catalog/men/t-shirts/3063/?oid=4733&r1=example&r2=',
                      pictureUrl: 'https://demoshop.example.com/upload/iblock/462/4622e4f88b4fe73063404f01aac9c4b0.jpg',
                      price: 1275.0,
                      oldPrice: 2550.0,
                      category: 'T-shirts',
                    },
                  ],
                })
              )
            }
          } else {
            reject(new Error('Error'))
          }
        })
    ),
    writeNativeLog: jest.fn(
      () =>
        new Promise((resolve) => {
          resolve(true)
        })
    ),
    setAdvertisingIdentifier: jest.fn(),
  }

  actualReactNative.NativeModules.MaestraJsDelivery = {
    addListener: jest.fn(),
    supportedEvents: jest.fn(() => ['pushNotificationClicked']),
    startObserving: jest.fn(),
    stopObserving: jest.fn(),
  }

  return actualReactNative
})

describe('Testing Maestra RN SDK', () => {
  const initializationData = {
    domain: 'api.maestra.io',
    endpointId: Platform.OS === 'ios' ? 'pushok-rn-ios-sandbox' : 'pushok-rn-android-sandbox',
    subscribeCustomerIfCreated: true,
    shouldCreateCustomer: true,
    previousInstallId: '',
    previousUuid: '',
  }
  const asyncOperationSystemName = 'setProductList'
  const asyncOperationBody = {
    productList: [
      {
        count: 10,
        pricePerItem: 1,
        product: {
          ids: {
            website: 'test-1',
          },
        },
      },
      {
        count: 2,
        pricePerItem: 4,
        productGroup: {
          ids: {
            website: 'test-group-1',
          },
        },
      },
    ],
  }
  const asyncOperationBodyString = JSON.stringify(asyncOperationBody)
  const syncOperationSystemName = 'personalReco.sync'
  const syncOperationBody = {
    recommendation: {
      limit: '10',
    },
  }
  const syncOperationBodyString = JSON.stringify(syncOperationBody)

  describe('Testing Maestra RN SDK native methods', () => {
    const {
      NativeModules: { MaestraSdk },
    } = require('react-native')

    describe('Testing initialize method', () => {
      it('throws errors when no paylaod passed or payload is not a JSON string', async () => {
        expect.assertions(3)

        await expect(MaestraSdk.initialize()).rejects.toThrow('Error')
        await expect(MaestraSdk.initialize(123)).rejects.toThrow('Error')
        await expect(MaestraSdk.initialize('notJSONString')).rejects.toThrow('Unexpected token')
      })

      it('throws error when no valid payload data was passed', async () => {
        expect.assertions(1)

        const notValidInitializationData = {
          ...initializationData,
          domain: '',
        }

        await expect(MaestraSdk.initialize(notValidInitializationData)).rejects.toThrow('Error')
      })

      it('resolves successfully with string payload passed', async () => {
        expect.assertions(1)

        const payloadString = JSON.stringify(initializationData)

        await expect(MaestraSdk.initialize(payloadString)).resolves.toBeTruthy()
      })
    })

    describe('Testing getDeviceUUID method', () => {
      it('resolves successfully with string payload', async () => {
        expect.assertions(1)

        await expect(MaestraSdk.getDeviceUUID()).resolves.toEqual('UUID')
      })
    })

    describe('Testing getAPNSToken method', () => {
      it('resolves successfully with string payload', async () => {
        expect.assertions(1)

        await expect(MaestraSdk.getAPNSToken()).resolves.toEqual('APNS')
      })
    })

    describe('Testing getFMSToken method', () => {
      it('resolves successfully with string payload', async () => {
        expect.assertions(1)

        await expect(MaestraSdk.getFMSToken()).resolves.toEqual('FMS')
      })
    })

    describe('Testing updateAPNSToken method', () => {
      it('throws error when no paylaod passed', async () => {
        expect.assertions(1)

        await expect(MaestraSdk.updateAPNSToken()).rejects.toThrow('Error')
      })

      it('throws error when non string payload passed', async () => {
        expect.assertions(1)

        const wrongPaylaod = {
          one: 'one',
          two: 'two',
        }

        await expect(MaestraSdk.updateAPNSToken(wrongPaylaod)).rejects.toThrow('Error')
      })

      it('resolves successfully with string payload passed', async () => {
        expect.assertions(1)

        const payloadString = 'NewFMSToken'

        await expect(MaestraSdk.updateAPNSToken(payloadString)).resolves.toBeTruthy()
      })
    })

    describe('Testing updateFMSToken method', () => {
      it('throws error when no paylaod passed', async () => {
        expect.assertions(1)

        await expect(MaestraSdk.updateFMSToken()).rejects.toThrow('Error')
      })

      it('throws error when non string payload passed', async () => {
        expect.assertions(1)

        const wrongPaylaod = {
          one: 'one',
          two: 'two',
        }

        await expect(MaestraSdk.updateFMSToken(wrongPaylaod)).rejects.toThrow('Error')
      })

      it('resolves successfully with string payload passed', async () => {
        expect.assertions(1)

        const payloadString = 'NewFMSToken'

        await expect(MaestraSdk.updateFMSToken(payloadString)).resolves.toBeTruthy()
      })
    })

    describe('Testing executeAsyncOperation method', () => {
      it('throws error when no payload passed', async () => {
        expect.assertions(2)

        await expect(MaestraSdk.executeAsyncOperation('', asyncOperationBodyString)).rejects.toThrow('Error')

        await expect(MaestraSdk.executeAsyncOperation(asyncOperationSystemName, '')).rejects.toThrow('Error')
      })

      it('throws error when non string payload passed', async () => {
        expect.assertions(2)

        await expect(MaestraSdk.executeAsyncOperation(123, asyncOperationBodyString)).rejects.toThrow('Error')

        await expect(MaestraSdk.executeAsyncOperation(asyncOperationSystemName, 123)).rejects.toThrow('Error')
      })

      it('resolves successfully with string payload passed', async () => {
        expect.assertions(1)

        await expect(MaestraSdk.executeAsyncOperation(asyncOperationSystemName, asyncOperationBodyString)).resolves.toBeTruthy()
      })
    })

    describe('Testing executeSyncOperation method', () => {
      it('throws error when no payload passed', async () => {
        expect.assertions(2)

        await expect(MaestraSdk.executeSyncOperation('', syncOperationBodyString)).rejects.toThrow('Error')

        await expect(MaestraSdk.executeSyncOperation(syncOperationSystemName, '')).rejects.toThrow('Error')
      })

      it('throws error when non string payload passed', async () => {
        expect.assertions(2)

        await expect(MaestraSdk.executeSyncOperation(123, syncOperationBodyString)).rejects.toThrow('Error')

        await expect(MaestraSdk.executeSyncOperation(syncOperationSystemName, 123)).rejects.toThrow('Error')
      })

      it('resolves with ProtocolError with wrong operation name', async () => {
        expect.assertions(1)

        await expect(MaestraSdk.executeSyncOperation('WrongOperationName', syncOperationBodyString)).resolves.toBe(
          JSON.stringify({
            type: 'MaestraError',
            data: {
              status: 'ProtocolError',
              errorMessage: 'Operation WrongOperationName.sync not found',
              errorId: 'fb6f5556-7e88-415f-950f-5d483bc0f3d1',
              httpStatusCode: 400,
            },
          })
        )
      })

      it('resolves with ProtocolError with wrong operation body parameter', async () => {
        expect.assertions(1)

        await expect(
          MaestraSdk.executeSyncOperation(
            syncOperationSystemName,
            JSON.stringify({
              ...syncOperationBody,
              recommendation: {
                limit: 'wrongValue',
              },
            })
          )
        ).resolves.toBe(
          JSON.stringify({
            type: 'MaestraError',
            data: {
              status: 'ProtocolError',
              errorMessage: '/recommendation/limit: "ururu" is not a valid integer. The field must contain an integer not exceeding 2147483647.',
              errorId: 'afa03759-52e8-43b7-83ad-ad7b48d559f3',
              httpStatusCode: 400,
            },
          })
        )
      })

      it('resolves successfully with string payload passed', async () => {
        expect.assertions(1)

        await expect(MaestraSdk.executeSyncOperation(syncOperationSystemName, syncOperationBodyString)).resolves.toBe(
          JSON.stringify({
            status: 'Success',
            recommendations: [
              {
                ids: {
                  [CUSTOMER_ID_KEY]: 1528,
                  website: '4733',
                },
                productGroup: {
                  ids: {
                    website: '3063',
                  },
                },
                name: 'NikeCourt Advantage RF',
                description: "Made from sweat-wicking fabric, the NikeCourt Advantage RF Men's Tennis Polo helps keep you cool and dry when the match heats up.",
                displayName: 'NikeCourt Advantage RF',
                url: 'https://demoshop.example.com/catalog/men/t-shirts/3063/?oid=4733&r1=example&r2=',
                pictureUrl: 'https://demoshop.example.com/upload/iblock/462/4622e4f88b4fe73063404f01aac9c4b0.jpg',
                price: 1275.0,
                oldPrice: 2550.0,
                category: 'T-shirts',
              },
            ],
          })
        )
      })
    })
  })

  describe('Testing Maestra RN SDK public interface', () => {
    beforeEach(() => {
      jest.resetModules()
    })

    it('initialized param returns actual state', async () => {
      const MaestraSdk = require('../index').default

      expect.assertions(2)

      expect(MaestraSdk.initialized).toBeFalsy()

      await MaestraSdk.initialize(initializationData)

      expect(MaestraSdk.initialized).toBeTruthy()
    })

    it('subscribedForPushClickedEvent param returns actual state', () => {
      const MaestraSdk = require('../index').default

      expect(MaestraSdk.subscribedForPushClickedEvent).toBeFalsy()

      MaestraSdk.onPushClickReceived(() => {})

      expect(MaestraSdk.subscribedForPushClickedEvent).toBeTruthy()
    })

    it('initialize method resolves successfully', async () => {
      const MaestraSdk = require('../index').default

      expect.assertions(3)

      expect(MaestraSdk.initialized).toBeFalsy()

      await expect(MaestraSdk.initialize(initializationData)).resolves.toBeUndefined()

      expect(MaestraSdk.initialized).toBeTruthy()
    })

    it('initialize passes operationsDomain to native when provided', async () => {
      const {
        NativeModules: { MaestraSdk: MaestraSdkNative },
      } = require('react-native')
      const MaestraSdk = require('../index').default

      expect.assertions(1)

      await MaestraSdk.initialize({
        ...initializationData,
        operationsDomain: 'anonymizer.example.com',
      })

      const calledWith = (MaestraSdkNative.initialize as jest.Mock).mock.calls.slice(-1)[0][0]
      expect(JSON.parse(calledWith)).toMatchObject({ operationsDomain: 'anonymizer.example.com' })
    })

    it('initialize does not include operationsDomain in payload when not provided', async () => {
      const {
        NativeModules: { MaestraSdk: MaestraSdkNative },
      } = require('react-native')
      const MaestraSdk = require('../index').default

      expect.assertions(1)

      await MaestraSdk.initialize(initializationData)

      const calledWith = (MaestraSdkNative.initialize as jest.Mock).mock.calls.slice(-1)[0][0]
      expect(JSON.parse(calledWith)).not.toHaveProperty('operationsDomain')
    })

    it('initialize does not include operationsDomain in payload when passed as empty string', async () => {
      const {
        NativeModules: { MaestraSdk: MaestraSdkNative },
      } = require('react-native')
      const MaestraSdk = require('../index').default

      expect.assertions(1)

      await MaestraSdk.initialize({
        ...initializationData,
        operationsDomain: '',
      })

      const calledWith = (MaestraSdkNative.initialize as jest.Mock).mock.calls.slice(-1)[0][0]
      expect(JSON.parse(calledWith)).not.toHaveProperty('operationsDomain')
    })

    it('initialize passes shouldIncludeVersionCode to native when provided', async () => {
      const {
        NativeModules: { MaestraSdk: MaestraSdkNative },
      } = require('react-native')
      const MaestraSdk = require('../index').default

      expect.assertions(1)

      await MaestraSdk.initialize({
        ...initializationData,
        shouldIncludeVersionCode: false,
      })

      const calledWith = (MaestraSdkNative.initialize as jest.Mock).mock.calls.slice(-1)[0][0]
      expect(JSON.parse(calledWith)).toMatchObject({ shouldIncludeVersionCode: false })
    })

    it('initialize does not include shouldIncludeVersionCode in payload when not provided', async () => {
      const {
        NativeModules: { MaestraSdk: MaestraSdkNative },
      } = require('react-native')
      const MaestraSdk = require('../index').default

      expect.assertions(1)

      await MaestraSdk.initialize(initializationData)

      const calledWith = (MaestraSdkNative.initialize as jest.Mock).mock.calls.slice(-1)[0][0]
      expect(JSON.parse(calledWith)).not.toHaveProperty('shouldIncludeVersionCode')
    })

    it('initialize passes disableTrackingIds true to native', async () => {
      const {
        NativeModules: { MaestraSdk: MaestraSdkNative },
      } = require('react-native')
      const MaestraSdk = require('../index').default

      expect.assertions(1)

      await MaestraSdk.initialize({
        ...initializationData,
        disableTrackingIds: true,
      })

      const calledWith = (MaestraSdkNative.initialize as jest.Mock).mock.calls.slice(-1)[0][0]
      expect(JSON.parse(calledWith)).toMatchObject({ disableTrackingIds: true })
    })

    it('initialize passes disableTrackingIds false to native', async () => {
      const {
        NativeModules: { MaestraSdk: MaestraSdkNative },
      } = require('react-native')
      const MaestraSdk = require('../index').default

      expect.assertions(1)

      await MaestraSdk.initialize({
        ...initializationData,
        disableTrackingIds: false,
      })

      const calledWith = (MaestraSdkNative.initialize as jest.Mock).mock.calls.slice(-1)[0][0]
      expect(JSON.parse(calledWith)).toMatchObject({ disableTrackingIds: false })
    })

    it('initialize does not include disableTrackingIds in payload when not provided', async () => {
      const {
        NativeModules: { MaestraSdk: MaestraSdkNative },
      } = require('react-native')
      const MaestraSdk = require('../index').default

      expect.assertions(1)

      await MaestraSdk.initialize(initializationData)

      const calledWith = (MaestraSdkNative.initialize as jest.Mock).mock.calls.slice(-1)[0][0]
      expect(JSON.parse(calledWith)).not.toHaveProperty('disableTrackingIds')
    })

    describe('setAdvertisingIdentifier', () => {
      const idfa = 'EA7583CD-A667-48BC-B806-42ECB2B48606'

      const load = (os: 'ios' | 'android') => {
        const reactNative = require('react-native')
        reactNative.Platform.OS = os
        const native = reactNative.NativeModules.MaestraSdk
        const setIdentifier = native.setAdvertisingIdentifier as jest.Mock
        const initialize = native.initialize as jest.Mock
        setIdentifier.mockClear()
        initialize.mockClear()
        return { MaestraSdk: require('../index').default, setIdentifier, initialize }
      }

      it('passes the identifier to native on iOS', async () => {
        const { MaestraSdk, setIdentifier } = load('ios')

        await MaestraSdk.initialize(initializationData)
        MaestraSdk.setAdvertisingIdentifier(idfa)

        expect(setIdentifier.mock.calls).toEqual([[idfa]])
      })

      it('passes null to native when disableTrackingIds is true', async () => {
        const { MaestraSdk, setIdentifier } = load('ios')

        await MaestraSdk.initialize({ ...initializationData, disableTrackingIds: true })
        setIdentifier.mockClear()
        MaestraSdk.setAdvertisingIdentifier(idfa)

        expect(setIdentifier.mock.calls).toEqual([[null]])
      })

      it('holds an identifier set before initialize until disableTrackingIds is known', async () => {
        const { MaestraSdk, setIdentifier } = load('ios')

        MaestraSdk.setAdvertisingIdentifier(idfa)
        expect(setIdentifier).not.toHaveBeenCalled()

        await MaestraSdk.initialize({ ...initializationData, disableTrackingIds: true })

        expect(setIdentifier.mock.calls).toEqual([[null]])
      })

      it('passes an identifier held before initialize to native before the native initialization', async () => {
        const { MaestraSdk, setIdentifier, initialize } = load('ios')

        MaestraSdk.setAdvertisingIdentifier(idfa)
        await MaestraSdk.initialize(initializationData)

        expect(setIdentifier.mock.calls).toEqual([[idfa]])
        expect(setIdentifier.mock.invocationCallOrder[0]).toBeLessThan(initialize.mock.invocationCallOrder[0])
      })

      it('passes only the last value set before initialize, so a withdrawn consent reaches native as null', async () => {
        const { MaestraSdk, setIdentifier } = load('ios')

        MaestraSdk.setAdvertisingIdentifier(idfa)
        MaestraSdk.setAdvertisingIdentifier(null)
        await MaestraSdk.initialize(initializationData)

        expect(setIdentifier.mock.calls).toEqual([[null]])
      })

      it('ignores a malformed identifier set before initialize, so a held valid one still reaches native', async () => {
        const { MaestraSdk, setIdentifier } = load('ios')

        MaestraSdk.setAdvertisingIdentifier(idfa)
        MaestraSdk.setAdvertisingIdentifier('invalid')
        await MaestraSdk.initialize(initializationData)

        expect(setIdentifier.mock.calls).toEqual([[idfa]])
      })

      it('passes an identifier set while initialize is in flight', async () => {
        const { MaestraSdk, setIdentifier } = load('ios')

        const initializing = MaestraSdk.initialize(initializationData)
        MaestraSdk.setAdvertisingIdentifier(idfa)
        await initializing

        expect(setIdentifier.mock.calls).toEqual([[idfa]])
      })

      it('initialize with disableTrackingIds clears the identifier in native before the native initialization', async () => {
        const { MaestraSdk, setIdentifier, initialize } = load('ios')

        await MaestraSdk.initialize({ ...initializationData, disableTrackingIds: true })

        expect(setIdentifier.mock.calls).toEqual([[null]])
        expect(setIdentifier.mock.invocationCallOrder[0]).toBeLessThan(initialize.mock.invocationCallOrder[0])
      })

      it('initialize with disableTrackingIds still initializes when the native module has no setter', async () => {
        const { MaestraSdk, setIdentifier, initialize } = load('ios')
        const native = require('react-native').NativeModules.MaestraSdk
        delete native.setAdvertisingIdentifier

        try {
          await MaestraSdk.initialize({ ...initializationData, disableTrackingIds: true })

          expect(initialize).toHaveBeenCalledTimes(1)
        } finally {
          native.setAdvertisingIdentifier = setIdentifier
        }
      })

      it('never reaches native on Android', async () => {
        const { MaestraSdk, setIdentifier } = load('android')

        await MaestraSdk.initialize({ ...initializationData, disableTrackingIds: true })
        MaestraSdk.setAdvertisingIdentifier(idfa)

        expect(setIdentifier).not.toHaveBeenCalled()
      })
    })

    it('getDeviceUUID method works correctly', async () => {
      const MaestraSdk = require('../index').default

      expect.assertions(1)

      MaestraSdk.getDeviceUUID((uuid: string) => {
        expect(uuid).toEqual('UUID')
      })

      await MaestraSdk.initialize(initializationData)
    })

    it('getToken method works correctly', async () => {
      const MaestraSdk = require('../index').default
      await MaestraSdk.initialize(initializationData)

      expect.assertions(2)

      MaestraSdk.getToken((token: string) => {
        expect(token).toEqual('APNS')
      })

      Platform.OS = 'android'

      MaestraSdk.getToken((token: string) => {
        expect(token).toEqual('FMS')
      })
    })

    it('getTokens method works correctly', async () => {
      const MaestraSdk = require('../index').default
      await MaestraSdk.initialize(initializationData)

      expect.assertions(2)

      MaestraSdk.getTokens((token: string) => {
        expect(token).toEqual('Tokens')
      })

      Platform.OS = 'android'

      MaestraSdk.getTokens((token: string) => {
        expect(token).toEqual('Tokens')
      })
    })

    it('updateToken method resolves successfully', async () => {
      const MaestraSdk = require('../index').default

      expect.assertions(1)

      await expect(MaestraSdk.updateToken('newToken')).resolves.toBeUndefined()
    })

    it('updateToken passes the APNs token string to native unchanged on iOS', async () => {
      const MaestraSdk = require('../index').default
      const ReactNative = require('react-native')
      ReactNative.Platform.OS = 'ios'
      const apnsToken = '0123456789abcdef0123456789ABCDEF0123456789abcdef0123456789abcdef'

      await MaestraSdk.updateToken(apnsToken)

      expect(ReactNative.NativeModules.MaestraSdk.updateAPNSToken).toHaveBeenLastCalledWith(apnsToken)
    })

    it('onPushClickReceived method works correctly', () => {
      const MaestraSdk = require('../index').default

      expect.assertions(2)

      expect(MaestraSdk.subscribedForPushClickedEvent).toBeFalsy()

      MaestraSdk.onPushClickReceived(() => {})

      expect(MaestraSdk.subscribedForPushClickedEvent).toBeTruthy()
    })

    it('executeAsyncOperation method works correctly', () => {
      const MaestraSdk = require('../index').default

      expect.assertions(1)

      expect(
        MaestraSdk.executeAsyncOperation({
          operationSystemName: asyncOperationSystemName,
          operationBody: asyncOperationBody,
        })
      ).toBeUndefined()
    })

    it('executeSyncOperation method works correctly', async () => {
      const MaestraSdk = require('../index').default

      expect.assertions(3)

      let successResponse = null
      let errorResponse = null

      expect(
        MaestraSdk.executeSyncOperation({
          operationSystemName: syncOperationSystemName,
          operationBody: syncOperationBody,
          onSuccess: (data: any) => {
            successResponse = data
          },
          onError: (error: any) => {
            errorResponse = error
          },
        })
      ).toBeUndefined()

      await new Promise((resolve) => setTimeout(resolve, 10))

      expect(successResponse).toStrictEqual({
        status: 'Success',
        recommendations: [
          {
            ids: {
              [CUSTOMER_ID_KEY]: 1528,
              website: '4733',
            },
            productGroup: {
              ids: {
                website: '3063',
              },
            },
            name: 'NikeCourt Advantage RF',
            description: "Made from sweat-wicking fabric, the NikeCourt Advantage RF Men's Tennis Polo helps keep you cool and dry when the match heats up.",
            displayName: 'NikeCourt Advantage RF',
            url: 'https://demoshop.example.com/catalog/men/t-shirts/3063/?oid=4733&r1=example&r2=',
            pictureUrl: 'https://demoshop.example.com/upload/iblock/462/4622e4f88b4fe73063404f01aac9c4b0.jpg',
            price: 1275.0,
            oldPrice: 2550.0,
            category: 'T-shirts',
          },
        ],
      })

      expect(errorResponse).toBeNull()
    })

    it('executeSyncOperation logs instead of throwing when an error arrives without onError', async () => {
      const MaestraSdk = require('../index').default
      const { NativeModules } = require('react-native')
      NativeModules.MaestraSdk.writeNativeLog.mockClear()

      const onSuccess = jest.fn()

      MaestraSdk.executeSyncOperation({
        operationSystemName: 'WrongOperationName',
        operationBody: syncOperationBody,
        onSuccess,
      })

      await new Promise((resolve) => setTimeout(resolve, 10))

      expect(onSuccess).not.toHaveBeenCalled()
      expect(NativeModules.MaestraSdk.writeNativeLog).toHaveBeenCalledWith(expect.stringContaining('onError is not set'), LogLevel.ERROR)
    })

    it('executeSyncOperation routes a native rejection to onError', async () => {
      const MaestraSdk = require('../index').default
      const { NativeModules } = require('react-native')
      NativeModules.MaestraSdk.executeSyncOperation.mockImplementationOnce(() => Promise.reject(new Error('Bridge failure')))

      const onSuccess = jest.fn()
      const onError = jest.fn()

      MaestraSdk.executeSyncOperation({
        operationSystemName: syncOperationSystemName,
        operationBody: syncOperationBody,
        onSuccess,
        onError,
      })

      await new Promise((resolve) => setTimeout(resolve, 10))

      expect(onSuccess).not.toHaveBeenCalled()
      expect(onError).toHaveBeenCalledWith({
        type: 'InternalError',
        data: { errorName: 'Error', errorMessage: 'Bridge failure' },
      })
    })

    it('executeSyncOperation does not leave a native rejection unhandled without onError', async () => {
      const MaestraSdk = require('../index').default
      const { NativeModules } = require('react-native')
      NativeModules.MaestraSdk.executeSyncOperation.mockImplementationOnce(() => Promise.reject(new Error('Bridge failure')))
      NativeModules.MaestraSdk.writeNativeLog.mockClear()

      MaestraSdk.executeSyncOperation({
        operationSystemName: syncOperationSystemName,
        operationBody: syncOperationBody,
        onSuccess: jest.fn(),
      })

      await new Promise((resolve) => setTimeout(resolve, 10))

      expect(NativeModules.MaestraSdk.writeNativeLog).toHaveBeenCalledWith(expect.stringContaining('Bridge failure'), LogLevel.ERROR)
    })
  })
})
