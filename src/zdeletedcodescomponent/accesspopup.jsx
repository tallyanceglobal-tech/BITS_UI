const AccessPopup = ({ showAccessPopup, setShowAccessPopup, userRole }) => {
  if (!showAccessPopup) return null
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.6)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 9999,
      }}
    >
      <div
        style={{
          backgroundColor: "#fff",
          padding: "35px",
          borderRadius: "15px",
          boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
          textAlign: "center",
          width: "350px",
        }}
      >
        <h2 style={{ color: "#ef4444", marginBottom: "15px" }}>Access Restricted</h2>
        <p style={{ marginBottom: "25px", color: "#475569", fontSize: "15px" }}>
          Your role is <b>{userRole.toUpperCase()}</b>. <br />
          You don't have permission to <b>submit fabrication entries</b>.
        </p>
        <button
          onClick={() => setShowAccessPopup(false)}
          style={{
            backgroundColor: "#2563eb",
            color: "white",
            padding: "10px 25px",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          OK
        </button>
      </div>
    </div>
  )
}

export default AccessPopup
