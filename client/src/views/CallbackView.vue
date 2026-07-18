<template>
  <main class="main" style="text-align:center; padding-top:4rem">
    <div class="spinner" style="display:block"></div>
    <p>Autenticando con Google...</p>
  </main>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { setToken } from '../auth.js'

const router = useRouter()
const route = useRoute()

onMounted(() => {
  const token = route.query.token
  if (token) {
    setToken(token)
    router.push('/users')
  } else {
    router.push('/')
  }
})
</script>
