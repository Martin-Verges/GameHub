import axios from 'axios'

const api = axios.create({
  baseURL: 'https://gamehub-jafp.onrender.com/api/',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Agregar automáticamente el token JWT a las solicitudes.
api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem('access') ||
      sessionStorage.getItem('access')

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => Promise.reject(error)
)

export default api