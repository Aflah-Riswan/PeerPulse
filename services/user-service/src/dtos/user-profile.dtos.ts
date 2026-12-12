import { IUserDocument } from "../models/user.models.js"
import { ThemePreferences, UserRole } from "../types/user.types.js"

export interface UserHomeDto {
    fullName : string ,
    avatarUrl?: string
    isVerifiedMentor : boolean,
    isProUnlocked : boolean
    roles : UserRole
    reputationScore : number
    sessionsCompleted : number
    averageAiScore : number
    freeSessionCount : number
    freeSessionTarget : number
    preferredTheme : ThemePreferences 
    pendingTaskCount : number
}

export const toUserHomeDto = (user : IUserDocument , pendingTaskCount : number) : UserHomeDto => ({
    fullName : user.fullName,
    roles : user.roles,
    avatarUrl : user.avatarUrl,
    isVerifiedMentor : user.isVerifiedMentor,
    isProUnlocked : user.isProUnlocked,
    reputationScore : user.reputationScore,
    freeSessionCount : user.freeSessionCount,
    freeSessionTarget : user.freeSessionTarget,
    preferredTheme : user.preferences.theme,
    sessionsCompleted : user.sessionsCompleted,
    averageAiScore : user.averageAiScore,
    pendingTaskCount 

})
