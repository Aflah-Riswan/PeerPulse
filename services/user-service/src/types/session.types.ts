
export enum SessionStatus {
    ACTIVE = 'active',
    PENDING = 'pending',
    COMPLETED = 'completed',
    DELETED = 'deleted'
}

export enum SessionType {
    OFFER = 'offer',
    REQUEST = 'request'
}

export interface UserActiveSession {
  sessionId : string
  sessionTitle : string
  sessionType : SessionType
  sessionPrice : number
  sessionStatus : SessionStatus
}