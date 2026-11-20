<template>
  <main class="main dashboard">
    <header class="page-header">
      <div>
        <h1>Usuarios y accesos</h1>
        <p>Define quién administra la información y quién solo la consulta.</p>
      </div>
    </header>

    <div v-if="isDemo" class="demo-banner" role="status">
      La cuenta demo puede ver los usuarios, pero no cambiar roles ni eliminarlos.
    </div>

    <section class="panel">
      <div v-if="loading" class="spinner"></div>
      <p v-else-if="error" class="empty-state">{{ error }}</p>
      <div v-else class="table-wrapper">
        <table class="employees-table">
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Rol</th>
              <th>Registrado</th>
              <th class="actions-col"><span class="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in users" :key="user.id">
              <td data-label="Usuario">
                <div class="person">
                  <span class="avatar">{{ user.nombre.slice(0, 1).toUpperCase() }}</span>
                  <div>
                    <strong>
                      {{ user.nombre }}
                      <span v-if="user.id === currentUser?.id" class="tag">Tú</span>
                      <span v-if="user.isDemo" class="tag">Demo</span>
                    </strong>
                    <small>{{ user.email }}</small>
                  </div>
                </div>
              </td>
              <td data-label="Rol">
                <select
                  :value="user.rol"
                  :disabled="user.id === currentUser?.id || isDemo || busy === user.id"
                  :aria-label="`Rol de ${user.nombre}`"
                  @change="changeRole(user, $event.target.value)"
                >
                  <option value="admin">Administrador</option>
                  <option value="user">Consulta</option>
                </select>
              </td>
              <td data-label="Registrado">{{ new Date(user.createdAt).toLocaleDateString('es-EC') }}</td>
              <td class="actions">
                <button
                  class="btn btn-sm btn-danger"
                  :disabled="user.id === currentUser?.id || isDemo || busy === user.id"
                  @click="remove(user)"
                >
                  Eliminar
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <div v-if="toast" class="toast" :class="toast.type" role="status">{{ toast.text }}</div>
  </main>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { api } from '../api.js'
import { currentUser, isDemo } from '../auth.js'

const users = ref([])
const loading = ref(true)
const error = ref('')
const busy = ref(null)
const toast = ref(null)

function notify(text, type = 'success') {
  toast.value = { text, type }
  setTimeout(() => (toast.value = null), 3000)
}

async function load() {
  loading.value = true
  try {
    users.value = await api('/users')
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

async function changeRole(user, rol) {
  busy.value = user.id
  try {
    const updated = await api(`/users/${user.id}`, { method: 'PUT', body: { rol } })
    Object.assign(user, updated)
    notify(`${user.nombre} ahora es ${rol === 'admin' ? 'administrador' : 'de consulta'}`)
  } catch (e) {
    notify(e.message, 'error')
    await load()
  } finally {
    busy.value = null
  }
}

async function remove(user) {
  if (!confirm(`¿Eliminar la cuenta de ${user.nombre}?`)) return
  busy.value = user.id
  try {
    await api(`/users/${user.id}`, { method: 'DELETE' })
    users.value = users.value.filter((u) => u.id !== user.id)
    notify('Usuario eliminado')
  } catch (e) {
    notify(e.message, 'error')
  } finally {
    busy.value = null
  }
}

onMounted(load)
</script>
