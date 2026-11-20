import { useState } from "react"
import { useRole } from "../restrictedrolescomponent/roleprovider"

const ADMIN_ROLES = ["admin", "super admin", "security admin"]

const RestrictedRoles = ({ children, allowedRoles = ADMIN_ROLES }) => {
  const { roleData, loading } = useRole()
  const [showPopup, setShowPopup] = useState(false)

  if (loading) return <>{children}</>

  const normalizedRole = roleData?.role?.toLowerCase().trim() || "read-only"

  const isDefaultAdminCheck =
    JSON.stringify([...allowedRoles].sort()) === JSON.stringify([...ADMIN_ROLES].sort())

  // More robust access logic
  let hasAccess = false

  if (isDefaultAdminCheck) {
    // Primary: Trust backend flag
    hasAccess = !!roleData?.canSaveWorkOrder
    
    // Fallback: If backend flag is false, still allow common admin roles
    if (!hasAccess) {
      hasAccess = ["admin", "super admin", "security admin"].includes(normalizedRole)
    }
  } else {
    hasAccess = allowedRoles
      .map(r => r.toLowerCase().trim())
      .includes(normalizedRole)
  }

  const handleClickCapture = (e) => {
    if (!hasAccess) {
      e.stopPropagation()
      e.preventDefault()
      setShowPopup(true)
    }
  }

  const ROLE_LABEL_MAP = {
    "admin": "Admin",
    "super admin": "Super Admin",
    "security admin": "Security Admin",
    "data entry": "Data Entry",
    "production": "Production",
    "read-only": "Read Only",
    "guest": "Guest",
  }

  const displayRole = ROLE_LABEL_MAP[normalizedRole] || normalizedRole

  return (
    <>
      {showPopup && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.45)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 99999,
            backdropFilter: "blur(2px)",
          }}
          onClick={() => setShowPopup(false)}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "14px",
              padding: "28px 24px 22px",
              width: "100%",
              maxWidth: "340px",
              boxShadow: "0 20px 50px rgba(0,0,0,0.15)",
              border: "1px solid #e5e7eb",
              textAlign: "center",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{
              width: "48px", height: "48px",
              borderRadius: "50%",
              background: "#fef2f2",
              border: "1px solid #fecaca",
              margin: "0 auto 16px",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>

            <p style={{ margin: "0 0 6px", fontSize: "15px", fontWeight: "700", color: "#111827" }}>
              Access Restricted
            </p>

            <p style={{ margin: "0 0 12px", fontSize: "13px", color: "#6b7280", lineHeight: "1.55" }}>
              Your current role <strong>{displayRole}</strong> does not have permission.
            </p>

            <button
              onClick={() => setShowPopup(false)}
              style={{
                width: "100%",
                background: "#111827",
                color: "#ffffff",
                border: "none",
                borderRadius: "8px",
                padding: "11px",
                fontSize: "13.5px",
                fontWeight: "600",
                cursor: "pointer",
              }}
            >
              Understood
            </button>
          </div>
        </div>
      )}

      <div
        style={{
          display: "contents",
          cursor: hasAccess ? "default" : "not-allowed",
        }}
        onClickCapture={handleClickCapture}
      >
        <div style={{
          opacity: hasAccess ? 1 : 0.48,
          filter: hasAccess ? "none" : "grayscale(65%)",
          transition: "all 0.2s ease",
        }}>
          {children}
        </div>
      </div>
    </>
  )
}

export default RestrictedRoles