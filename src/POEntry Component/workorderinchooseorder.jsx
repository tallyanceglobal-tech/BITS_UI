import { useState } from "react";
import { FiPlus, FiEye, FiEdit, FiTrash2, FiArrowLeft } from "react-icons/fi";
import POEntry from "../POEntry Component/PoEntry";
import PoentrydatabseseTable from "../POEntry Component/POentryDatabaseTable";
import "../vendorcomponentdesigncomponent/ledgerwrapper.css";

const WorkOrderChoose = () => {
  const [activeSection, setActiveSection] = useState(null);

  const handleSectionChange = (section) => {
    setActiveSection(section);
  };

  const handleBackToMenu = () => {
    setActiveSection(null);
  };

  const getSectionTitle = () => {
    switch (activeSection) {
      case "create":
        return "Create New Work Order";
      case "display":
        return "Display Work Order";
      case "alter":
        return "Alter Work Order";
      case "delete":
        return "Delete Work Order";
      default:
        return "";
    }
  };

  const getSectionIcon = () => {
    switch (activeSection) {
      case "create":
        return <FiPlus className="ledger-section-icon" />;
      case "display":
        return <FiEye className="ledger-section-icon" />;
      case "alter":
        return <FiEdit className="ledger-section-icon" />;
      case "delete":
        return <FiTrash2 className="ledger-section-icon" />;
      default:
        return null;
    }
  };

  if (activeSection) {
    return (
      <div className="ledger-wrapper-container">
        <div className="ledger-content-wrapper">
          <div className="ledger-content-section">
            <div className="ledger-section-indicator">
              <button className="ledger-back-btn" onClick={handleBackToMenu}>
                <FiArrowLeft className="ledger-back-icon" />
              </button>
              {getSectionIcon()}
              {getSectionTitle()}
            </div>

            {activeSection === "create" ? (
              <POEntry onBack={handleBackToMenu} />
            ) : (
              <PoentrydatabseseTable mode={activeSection} />
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ledger-wrapper-container">
      <div className="ledger-wrapper-header">
        <h1 className="ledger-wrapper-title">Choose Work Orders</h1>

        <div className="ledger-crud-buttons">
          <button
            className="ledger-crud-btn ledger-crud-btn-create"
            onClick={() => handleSectionChange("create")}
            style={{ backgroundColor: "#0a152f", color: "#ffffff" }}
          >
            <FiPlus className="ledger-crud-icon" />
            Create
          </button>

          <button
            className="ledger-crud-btn ledger-crud-btn-display"
            onClick={() => handleSectionChange("display")}
            style={{ backgroundColor: "#0a152f", color: "#ffffff" }}
          >
            <FiEye className="ledger-crud-icon" />
            Display
          </button>

          <button
            className="ledger-crud-btn ledger-crud-btn-alter"
            onClick={() => handleSectionChange("alter")}
            style={{ backgroundColor: "#0a152f", color: "#ffffff" }}
          >
            <FiEdit className="ledger-crud-icon" />
            Alter
          </button>

          <button
            className="ledger-crud-btn ledger-crud-btn-delete"
            onClick={() => handleSectionChange("delete")}
            style={{ backgroundColor: "#0a152f", color: "#ffffff" }}
          >
            <FiTrash2 className="ledger-crud-icon" />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default WorkOrderChoose;