export const InstructionsSection = () => {
  const steps = [
    {
      label: "Select Client Name",
      detail: "Choose a client from the dropdown. The list is searchable — type to filter. Work Orders will load automatically once a client is selected.",
      color: "#3b82f6",
      bg: "#eff6ff",
      border: "#bfdbfe",
    },
    {
      label: "Select Work Order",
      detail: "Pick the relevant Work Order for the client. This will automatically fetch all Service Descriptions and RA Numbers linked to that order.",
      color: "#8b5cf6",
      bg: "#f5f3ff",
      border: "#ddd6fe",
    },
    {
      label: "Select Service Description",
      detail: "Choose the Service Description. The system will detect the Data Module (Fabrication, Erection, Alignment, Painting, etc.) and load RA Numbers accordingly.",
      color: "#f59e0b",
      bg: "#fffbeb",
      border: "#fde68a",
    },
    {
      label: "Select RA No",
      detail: "Choose the RA Number assigned to the Work Order. RA Numbers are filtered by module type. If none appear, no entries exist for the selected service.",
      color: "#10b981",
      bg: "#f0fdf4",
      border: "#bbf7d0",
    },
    {
      label: "Search Records",
      detail: "Press Search or hit Enter / Space to load all production records matching your selection. Results will show Drawing No, Mark No, Qty, Weight, Status, and available actions.",
      color: "#ef4444",
      bg: "#fef2f2",
      border: "#fecaca",
    },
    {
      label: "Edit a Record",
      detail: "Click the Edit icon on any row to open that entry in its respective module editor (Fabrication, Erection, Alignment, etc.) for modifications.",
      color: "#0ea5e9",
      bg: "#f0f9ff",
      border: "#bae6fd",
    },
    {
      label: "Delete a Record",
      detail: "Click the Delete icon on a row to permanently remove that entry. A confirmation dialog will appear before deletion is processed.",
      color: "#f43f5e",
      bg: "#fff1f2",
      border: "#fecdd3",
    },
    {
      label: "New Entry",
      detail: "Click New Entry to open the full Fabrication Wrapper and create new production entries across any module (Fabrication, Erection, Alignment, Painting).",
      color: "#6366f1",
      bg: "#eef2ff",
      border: "#c7d2fe",
    },
    {
      label: "Refresh Data",
      detail: "After saving or editing records in another module, click Refresh to reload the table with the latest data from the server without changing your filter selections.",
      color: "#14b8a6",
      bg: "#f0fdfa",
      border: "#99f6e4",
    },
  ];

  return (
    <div
      style={{
        marginTop: "20px",
        background: "#ffffff",
        borderRadius: "10px",
        border: "1px solid #e2e8f0",
        overflow: "hidden",
        boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          padding: "10px 16px",
          background: "#f8fafc",
          borderBottom: "1px solid #e2e8f0",
        }}
      >
        <div
          style={{
            width: "22px",
            height: "22px",
            borderRadius: "6px",
            background: "linear-gradient(135deg, #f59e0b, #ef4444)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
            <circle cx="5.5" cy="5.5" r="4.5" stroke="white" strokeWidth="1.2" />
            <path d="M5.5 5v3M5.5 3.5v.5" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </div>
        <span
          style={{
            fontSize: "11.5px",
            fontWeight: "700",
            color: "#374151",
            textTransform: "uppercase",
            letterSpacing: "0.07em",
          }}
        >
          How to use Production Module
        </span>
        <span
          style={{
            marginLeft: "auto",
            display: "inline-flex",
            alignItems: "center",
            gap: "4px",
            padding: "2px 8px",
            background: "#fef3c7",
            border: "1px solid #fde68a",
            borderRadius: "20px",
            fontSize: "10.5px",
            fontWeight: "600",
            color: "#92400e",
          }}
        >
          ★ Click Refresh after any edit to get latest data
        </span>
      </div>

      <div style={{ padding: "4px 0 6px" }}>
        {steps.map((step, idx) => (
          <div
            key={idx}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "12px",
              padding: "9px 16px",
              borderBottom: idx < steps.length - 1 ? "1px solid #f8fafc" : "none",
              transition: "background 0.1s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "#fafbfc"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
          >
            <div
              style={{
                width: "22px",
                height: "22px",
                borderRadius: "50%",
                background: step.bg,
                border: `1.5px solid ${step.border}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                marginTop: "1px",
                fontSize: "10px",
                fontWeight: "800",
                color: step.color,
              }}
            >
              {idx + 1}
            </div>
            <div style={{ flex: 1 }}>
              <span
                style={{
                  display: "inline-block",
                  fontSize: "12px",
                  fontWeight: "700",
                  color: step.color,
                  marginBottom: "2px",
                }}
              >
                {step.label}
              </span>
              <p
                style={{
                  margin: 0,
                  fontSize: "12px",
                  color: "#6b7280",
                  lineHeight: "1.5",
                }}
              >
                {step.detail}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};