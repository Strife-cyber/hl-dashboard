import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { account } from '@/lib/appwrite'
import { AppwriteException, type Models } from 'appwrite'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<Models.User<Models.Preferences> | null>(null)
  const loading = ref(true)
  const error = ref<string | null>(null)

  const isAuthenticated = computed(() => user.value !== null)

  async function init() {
    loading.value = true
    try {
      user.value = await account.get()
    } catch {
      user.value = null
    } finally {
      loading.value = false
    }
  }

  async function login(email: string, password: string) {
    error.value = null
    try {
      await account.createEmailPasswordSession({ email, password })
      user.value = await account.get()
      return true
    } catch (err) {
      if (err instanceof AppwriteException) {
        error.value = err.message
      } else {
        error.value = 'Login failed. Please try again.'
      }
      return false
    }
  }

  async function logout() {
    try {
      await account.deleteSession({ sessionId: 'current' })
    } finally {
      user.value = null
    }
  }

  function clearError() {
    error.value = null
  }

  return { user, loading, error, isAuthenticated, init, login, logout, clearError }
})
