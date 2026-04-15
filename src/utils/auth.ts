export interface User {
  id: number
  username: string
  avatar?: string
  role: 'admin' | 'user'
}

export interface LoginForm {
  username: string
  password: string
}

const mockUsers = [
  { id: 1, username: 'admin', password: 'admin123', role: 'admin' as const, avatar: '' },
  { id: 2, username: 'user', password: 'user123', role: 'user' as const, avatar: '' }
]

export function login(form: LoginForm): Promise<{ user: User; token: string }> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = mockUsers.find(
        u => u.username === form.username && u.password === form.password
      )
      
      if (user) {
        const { password, ...userInfo } = user
        resolve({
          user: userInfo,
          token: `token_${Date.now()}_${user.id}`
        })
      } else {
        reject(new Error('用户名或密码错误'))
      }
    }, 500)
  })
}

export function logout(): Promise<void> {
  return new Promise(resolve => {
    setTimeout(resolve, 300)
  })
}

const TOKEN_KEY = 'book_analysis_token'
const USER_KEY = 'book_analysis_user'

export function saveAuth(user: User, token: string) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function getAuth(): { user: User | null; token: string | null } {
  const token = localStorage.getItem(TOKEN_KEY)
  const userStr = localStorage.getItem(USER_KEY)
  return {
    token,
    user: userStr ? JSON.parse(userStr) : null
  }
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export function isLoggedIn(): boolean {
  const { token } = getAuth()
  return !!token
}
