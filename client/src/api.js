import { API_URL } from './config.js'
import { authToken, setSession } from './auth.js'
import router from './router/index.js'

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

// Cliente HTTP: agrega el token, normaliza errores y cierra la sesión si el token venció
export async function api(path, { method = 'GET', body, query } = {}) {
  const url = new URL(`${API_URL}${path}`)
  Object.entries(query || {}).forEach(([key, value]) => {
    if (value !== '' && value != null) url.searchParams.set(key, value)
  })

  let res
  try {
    res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(authToken.value ? { Authorization: `Bearer ${authToken.value}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError('No se pudo conectar con el servidor', 0)
  }

  const data = await res.json().catch(() => ({}))

  if (res.status === 401 && !path.startsWith('/auth/login') && !path.startsWith('/auth/register')) {
    setSession(null)
    router.push('/')
  }
  if (!res.ok) throw new ApiError(data.error?.message || 'Ocurrió un error inesperado', res.status)
  return data
}
