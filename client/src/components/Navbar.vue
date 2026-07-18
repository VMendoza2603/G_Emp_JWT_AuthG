<template>
  <header>
    <nav class="navbar">
      <span class="navbar-brand">Gestión de Empleados</span>
      <div class="navbar-right">
        <div class="navbar-user">
          <strong>{{ user?.nombre }}</strong>
          <span class="navbar-badge">{{ user?.rol }}</span>
        </div>
        <button class="btn btn-danger btn-sm" @click="logout">Salir</button>
      </div>
    </nav>
  </header>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { API_URL } from '../config.js'
import { authToken, setToken } from '../auth.js'

const router = useRouter()
const user = ref(null)

async function logout() {
  try {
    await fetch(`${API_URL}/auth/logout`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${authToken.value}` }
    })
  } catch {}
  setToken(null)
  router.push('/')
}

onMounted(async () => {
  if (!authToken.value) return
  try {
    const res = await fetch(`${API_URL}/auth/profile`, {
      headers: { 'Authorization': `Bearer ${authToken.value}` }
    })
    if (res.ok) user.value = await res.json()
  } catch {}
})
</script>
