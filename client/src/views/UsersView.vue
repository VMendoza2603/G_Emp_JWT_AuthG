<template>
  <main class="main">
    <header class="welcome">
      <h1>Gestión de Empleados</h1>
      <p>Administra los empleados de la empresa</p>
    </header>

    <!-- Formulario agregar/editar -->
    <section class="user-form">
      <h2>{{ editing ? 'Editar Empleado' : 'Nuevo Empleado' }}</h2>
      <form class="form-grid" @submit.prevent="save">
        <div class="form-group">
          <label for="nombre">Nombre *</label>
          <input type="text" id="nombre" v-model="form.nombre" placeholder="Nombre completo">
          <span v-if="errors.nombre" class="field-error">{{ errors.nombre }}</span>
        </div>
        <div class="form-group">
          <label for="email">Email *</label>
          <input type="text" id="email" v-model="form.email" placeholder="correo@empresa.com">
          <span v-if="errors.email" class="field-error">{{ errors.email }}</span>
        </div>
        <div class="form-group">
          <label for="cargo">Cargo *</label>
          <input type="text" id="cargo" v-model="form.cargo" placeholder="Ej: Desarrollador">
          <span v-if="errors.cargo" class="field-error">{{ errors.cargo }}</span>
        </div>
        <div class="form-group">
          <label for="departamento">Departamento *</label>
          <input type="text" id="departamento" v-model="form.departamento" placeholder="Ej: TI, Recursos Humanos">
          <span v-if="errors.departamento" class="field-error">{{ errors.departamento }}</span>
        </div>
        <div class="form-group">
          <label for="salario">Salario *</label>
          <input type="number" id="salario" v-model.number="form.salario" placeholder="Ej: 50000" min="0">
          <span v-if="errors.salario" class="field-error">{{ errors.salario }}</span>
        </div>
        <div class="form-group">
          <label for="fechaIngreso">Fecha de Ingreso *</label>
          <input type="date" id="fechaIngreso" v-model="form.fechaIngreso">
          <span v-if="errors.fechaIngreso" class="field-error">{{ errors.fechaIngreso }}</span>
        </div>
        <div class="form-group">
          <label for="telefono">Teléfono</label>
          <input type="text" id="telefono" v-model="form.telefono" placeholder="Opcional">
        </div>
        <div class="form-group">
          <label for="estado">Estado</label>
          <select id="estado" v-model="form.estado">
            <option value="activo">Activo</option>
            <option value="inactivo">Inactivo</option>
            <option value="vacaciones">Vacaciones</option>
          </select>
        </div>
        <div class="form-actions">
          <button class="btn btn-primary" type="submit" :disabled="loading">
            {{ editing ? 'Actualizar' : 'Crear' }}
          </button>
          <button v-if="editing" class="btn btn-ghost" type="button" @click="cancelEdit">Cancelar</button>
        </div>
      </form>
      <output v-if="formMessage" :class="['message', formMessageType]">{{ formMessage }}</output>
    </section>

    <!-- Lista de empleados -->
    <section class="users-section">
      <header class="users-header">
        <h2>Empleados registrados</h2>
        <span class="users-count">{{ employees.length }} empleado{{ employees.length !== 1 ? 's' : '' }}</span>
      </header>

      <div v-if="loadingList" class="spinner"></div>

      <div v-else-if="employees.length === 0" class="empty-state">
        <p>No hay empleados registrados</p>
      </div>

      <div v-else class="users-table-wrapper">
        <table class="users-table">
          <colgroup>
            <col class="col-nombre">
            <col class="col-email">
            <col class="col-cargo">
            <col class="col-departamento">
            <col class="col-salario">
            <col class="col-estado">
            <col class="col-acciones">
          </colgroup>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Email</th>
              <th>Cargo</th>
              <th>Departamento</th>
              <th>Salario</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="emp in employees" :key="emp._id">
              <td :title="emp.nombre">{{ emp.nombre }}</td>
              <td :title="emp.email">{{ emp.email }}</td>
              <td :title="emp.cargo">{{ emp.cargo }}</td>
              <td :title="emp.departamento">{{ emp.departamento }}</td>
              <td :title="'$' + emp.salario.toLocaleString()">${{ emp.salario.toLocaleString() }}</td>
              <td>
                <span class="rol-badge" :class="emp.estado">{{ emp.estado }}</span>
              </td>
              <td class="actions">
                <button class="btn btn-sm btn-primary" @click="startEdit(emp)">Editar</button>
                <button class="btn btn-sm btn-danger" @click="remove(emp._id, emp.nombre)">Eliminar</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </main>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { API_URL } from '../config.js'
import { authToken, setToken } from '../auth.js'

const router = useRouter()

const employees = ref([])
const loading = ref(false)
const loadingList = ref(true)
const editing = ref(null)
const formMessage = ref('')
const formMessageType = ref('')

const defaultForm = {
  nombre: '', email: '', cargo: '', departamento: '',
  salario: null, fechaIngreso: '', telefono: '', estado: 'activo'
}
const form = reactive({ ...defaultForm })
const errors = reactive({
  nombre: '', email: '', cargo: '', departamento: '', salario: '', fechaIngreso: ''
})

function getHeaders() {
  return { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken.value}` }
}

function validate() {
  let valid = true
  const f = { nombre: '', email: '', cargo: '', departamento: '', salario: '', fechaIngreso: '' }

  if (!form.nombre || form.nombre.trim().length < 2) {
    f.nombre = 'El nombre es obligatorio (mín. 2 caracteres)'
    valid = false
  }
  if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    f.email = 'Ingresá un email válido'
    valid = false
  }
  if (!form.cargo || form.cargo.trim().length < 2) {
    f.cargo = 'El cargo es obligatorio'
    valid = false
  }
  if (!form.departamento || form.departamento.trim().length < 2) {
    f.departamento = 'El departamento es obligatorio'
    valid = false
  }
  if (form.salario == null || form.salario < 0) {
    f.salario = 'Ingresá un salario válido (≥ 0)'
    valid = false
  }
  if (!form.fechaIngreso) {
    f.fechaIngreso = 'Seleccioná una fecha de ingreso'
    valid = false
  }

  Object.assign(errors, f)
  return valid
}

function clearErrors() {
  Object.keys(errors).forEach(k => errors[k] = '')
}

async function fetchEmployees() {
  loadingList.value = true
  try {
    const res = await fetch(`${API_URL}/employees`, { headers: getHeaders() })
    if (res.ok) {
      employees.value = await res.json()
    } else if (res.status === 401) {
      setToken(null)
      router.push('/')
    }
  } catch {}
  loadingList.value = false
}

async function save() {
  clearErrors()
  formMessage.value = ''

  if (!validate()) return

  loading.value = true
  try {
    const url = editing.value ? `${API_URL}/employees/${editing.value._id}` : `${API_URL}/employees`
    const method = editing.value ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: getHeaders(),
      body: JSON.stringify(form)
    })
    const data = await res.json()

    if (res.ok) {
      formMessage.value = editing.value ? 'Empleado actualizado' : 'Empleado creado'
      formMessageType.value = 'success'
      cancelEdit()
      await fetchEmployees()
    } else {
      formMessage.value = data.error?.message || 'Error al guardar'
      formMessageType.value = 'error'
    }
  } catch {
    formMessage.value = 'Error de conexión'
    formMessageType.value = 'error'
  }
  loading.value = false
}

function startEdit(emp) {
  editing.value = emp
  form.nombre = emp.nombre
  form.email = emp.email
  form.cargo = emp.cargo
  form.departamento = emp.departamento
  form.salario = emp.salario
  form.fechaIngreso = emp.fechaIngreso?.slice(0, 10) || ''
  form.telefono = emp.telefono || ''
  form.estado = emp.estado
  formMessage.value = ''
  clearErrors()
}

function cancelEdit() {
  editing.value = null
  Object.assign(form, defaultForm)
  formMessage.value = ''
  clearErrors()
}

async function remove(id, nombre) {
  if (!confirm(`¿Eliminar a ${nombre}?`)) return
  try {
    const res = await fetch(`${API_URL}/employees/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    if (res.ok) await fetchEmployees()
  } catch {}
}

onMounted(async () => {
  if (!authToken.value) { router.push('/'); return }
  await fetchEmployees()
})
</script>
