import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User, UserRole } from '@/types'
import { mockUsers } from '@/mock'

export const useUserStore = defineStore('user', () => {
  const currentUser = ref<User | null>(null)
  const token = ref<string>('')
  const isLoggedIn = ref(false)

  const userRole = computed(() => currentUser.value?.role || '')
  const userName = computed(() => currentUser.value?.realName || '')

  function login(username: string, password: string): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const user = mockUsers.find(u => u.username === username)
        if (user && password === '123456') {
          currentUser.value = user
          token.value = `token_${user.id}_${Date.now()}`
          isLoggedIn.value = true
          localStorage.setItem('token', token.value)
          localStorage.setItem('user', JSON.stringify(user))
          resolve(true)
        } else {
          resolve(false)
        }
      }, 500)
    })
  }

  function logout() {
    currentUser.value = null
    token.value = ''
    isLoggedIn.value = false
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  function checkAuth() {
    const savedToken = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')
    if (savedToken && savedUser) {
      token.value = savedToken
      currentUser.value = JSON.parse(savedUser)
      isLoggedIn.value = true
      return true
    }
    return false
  }

  function hasPermission(roles: UserRole[]): boolean {
    if (!currentUser.value) return false
    return roles.includes(currentUser.value.role)
  }

  return {
    currentUser,
    token,
    isLoggedIn,
    userRole,
    userName,
    login,
    logout,
    checkAuth,
    hasPermission
  }
})
