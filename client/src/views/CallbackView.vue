<template>
  <main class="callback">
    <div class="spinner"></div>
    <p>{{ message }}</p>
  </main>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { setSession, setUser } from '../auth.js'
import { api } from '../api.js'

const router = useRouter()
const message = ref('Autenticando con Google...')

onMounted(async () => {
  // El token llega en el fragmento (#token=...), que nunca se envía al servidor
  const token = new URLSearchParams(window.location.hash.slice(1)).get('token')
  history.replaceState(null, '', window.location.pathname)
  if (!token) return router.replace('/?error=auth_failed')

  setSession(token, null)
  try {
    setUser(await api('/auth/profile'))
    router.replace('/empleados')
  } catch {
    message.value = 'No se pudo iniciar sesión'
    setSession(null)
    router.replace('/?error=auth_failed')
  }
})
</script>
