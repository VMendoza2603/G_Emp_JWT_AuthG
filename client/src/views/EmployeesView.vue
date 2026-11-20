<template>
  <main class="main dashboard">
    <header class="page-header">
      <div>
        <h1>Empleados</h1>
        <p>
          {{ isAdmin ? 'Administra el equipo y consulta los indicadores clave.' : 'Consulta el directorio del equipo.' }}
        </p>
      </div>
      <button v-if="isAdmin" class="btn btn-primary" @click="openCreate">+ Nuevo empleado</button>
    </header>

    <div v-if="isDemo" class="demo-banner" role="status">
      Estás usando una <strong>cuenta demo</strong>: puedes explorar y crear, pero no eliminar.
      Los datos se restauran cada día.
    </div>

    <!-- Indicadores -->
    <section class="kpis" aria-label="Indicadores">
      <article v-for="kpi in kpis" :key="kpi.label" class="kpi">
        <span class="kpi-icon" :class="kpi.tone" aria-hidden="true">{{ kpi.icon }}</span>
        <div>
          <p class="kpi-label">{{ kpi.label }}</p>
          <p class="kpi-value">{{ kpi.value }}</p>
        </div>
      </article>
    </section>

    <!-- Distribución por departamento -->
    <section v-if="stats?.porDepartamento?.length" class="panel">
      <header class="panel-header">
        <h2>Distribución por departamento</h2>
      </header>
      <ul class="dept-bars">
        <li v-for="dept in stats.porDepartamento" :key="dept.departamento">
          <button class="dept-row" :class="{ active: filters.departamento === dept.departamento }" @click="toggleDepartment(dept.departamento)">
            <span class="dept-name">{{ dept.departamento }}</span>
            <span class="dept-bar"><span :style="{ width: `${(dept.total / maxDept) * 100}%` }"></span></span>
            <span class="dept-total">{{ dept.total }}</span>
            <span v-if="isAdmin" class="dept-salary">{{ money(dept.salarioPromedio) }} prom.</span>
          </button>
        </li>
      </ul>
    </section>

    <!-- Listado -->
    <section class="panel">
      <div class="toolbar">
        <input
          v-model="filters.search"
          type="search"
          class="toolbar-search"
          placeholder="Buscar por nombre, email o cargo…"
          aria-label="Buscar empleados"
        >
        <select v-model="filters.departamento" aria-label="Filtrar por departamento">
          <option value="">Todos los departamentos</option>
          <option v-for="d in departments" :key="d" :value="d">{{ d }}</option>
        </select>
        <select v-model="filters.estado" aria-label="Filtrar por estado">
          <option value="">Todos los estados</option>
          <option value="activo">Activo</option>
          <option value="vacaciones">Vacaciones</option>
          <option value="inactivo">Inactivo</option>
        </select>
        <select v-model="filters.sort" aria-label="Ordenar">
          <option value="nombre">Nombre (A-Z)</option>
          <option value="-fechaIngreso">Ingreso más reciente</option>
          <option value="fechaIngreso">Mayor antigüedad</option>
          <option v-if="isAdmin" value="-salario">Mayor salario</option>
          <option v-if="isAdmin" value="salario">Menor salario</option>
        </select>
        <button v-if="hasFilters" class="btn btn-ghost btn-sm" @click="clearFilters">Limpiar</button>
      </div>

      <div v-if="loadingList" class="spinner"></div>

      <p v-else-if="listError" class="empty-state">{{ listError }}</p>

      <div v-else-if="page.items.length === 0" class="empty-state">
        <p>No hay empleados que coincidan con la búsqueda.</p>
      </div>

      <div v-else class="table-wrapper">
        <table class="employees-table">
          <thead>
            <tr>
              <th>Empleado</th>
              <th>Cargo</th>
              <th>Departamento</th>
              <th v-if="isAdmin" class="num">Salario</th>
              <th>Ingreso</th>
              <th>Estado</th>
              <th v-if="isAdmin" class="actions-col"><span class="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="emp in page.items" :key="emp._id">
              <td data-label="Empleado">
                <div class="person">
                  <span class="avatar" :style="{ background: avatarColor(emp.nombre) }">{{ initials(emp.nombre) }}</span>
                  <div>
                    <strong>{{ emp.nombre }}</strong>
                    <small>{{ emp.email }}</small>
                  </div>
                </div>
              </td>
              <td data-label="Cargo">{{ emp.cargo }}</td>
              <td data-label="Departamento">{{ emp.departamento }}</td>
              <td v-if="isAdmin" data-label="Salario" class="num">{{ money(emp.salario) }}</td>
              <td data-label="Ingreso">
                <span>
                  {{ date(emp.fechaIngreso) }}
                  <small class="muted">{{ seniority(emp.fechaIngreso) }}</small>
                </span>
              </td>
              <td data-label="Estado"><span class="status" :class="emp.estado">{{ emp.estado }}</span></td>
              <td v-if="isAdmin" class="actions">
                <button class="btn btn-sm btn-ghost" @click="openEdit(emp)">Editar</button>
                <button class="btn btn-sm btn-danger" @click="toDelete = emp">Eliminar</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <footer v-if="page.total > 0" class="pagination">
        <span>{{ rangeText }}</span>
        <div>
          <button class="btn btn-sm btn-ghost" :disabled="filters.page <= 1" @click="filters.page--">Anterior</button>
          <span class="page-indicator">{{ page.page }} / {{ page.totalPages }}</span>
          <button class="btn btn-sm btn-ghost" :disabled="filters.page >= page.totalPages" @click="filters.page++">Siguiente</button>
        </div>
      </footer>
    </section>

    <!-- Modal crear/editar -->
    <div v-if="formOpen" class="modal-backdrop" @click.self="closeForm">
      <section class="modal" role="dialog" aria-modal="true" :aria-label="editing ? 'Editar empleado' : 'Nuevo empleado'">
        <header class="modal-header">
          <h2>{{ editing ? 'Editar empleado' : 'Nuevo empleado' }}</h2>
          <button class="icon-btn" aria-label="Cerrar" @click="closeForm">&times;</button>
        </header>
        <form class="form-grid" novalidate @submit.prevent="save">
          <label v-for="field in fields" :key="field.key" class="form-group" :class="{ wide: field.wide }">
            <span>{{ field.label }}<em v-if="field.required"> *</em></span>
            <select v-if="field.type === 'select'" v-model="form[field.key]">
              <option v-for="o in field.options" :key="o" :value="o">{{ o }}</option>
            </select>
            <input
              v-else
              v-model="form[field.key]"
              :type="field.type"
              :placeholder="field.placeholder"
              :list="field.list"
              :min="field.min"
            >
            <small v-if="errors[field.key]" class="field-error">{{ errors[field.key] }}</small>
          </label>
          <datalist id="departments-list">
            <option v-for="d in departments" :key="d" :value="d"></option>
          </datalist>
          <p v-if="formError" class="message error wide">{{ formError }}</p>
          <footer class="modal-actions wide">
            <button type="button" class="btn btn-ghost" @click="closeForm">Cancelar</button>
            <button type="submit" class="btn btn-primary" :disabled="saving">
              {{ saving ? 'Guardando…' : editing ? 'Guardar cambios' : 'Crear empleado' }}
            </button>
          </footer>
        </form>
      </section>
    </div>

    <!-- Confirmar eliminación -->
    <div v-if="toDelete" class="modal-backdrop" @click.self="toDelete = null">
      <section class="modal modal-sm" role="alertdialog" aria-modal="true" aria-label="Confirmar eliminación">
        <h2>¿Eliminar a {{ toDelete.nombre }}?</h2>
        <p class="muted">Esta acción no se puede deshacer.</p>
        <footer class="modal-actions">
          <button class="btn btn-ghost" @click="toDelete = null">Cancelar</button>
          <button class="btn btn-danger" :disabled="saving" @click="confirmDelete">Eliminar</button>
        </footer>
      </section>
    </div>

    <div v-if="toast" class="toast" :class="toast.type" role="status">{{ toast.text }}</div>
  </main>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { api } from '../api.js'
import { isAdmin, isDemo } from '../auth.js'

const page = ref({ items: [], total: 0, page: 1, totalPages: 1 })
const stats = ref(null)
const departments = ref([])
const loadingList = ref(true)
const listError = ref('')

const filters = reactive({ search: '', departamento: '', estado: '', sort: 'nombre', page: 1 })
const LIMIT = 8

const money = (n) =>
  new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n ?? 0)
const date = (d) => new Date(d).toLocaleDateString('es-EC', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })
const initials = (name) => name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase()
const avatarColor = (name) => {
  const hue = [...name].reduce((acc, c) => acc + c.charCodeAt(0), 0) % 360
  return `hsl(${hue} 55% 45%)`
}
const seniority = (d) => {
  const years = (Date.now() - new Date(d).getTime()) / (365.25 * 86400000)
  if (years < 1) return `${Math.max(1, Math.round(years * 12))} meses`
  return `${Math.floor(years)} año${Math.floor(years) === 1 ? '' : 's'}`
}

const kpis = computed(() => {
  const s = stats.value
  if (!s) return []
  const list = [
    { label: 'Total empleados', value: s.total, icon: '👥', tone: 'blue' },
    { label: 'Activos', value: s.porEstado?.activo ?? 0, icon: '✅', tone: 'green' },
    { label: 'De vacaciones', value: s.porEstado?.vacaciones ?? 0, icon: '🌴', tone: 'amber' },
  ]
  list.push(
    isAdmin.value
      ? { label: 'Nómina mensual', value: money(s.nominaMensual), icon: '💵', tone: 'violet' }
      : { label: 'Inactivos', value: s.porEstado?.inactivo ?? 0, icon: '⏸️', tone: 'violet' }
  )
  return list
})

const maxDept = computed(() => Math.max(1, ...(stats.value?.porDepartamento ?? []).map((d) => d.total)))
const hasFilters = computed(() => filters.search || filters.departamento || filters.estado)
const rangeText = computed(() => {
  const from = (page.value.page - 1) * LIMIT + 1
  const to = Math.min(page.value.page * LIMIT, page.value.total)
  return `Mostrando ${from}-${to} de ${page.value.total}`
})

async function loadEmployees() {
  loadingList.value = true
  listError.value = ''
  try {
    page.value = await api('/employees', {
      query: { ...filters, limit: LIMIT },
    })
  } catch (error) {
    listError.value = error.message
  } finally {
    loadingList.value = false
  }
}

async function loadSummary() {
  try {
    ;[stats.value, departments.value] = await Promise.all([api('/employees/stats'), api('/employees/departments')])
  } catch {
    // Los indicadores son secundarios: si fallan, la lista sigue funcionando
  }
}

const refresh = () => Promise.all([loadEmployees(), loadSummary()])

let searchTimer
watch(() => filters.search, () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    filters.page = 1
    loadEmployees()
  }, 300)
})
watch(() => [filters.departamento, filters.estado, filters.sort], () => {
  filters.page = 1
  loadEmployees()
})
watch(() => filters.page, loadEmployees)

function toggleDepartment(name) {
  filters.departamento = filters.departamento === name ? '' : name
}

function clearFilters() {
  Object.assign(filters, { search: '', departamento: '', estado: '', page: 1 })
}

// ---- Formulario ----
const fields = [
  { key: 'nombre', label: 'Nombre completo', type: 'text', required: true, placeholder: 'Ej: Ana Torres' },
  { key: 'email', label: 'Email', type: 'email', required: true, placeholder: 'ana.torres@empresa.com' },
  { key: 'cargo', label: 'Cargo', type: 'text', required: true, placeholder: 'Ej: Desarrolladora' },
  { key: 'departamento', label: 'Departamento', type: 'text', required: true, placeholder: 'Ej: Tecnología', list: 'departments-list' },
  { key: 'salario', label: 'Salario mensual (USD)', type: 'number', required: true, min: 0, placeholder: '1200' },
  { key: 'fechaIngreso', label: 'Fecha de ingreso', type: 'date', required: true },
  { key: 'telefono', label: 'Teléfono', type: 'tel', placeholder: '+593 987654321' },
  { key: 'estado', label: 'Estado', type: 'select', options: ['activo', 'vacaciones', 'inactivo'] },
]

const emptyForm = () => ({
  nombre: '', email: '', cargo: '', departamento: '', salario: '', fechaIngreso: '', telefono: '', estado: 'activo',
})
const form = reactive(emptyForm())
const errors = reactive({})
const formOpen = ref(false)
const editing = ref(null)
const saving = ref(false)
const formError = ref('')
const toDelete = ref(null)
const toast = ref(null)

function notify(text, type = 'success') {
  toast.value = { text, type }
  setTimeout(() => (toast.value = null), 3000)
}

function resetErrors() {
  Object.keys(errors).forEach((k) => delete errors[k])
  formError.value = ''
}

function openCreate() {
  Object.assign(form, emptyForm())
  editing.value = null
  resetErrors()
  formOpen.value = true
}

function openEdit(emp) {
  Object.assign(form, {
    ...emptyForm(),
    ...emp,
    fechaIngreso: emp.fechaIngreso?.slice(0, 10) ?? '',
    telefono: emp.telefono ?? '',
  })
  editing.value = emp
  resetErrors()
  formOpen.value = true
}

function closeForm() {
  formOpen.value = false
}

function validate() {
  resetErrors()
  const f = form
  if (f.nombre.trim().length < 2) errors.nombre = 'Ingresa el nombre (mín. 2 caracteres)'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) errors.email = 'Ingresa un email válido'
  if (f.cargo.trim().length < 2) errors.cargo = 'Ingresa el cargo'
  if (f.departamento.trim().length < 2) errors.departamento = 'Ingresa el departamento'
  if (f.salario === '' || Number(f.salario) < 0) errors.salario = 'Ingresa un salario válido'
  if (!f.fechaIngreso) errors.fechaIngreso = 'Selecciona la fecha de ingreso'
  if (f.telefono && !/^[+\d][\d\s()-]{5,19}$/.test(f.telefono.trim())) errors.telefono = 'Teléfono inválido'
  return Object.keys(errors).length === 0
}

async function save() {
  if (!validate()) return
  saving.value = true
  const body = { ...form, salario: Number(form.salario) }
  ;['_id', 'createdAt', 'updatedAt', '__v'].forEach((k) => delete body[k])
  try {
    if (editing.value) {
      await api(`/employees/${editing.value._id}`, { method: 'PUT', body })
      notify('Empleado actualizado')
    } else {
      await api('/employees', { method: 'POST', body })
      notify('Empleado creado')
    }
    formOpen.value = false
    await refresh()
  } catch (error) {
    formError.value = error.message
  } finally {
    saving.value = false
  }
}

async function confirmDelete() {
  saving.value = true
  try {
    await api(`/employees/${toDelete.value._id}`, { method: 'DELETE' })
    notify('Empleado eliminado')
    await refresh()
  } catch (error) {
    notify(error.message, 'error')
  } finally {
    toDelete.value = null
    saving.value = false
  }
}

onMounted(refresh)
</script>
