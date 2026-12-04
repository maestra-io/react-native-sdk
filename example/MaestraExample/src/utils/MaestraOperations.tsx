import MaestraSdk, { LogLevel } from 'maestra-sdk'
import { Snackbar } from 'react-native-snackbar'
import { Alert } from 'react-native'

// Define the operation names
const asyncViewProductOperationName = 'viewProduct'
const syncRecoOperationName = 'categoryReco.sync'
const asyncOperationNCOpenName = 'mobileapp.NCOpen'
const asyncOperationNCPushOpenName = 'mobileapp.NCPushOpen'

// Async operation request body
const requestProductOperationBodyAsync = {
  viewProduct: {
    productGroup: {
      ids: {
        website: 'test-1',
      },
    },
  },
}

// Sync operation request body
const requestRecoBodySync = {
  recommendation: {
    limit: 100,
    productCategory: {
      ids: {
        website: '156',
      },
    },
    area: {
      ids: {
        externalId: '1345ff',
      },
    },
  },
}

const sendAsync = () => {
  // https://developers.maestra.io/docs/8-integrating-actions-in-your-app
  MaestraSdk.executeAsyncOperation({
    operationSystemName: asyncViewProductOperationName,
    operationBody: requestProductOperationBodyAsync,
  })
  Alert.alert('Maestra Async Operation', 'The operation was sent.')
}

const sendSync = async () => {
  // https://developers.maestra.io/docs/8-integrating-actions-in-your-app
  MaestraSdk.executeSyncOperation({
    operationSystemName: syncRecoOperationName,
    operationBody: requestRecoBodySync,
    onSuccess: (data) => {
      // On success, display the response data
      Alert.alert('Maestra Sync Operation Success', JSON.stringify(data, null, 2))
    },
    onError: (error) => {
      // On error, display the error message
      Alert.alert('Maestra Sync Operation Error', JSON.stringify(error, null, 2))
    },
  })
}

// Async operation to send action "notification center was opened"
const asyncOperationNCOpen = () => {
  MaestraSdk.executeAsyncOperation({
    operationSystemName: asyncOperationNCOpenName,
    operationBody: {},
  })
  Snackbar.show({
    text: 'Send operation: Notification center opened',
    duration: Snackbar.LENGTH_SHORT,
  })
}

// Async operation to send "click on push from notification center"
const asyncOperationNCPushOpen = (pushName: string, pushDate: string) => {
  const requestBody = {
    data: {
      customerAction: {
        customFields: {
          mobPushSendDateTime: pushDate,
          mobPushTranslateName: pushName,
        },
      },
    },
  }

  MaestraSdk.executeAsyncOperation({
    operationSystemName: asyncOperationNCPushOpenName,
    operationBody: requestBody,
  })
  Snackbar.show({
    text: 'Send operation: push opened from notification center',
    duration: Snackbar.LENGTH_SHORT,
  })
}

export { sendSync, sendAsync, asyncOperationNCPushOpen, asyncOperationNCOpen }
