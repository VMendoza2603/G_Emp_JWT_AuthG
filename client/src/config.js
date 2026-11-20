export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

// Muestra el botón de Google solo si el backend lo tiene configurado
export const GOOGLE_AUTH_ENABLED = import.meta.env.VITE_GOOGLE_AUTH === 'true'
