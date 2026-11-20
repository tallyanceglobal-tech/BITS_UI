import { useState } from "react";
import { FiSearch, FiFileText, FiChevronDown, FiInfo, FiCheckCircle, FiArrowRight } from "react-icons/fi";
import InspectionReportSearch from "../InspectionReportComponent/inspectionreportsearch";
import InspectionReport from "../InspectionReportComponent/inspectionreportt";
import RestrictedRoles from "../restrictedrolescomponent/restrictedrolescode";

const InspectionReportWrapper = () => {
  const [currentView, setCurrentView] = useState("selection");
  const [hovered, setHovered] = useState(null);

  if (currentView === "search") {
    return <InspectionReportSearch onBack={() => setCurrentView("selection")} />;
  }

  if (currentView === "new") {
    return <InspectionReport onBack={() => setCurrentView("selection")} />;
  }

  return (
    <RestrictedRoles>
      <div style={{  fontFamily: "'Segoe UI', sans-serif", padding: "32px 24px" }}>
        <div style={{ maxWidth: "760px", margin: "0 auto" }}>

          <div style={{ marginBottom: "22px" }}>
            <h2 style={{ margin: "0 0 3px", fontSize: "30px", fontWeight: "700", color: "#1a1a2e" }}>
              Inspection Reports
            </h2>
            <p style={{ margin: 0, fontSize: "16px", color: "#9ca3af" }}>
              Select an option to continue
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "22px" }}>
            <div
              onClick={() => setCurrentView("search")}
              onMouseEnter={() => setHovered("search")}
              onMouseLeave={() => setHovered(null)}
              style={{
                background: "#fff",
                border: `1.5px solid ${hovered === "search" ? "#4361ee" : "#e5e7eb"}`,
                borderRadius: "12px",
                padding: "16px 18px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                boxShadow: hovered === "search" ? "0 4px 16px rgba(67,97,238,0.1)" : "0 1px 3px rgba(0,0,0,0.05)",
                transition: "all 0.18s ease",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
               
                <div style={{
                  width: "40px", height: "40px", borderRadius: "10px",
                  background: hovered === "search" ? "#4361ee" : "#eef0fd",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "background 0.18s ease", flexShrink: 0,
                }}>
                  <FiSearch size={18} color={hovered === "search" ? "#fff" : "#4361ee"} />
                </div>
                <span style={{ fontSize: "14px", fontWeight: "600", color: "#1a1a2e" }}>
                  Inspection Report Search
                </span>
              </div>
              <FiChevronDown size={15} color="#9ca3af" style={{ transform: "rotate(-90deg)" }} />
            </div>

            <div
              onClick={() => setCurrentView("new")}
              onMouseEnter={() => setHovered("new")}
              onMouseLeave={() => setHovered(null)}
              style={{
                background: "#fff",
                border: `1.5px solid ${hovered === "new" ? "#4361ee" : "#e5e7eb"}`,
                borderRadius: "12px",
                padding: "16px 18px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                boxShadow: hovered === "new" ? "0 4px 16px rgba(67,97,238,0.1)" : "0 1px 3px rgba(0,0,0,0.05)",
                transition: "all 0.18s ease",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{
                  width: "40px", height: "40px", borderRadius: "10px",
                  background: hovered === "new" ? "#4361ee" : "#eef0fd",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "background 0.18s ease", flexShrink: 0,
                }}>
                  <FiFileText size={18} color={hovered === "new" ? "#fff" : "#4361ee"} />
                </div>
                <span style={{ fontSize: "14px", fontWeight: "600", color: "#1a1a2e" }}>
                  New Inspection Report
                </span>
              </div>
              <FiChevronDown size={15} color="#9ca3af" style={{ transform: "rotate(-90deg)" }} />
            </div>
          </div>

          <div style={{
            background: "#fff",
            border: "1px solid #e5e7eb",
            borderRadius: "12px",
            padding: "16px 18px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "12px" }}>
              <FiInfo size={13} color="#4361ee" />
              <span style={{ fontSize: "11px", fontWeight: "700", color: "#4361ee", letterSpacing: "0.05em", textTransform: "uppercase" }}>
                How to use
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {[
                { icon: <FiSearch size={13} color="#4361ee" />, text: "Click Inspection Report Search to find and view existing inspection records." },
                { icon: <FiFileText size={13} color="#4361ee" />, text: "Click New Inspection Report to create and submit a fresh inspection entry." },
                { icon: <FiCheckCircle size={13} color="#4361ee" />, text: "Fill in all required fields in the form and submit to save the record." },
                { icon: <FiArrowRight size={13} color="#4361ee" />, text: "Use the Back button on any screen to return to this selection page." },
              ].map((item, i) => (
                <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
                  <div style={{ marginTop: "1px", flexShrink: 0 }}>{item.icon}</div>
                  <span style={{ fontSize: "12px", color: "#6b7280", lineHeight: "1.5" }}>{item.text}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </RestrictedRoles>
  );
};

export default InspectionReportWrapper;