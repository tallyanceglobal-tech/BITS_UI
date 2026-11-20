import { createContext, useContext, useState, useEffect } from "react"
import API_NATURAL from "../config/api"
import api from "../config/apiinstance"

const RoleContext = createContext(null)

export const RoleProvider = ({ children }) => {
  const [roleData, setRoleData] = useState(null)
  const [loading, setLoading] = useState(true)

  const normalizeRole = (role) => {
    if (!role) return "read-only"
    
    let normalized = role.toString().trim().toLowerCase()
    normalized = normalized.replace(/_/g, " ")     // SECURITY_ADMIN → security admin
    normalized = normalized.replace(/\s+/g, " ")   // clean extra spaces
    
    // Extra safety: map common variations
    const roleMap = {
      "security admin": "security admin",
      "security_admin": "security admin",
      "super admin": "super admin",
      "super_admin": "super admin",
      "admin": "admin",
    }
    
    return roleMap[normalized] || normalized
  }

  const fetchRole = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        setRoleData({ role: "guest", canSaveWorkOrder: false, rawRole: null })
        return
      }

      const response = await api.get(`${API_NATURAL.API_URL}/user/role`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      const rawRole = response.data?.role || response.data?.Role || ""
      const normalizedRole = normalizeRole(rawRole)

      setRoleData({
        role: normalizedRole,
        rawRole: rawRole,                    // for debugging
        canSaveWorkOrder: !!response.data?.canSaveWorkOrder,
      })
    } catch (error) {
      console.error("❌ Role fetch failed:", error)
      setRoleData({ role: "read-only", canSaveWorkOrder: false, rawRole: null })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRole()

    window.addEventListener("authTokenChanged", fetchRole)
    window.addEventListener("storage", fetchRole)

    return () => {
      window.removeEventListener("authTokenChanged", fetchRole)
      window.removeEventListener("storage", fetchRole)
    }
  }, [])

  return (
    <RoleContext.Provider value={{ roleData, loading, refetchRole: fetchRole }}>
      {children}
    </RoleContext.Provider>
  )
}

export const useRole = () => useContext(RoleContext)