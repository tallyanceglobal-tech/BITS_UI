import React from "react";
import { FiAlertTriangle } from "react-icons/fi";

const ConfirmModal = ({ isOpen, onClose, onConfirm, message }) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0, 0, 0, 0.55)",
        backdropFilter: "blur(3px)",
        WebkitBackdropFilter: "blur(3px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 99999,
        padding: "16px",
        animation: "cm-fade-in 0.15s ease",
      }}
    >
      <style>{`
        @keyframes cm-fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes cm-slide-up {
          from { opacity: 0; transform: translateY(12px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>

      <div
        style={{
          background: "#ffffff",
          borderRadius: "14px",
          padding: "28px 28px 24px",
          maxWidth: "400px",
          width: "100%",
          boxShadow: "0 20px 60px rgba(0,0,0,0.18), 0 4px 16px rgba(0,0,0,0.1)",
          border: "1px solid #f1f5f9",
          animation: "cm-slide-up 0.18s ease",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        }}
      >
        <div
          style={{
            width: "52px",
            height: "52px",
            borderRadius: "50%",
            background: "linear-gradient(135deg, #fef3c7, #fee2e2)",
            border: "1.5px solid #fde68a",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "16px",
            color: "#d97706",
            flexShrink: 0,
          }}
        >
          <FiAlertTriangle size={22} />
        </div>

        <h3
          style={{
            margin: "0 0 8px",
            fontSize: "16px",
            fontWeight: "700",
            color: "#1e293b",
            letterSpacing: "0.01em",
          }}
        >
          Confirm Deletion
        </h3>

        <p
          style={{
            margin: "0 0 10px",
            fontSize: "13.5px",
            color: "#475569",
            lineHeight: "1.55",
          }}
        >
          {message}
        </p>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "7px 14px",
            background: "#fff7ed",
            border: "1px solid #fed7aa",
            borderRadius: "7px",
            marginBottom: "22px",
            fontSize: "12px",
            color: "#c2410c",
            fontWeight: "500",
          }}
        >
          <span style={{ fontSize: "13px" }}>⚠️</span>
          Once deleted, this action <strong style={{ fontWeight: "700", marginLeft: "3px" }}>cannot be undone.</strong>
        </div>

        <div
          style={{
            display: "flex",
            gap: "10px",
            width: "100%",
          }}
        >
          <button
            onClick={onClose}
            style={{
              flex: 1,
              height: "38px",
              background: "transparent",
              color: "#64748b",
              border: "1.5px solid #e2e8f0",
              borderRadius: "8px",
              fontFamily: "inherit",
              fontSize: "13px",
              fontWeight: "600",
              cursor: "pointer",
              transition: "background 0.15s, color 0.15s, border-color 0.15s",
              letterSpacing: "0.01em",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#f1f5f9";
              e.currentTarget.style.color = "#1e293b";
              e.currentTarget.style.borderColor = "#cbd5e1";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "#64748b";
              e.currentTarget.style.borderColor = "#e2e8f0";
            }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            style={{
              flex: 1,
              height: "38px",
              background: "linear-gradient(135deg, #ef4444, #dc2626)",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontFamily: "inherit",
              fontSize: "13px",
              fontWeight: "700",
              cursor: "pointer",
              boxShadow: "0 2px 10px rgba(239, 68, 68, 0.3)",
              transition: "opacity 0.15s, box-shadow 0.15s",
              letterSpacing: "0.01em",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = "0.88";
              e.currentTarget.style.boxShadow = "0 4px 16px rgba(239, 68, 68, 0.4)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = "1";
              e.currentTarget.style.boxShadow = "0 2px 10px rgba(239, 68, 68, 0.3)";
            }}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;