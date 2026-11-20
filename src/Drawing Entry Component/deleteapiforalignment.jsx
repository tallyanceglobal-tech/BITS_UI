const DeleteDrawingEntryAlignment = ({ isOpen, onConfirm, onCancel, itemData }) => {
  if (!isOpen) return null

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
          padding: "30px",
          borderRadius: "12px",
          boxShadow: "0 6px 30px rgba(0,0,0,0.35)",
          maxWidth: "400px",
          textAlign: "center",
        }}
      >
        <h3 style={{ fontSize: "20px", fontWeight: "bold", marginBottom: "16px", color: "#dc2626" }}>Confirm Delete</h3>
        <p style={{ fontSize: "14px", color: "#555", marginBottom: "12px" }}>
          Are you sure you want to delete this entry?
        </p>
        {itemData && (
          <div
            style={{
              marginBottom: "20px",
              textAlign: "left",
              backgroundColor: "#f8f9fa",
              padding: "12px",
              borderRadius: "8px",
            }}
          >
            <p style={{ margin: "4px 0", fontSize: "13px" }}>
              <strong>Drawing No:</strong> {itemData.drawingNo || "-"}
            </p>
            <p style={{ margin: "4px 0", fontSize: "13px" }}>
              <strong>Mark No:</strong> {itemData.markNo || "-"}
            </p>
            <p style={{ margin: "4px 0", fontSize: "13px" }}>
              <strong>Type:</strong> {itemData.displayType || itemData.dataSource || "-"}
            </p>
          </div>
        )}
        <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
          <button
            onClick={onCancel}
            style={{
              padding: "10px 24px",
              backgroundColor: "#e5e7eb",
              color: "#374151",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "500",
            }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            style={{
              padding: "10px 24px",
              backgroundColor: "#dc2626",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

export default DeleteDrawingEntryAlignment;
