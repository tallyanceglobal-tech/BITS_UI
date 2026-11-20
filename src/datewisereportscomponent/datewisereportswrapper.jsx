import { useState, useRef, useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { CiCalendarDate } from "react-icons/ci";
import { LuFileText, LuFactory, LuChevronDown } from "react-icons/lu";
import DrawingEntryReport from "../datewisereportscomponent/drawingentrydatawisereport";
import ProductionReport from "../datewisereportscomponent/productiondatawisereports";
import "../designdatawisereportscomponent/designdatawisereport.css";

const DataWiseReportSelection = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState(null);
  const [selectedDrawingType, setSelectedDrawingType] = useState(null);
  const [selectedProductionType, setSelectedProductionType] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);  

  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleMenu = (tab) => {
    setActiveTab(tab);
    setOpenMenu((prev) => (prev === tab ? null : tab));
  };

  const selectDrawingType = (type) => {
    setSelectedDrawingType(type);
    setOpenMenu(null);
  };

  const selectProductionType = (type) => {
    setSelectedProductionType(type);
    setOpenMenu(null);
  };

  const drawingTypes = [
    "Drawing Entry",
    "Erection Drawing Entry",
    "Alignment Drawing Entry",
    "Painting Drawing Entry",
  ];

  const productionTypes = ["Fabrication", "Erection", "Alignment", "Painting"];

  return (
    <div className="data-wise-report-rose-container">
      {/* Header */}
      <div className="data-wise-report-lotus-header">
        <button className="data-wise-report-tulip-back-btn" onClick={onBack}>
          <ArrowLeft size={18} />
          Back to Reports
        </button>

        <div className="header-right-title">
          <CiCalendarDate size={32} />
          <h2>Data Wise Reports</h2>
        </div>

        <div style={{ width: "120px" }} /> {/* spacer */}
      </div>

      {/* Tabs */}
      <div
        className="data-wise-report-daisy-tabs"
        style={{
          position: "relative",
          display: "flex",
          gap: "12px",
          margin: "1.5rem 0 2rem",
        }}
        ref={menuRef}
      >
        {/* Drawing Tab */}
        <div style={{ position: "relative", flex: 1 }}>
          <button
            className={`data-wise-report-daisy-tab ${activeTab === "drawing" ? "active" : ""}`}
            onClick={() => toggleMenu("drawing")}
            style={{
              width: "100%",
              height: "54px",
              padding: "0 1.25rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: "1.05rem",
              fontWeight: "500",
              borderRadius: "8px",
              transition: "all 0.2s",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <LuFileText size={20} />
              <span>{selectedDrawingType || "Drawing Entry"}</span>
            </div>
            <LuChevronDown
              size={18}
              style={{
                transition: "transform 0.25s ease",
                transform: openMenu === "drawing" ? "rotate(180deg)" : "rotate(0deg)",
              }}
            />
          </button>

          {openMenu === "drawing" && (
            <div
              className="dropdown-menu"
              style={{
                width: "100%",
                position: "absolute",
                top: "calc(100% + 6px)",
                left: 0,
                backgroundColor: "white",
                borderRadius: "8px",
                boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
                zIndex: 100,
                overflow: "hidden",
                border: "1px solid #e2e8f0",
              }}
            >
              {drawingTypes.map((type) => (
                <div
                  key={type}
                  className="dropdown-item"
                  onClick={() => selectDrawingType(type)}
                  style={{
                    padding: "12px 1.25rem",
                    cursor: "pointer",
                    fontSize: "1rem",
                    transition: "background-color 0.15s",
                  }}
                >
                  {type}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Production Tab */}
        <div style={{ position: "relative", flex: 1 }}>
          <button
            className={`data-wise-report-daisy-tab ${activeTab === "production" ? "active" : ""}`}
            onClick={() => toggleMenu("production")}
            style={{
              width: "100%",
              height: "54px",
              padding: "0 1.25rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: "1.05rem",
              fontWeight: "500",
              borderRadius: "8px",
              transition: "all 0.2s",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <LuFactory size={20} />
              <span>{selectedProductionType || "Production"}</span>
            </div>
            <LuChevronDown
              size={18}
              style={{
                transition: "transform 0.25s ease",
                transform: openMenu === "production" ? "rotate(180deg)" : "rotate(0deg)",
              }}
            />
          </button>

          {openMenu === "production" && (
            <div
              className="dropdown-menu"
              style={{
                width: "100%",
                position: "absolute",
                top: "calc(100% + 6px)",
                left: 0,
                backgroundColor: "white",
                borderRadius: "8px",
                boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
                zIndex: 100,
                overflow: "hidden",
                border: "1px solid #e2e8f0",
              }}
            >
              {productionTypes.map((type) => (
                <div
                  key={type}
                  className="dropdown-item"
                  onClick={() => selectProductionType(type)}
                  style={{
                    padding: "12px 1.25rem",
                    cursor: "pointer",
                    fontSize: "1rem",
                    transition: "background-color 0.15s",
                  }}
                >
                  {type}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Report Content */}
      <div className="report-content-container">
        {activeTab === "drawing" && selectedDrawingType && (
          <div>
            {/* <h3 className="report-heading">
              {selectedDrawingType} Date wise Report
            </h3> */}
            <DrawingEntryReport selectedType={selectedDrawingType} />
          </div>
        )}

        {activeTab === "production" && selectedProductionType && (
          <div>
            {/* <h3 className="report-heading">
              {selectedProductionType} Date wise Report
            </h3> */}
            <ProductionReport selectedService={selectedProductionType} />
          </div>
        )}

        {activeTab &&
          ((!selectedDrawingType && activeTab === "drawing") ||
            (!selectedProductionType && activeTab === "production")) && (
            <div className="select-prompt">
              Please select a report type to view the data
            </div>
          )}
      </div>
    </div>
  );
};

export default DataWiseReportSelection;