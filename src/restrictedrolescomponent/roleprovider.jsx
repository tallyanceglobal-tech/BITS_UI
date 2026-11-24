import { createContext, useContext } from "react"

// Roles removed: every logged-in user has full access.
// Kept as a provider so existing useRole() callers keep working.
const FULL_ACCESS = { role: "admin", rawRole: "admin", canSaveWorkOrder: true }

const RoleContext = createContext({ roleData: FULL_ACCESS, loading: false, refetchRole: () => {} })

export const RoleProvider = ({ children }) => {
  return (
    <RoleContext.Provider value={{ roleData: FULL_ACCESS, loading: false, refetchRole: () => {} }}>
      {children}
    </RoleContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useRole = () => useContext(RoleContext)
