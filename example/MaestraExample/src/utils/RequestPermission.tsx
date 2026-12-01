import { requestNotifications, RESULTS } from 'react-native-permissions'
import MaestraSdk from 'maestra-sdk'

export const requestNotificationPermission = async () => {
  requestNotifications(['alert', 'sound']).then(({ status, settings }) => {
    MaestraSdk.refreshNotificationPermissionStatus()
  })
}
