<template>
  <header>
    <nav class="navbar">
      <div class="navbar-left">
        <span class="navbar-brand">Gestión de Empleados</span>
        <RouterLink to="/empleados" class="nav-link">Empleados</RouterLink>
        <RouterLink v-if="isAdmin" to="/usuarios" class="nav-link">Usuarios</RouterLink>
      </div>
      <div class="navbar-right">
        <div class="navbar-user">
          <strong>{{ currentUser?.nombre }}</strong>
          <span class="navbar-badge">{{ isAdmin ? 'Administrador' : 'Consulta' }}</span>
          <span v-if="isDemo" class="navbar-badge demo">Demo</span>
        </div>
        <button class="btn btn-danger btn-sm" @click="logout">Salir</button>
      </div>
    </nav>
  </header>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../api.js'
import { authToken, currentUser, isAdmin, isDemo, setSession, setUser } from '../auth.js'

const router = useRouter()

async function logout() {
  try {
    await api('/auth/logout', { method: 'POST' })
  } catch {
    // Cerrar sesión siempre funciona en el cliente aunque falle la red
  }
  setSession(null)
  router.push('/')
}

// Refresca nombre y rol desde el servidor (por si un admin los cambió)
onMounted(async () => {
  if (!authToken.value) return
  try {
    setUser(await api('/auth/profile'))
  } catch {
    // api() ya gestiona la sesión vencida
  }
})
</script>
