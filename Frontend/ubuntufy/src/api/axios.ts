import axios from 'axios'
import { tokenService } from '../services/tokenService'

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  timeout: 10000,
})

axiosInstance.interceptors.request.use((config) => {
  const token = tokenService.getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      tokenService.clearAuth()
      if (!window.location.pathname.startsWith('/login')) {
        window.location.assign('/portal-selection')
      }
    }
    return Promise.reject(error)
  },
)

export default axiosInstance
