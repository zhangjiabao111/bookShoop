export interface UserInfo {
  username: string
  role: string
  avatar: string
  loginTime: number
}

const USER_INFO_KEY = 'userInfo'

export function getUserInfo(): UserInfo | null {
  const userStr = localStorage.getItem(USER_INFO_KEY) || sessionStorage.getItem(USER_INFO_KEY)
  if (userStr) {
    try {
      return JSON.parse(userStr) as UserInfo
    } catch (e) {
      console.error('解析用户信息失败:', e)
      return null
    }
  }
  return null
}

export function isLoggedIn(): boolean {
  return getUserInfo() !== null
}

export function logout(): void {
  localStorage.removeItem(USER_INFO_KEY)
  sessionStorage.removeItem(USER_INFO_KEY)
}

export function setUserInfo(userInfo: UserInfo, remember: boolean = false): void {
  const userData = JSON.stringify(userInfo)
  if (remember) {
    localStorage.setItem(USER_INFO_KEY, userData)
  } else {
    sessionStorage.setItem(USER_INFO_KEY, userData)
  }
}
