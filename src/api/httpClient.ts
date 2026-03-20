import axios from 'axios'

const baseURL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') ?? 'http://localhost:5010'

/**
 * Shared Axios instance for the loan calculator API (see `backend/index.js`).
 */
export const httpClient = axios.create({
  baseURL,
  headers: {
    Accept: 'application/json',
  },
})
