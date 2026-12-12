import { ThemePreferences, UserRole } from "./user.types.js"


export interface UserHomeData {
    fullName : string ,
    avatarUrl : string ,
    isverifiedMentor : boolean,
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

