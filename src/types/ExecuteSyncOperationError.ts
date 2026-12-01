type MaestraAPIValidationError = {
  status: 'ValidationError'
  validationMessages: { message: string; location?: string }[]
}

type MaestraAPIProtocolError = {
  status: 'ProtocolError'
  errorMessage: string
  errorId: string
  // iOS sends a string, Android a number (plus `statusCode`).
  httpStatusCode: string | number
  statusCode?: number
}

type MaestraAPIInternalError = {
  status: 'InternalServerError'
  errorMessage: string
  errorId: string
  // iOS sends a string, Android a number (plus `statusCode`).
  httpStatusCode: string | number
  statusCode?: number
}

type ExecuteSyncOperationMaestraError = {
  type: 'MaestraError'
  data: MaestraAPIValidationError | MaestraAPIProtocolError | MaestraAPIInternalError
}

type ExecuteSyncOperationNetworkError = {
  type: 'NetworkError'
  data: {
    httpStatusCode?: string | number
    errorMessage?: string
    statusCode?: number
    status?: string
    errorId?: string
  }
}

type ExecuteSyncOperationInternalError = {
  type: 'InternalError'
  data: {
    errorKey?: string
    errorName?: string
    errorMessage?: string
  }
}

export type ExecuteSyncOperationError = ExecuteSyncOperationMaestraError | ExecuteSyncOperationNetworkError | ExecuteSyncOperationInternalError
