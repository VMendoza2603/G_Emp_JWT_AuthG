import { ref } from 'vue'

export const authToken = ref(localStorage.getItem('token'))

export function setToken(token) {
  if (token) {
    localStorage.setItem('token', token)
  } else {
    localStorage.removeItem('token')
  }
  authToken.value = localStorage.getItem('token')
}
