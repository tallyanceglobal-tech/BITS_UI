// Adds the login token to EVERY call to our backend, including screens that
// use plain `axios` or `fetch` instead of `api` from config/apiinstance.js.
//
// Loaded once, first thing, from src/main.jsx. Without it those screens send
// no token, the backend answers 401 and the screen shows no data.
//
// Only requests to our own backend (/api/...) get the token; calls to any
// other site are left alone. A header the screen sets itself always wins.

import axios from "axios"
import API_NATURAL from "./api"

const readToken = () => {
  try {
    const raw = localStorage.getItem("authToken") || localStorage.getItem("token")
    if (!raw) return null
    return raw.startsWith('"') ? JSON.parse(raw) : raw
  } catch {
    return null
  }
}

const isOurApi = (url) => {
  if (!url) return false
  const u = String(url)
  if (u.startsWith("/api")) return true
  const base = API_NATURAL.MAIN_API
  return !!base && u.startsWith(`${base}/api`)
}

// 1) plain axios (axios.get / axios.post ...)
axios.interceptors.request.use((config) => {
  const token = readToken()
  if (!token || !isOurApi(config.url)) return config
  const headers = config.headers || {}
  const already = typeof headers.has === "function" ? headers.has("Authorization") : !!headers.Authorization
  if (!already) {
    if (typeof headers.set === "function") headers.set("Authorization", `Bearer ${token}`)
    else headers.Authorization = `Bearer ${token}`
    config.headers = headers
  }
  return config
})

// 2) fetch(...)
if (typeof window !== "undefined" && typeof window.fetch === "function" && !window.fetch.__bitsAuth) {
  const nativeFetch = window.fetch.bind(window)
  const authFetch = (input, init = {}) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input?.url
    const token = readToken()
    if (!token || !isOurApi(url)) return nativeFetch(input, init)

    const headers = new Headers(init.headers || (input instanceof Request ? input.headers : undefined))
    if (!headers.has("Authorization")) headers.set("Authorization", `Bearer ${token}`)
    return nativeFetch(input, { ...init, headers })
  }
  authFetch.__bitsAuth = true
  window.fetch = authFetch
}
