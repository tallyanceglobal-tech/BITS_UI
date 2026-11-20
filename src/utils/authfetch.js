// const authFetch = (url, options = {}) => {
//   const token = localStorage.getItem("authToken")

//   return fetch(url, {
//     ...options,
//     headers: {
//       "Content-Type": "application/json",
//       ...(options.headers || {}),
//       ...(token ? { Authorization: `Bearer ${token}` } : {}),
//     },
//   })
// }

// export default authFetch
