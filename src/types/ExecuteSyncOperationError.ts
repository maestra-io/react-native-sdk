type MaestraAPITransactionError = {
  status: 'TransactionAlreadyProcessed'
}

type MaestraAPIValidationError = {
  status: 'ValidationError'
  validationMessages: { message: string; location?: string }[]
}

type MaestraAPIProtocolError = {
  status: 'ProtocolError'
  errorMessage: string
  errorId: string
  httpStatusCode: string
}

type MaestraAPIInternalError = {
  status: 'InternalServerError'
  errorMessage: string
  errorId: string
  httpStatusCode: string
}

type ExecuteSyncOperationMaestraError = {
  type: 'MaestraError'
  data: MaestraAPITransactionError | MaestraAPIValidationError | MaestraAPIProtocolError | MaestraAPIInternalError
}

type ExecuteSyncOperationNetworkError = {
  type: 'NetworkError'
  data: {
    httpStatusCode?: string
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
