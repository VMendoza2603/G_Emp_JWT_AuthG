import { ref, computed } from 'vue'

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null')
  } catch {
    return null
  }
}

export const authToken = ref(localStorage.getItem('token'))
export const currentUser = ref(readUser())
export const isAdmin = computed(() => currentUser.value?.rol === 'admin')
export const isDemo = computed(() => Boolean(currentUser.value?.isDemo))

export function setSession(token, user) {
  if (token) {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user ?? null))
  } else {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }
  authToken.value = token || null
  currentUser.value = token ? user ?? null : null
}

export function setUser(user) {
  currentUser.value = user
  localStorage.setItem('user', JSON.stringify(user))
}

// Compatibilidad con el código anterior
export const setToken = (token) => setSession(token, token ? currentUser.value : null)
