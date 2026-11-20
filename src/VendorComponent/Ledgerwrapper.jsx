import { useState } from "react";
import { FiPlus, FiEye, FiEdit, FiTrash2, FiArrowLeft } from "react-icons/fi";
import LedgerCreation from "../VendorComponent/LedgerCreation";
import RestrictedRoles from "../restrictedrolescomponent/restrictedrolescode";  
import "../vendorcomponentdesigncomponent/ledgerwrapper.css";

const LedgerCreationWrapper = () => {
  const [activeSection, setActiveSection] = useState(null);

  const handleSectionChange = (section) => {
    setActiveSection(section);
  };

  const handleBackToMenu = () => {
    setActiveSection(null);
  };

  const getSectionTitle = () => {
    switch (activeSection) {
      case "create": return "Create New Ledger";
      case "display": return "Display Ledger";
      case "alter": return "Alter Ledger";
      case "delete": return "Delete Ledger";
      default: return "";
    }
  };

  const getSectionIcon = () => {
    switch (activeSection) {
      case "create": return <FiPlus className="ledger-section-icon" />;
      case "display": return <FiEye className="ledger-section-icon" />;
      case "alter": return <FiEdit className="ledger-section-icon" />;
      case "delete": return <FiTrash2 className="ledger-section-icon" />;
      default: return null;
    }
  };

  if (activeSection) {
    return (
      <div className="ledger-wrapper-container">
        <button className="ledger-back-btn" onClick={handleBackToMenu}>
          <FiArrowLeft className="ledger-back-icon" />
        </button>

        <div className="ledger-content-wrapper">
          <div className="ledger-content-section">
            <div className="ledger-section-indicator">
              {getSectionIcon()}
              {getSectionTitle()}
            </div>

            <LedgerCreation initialMode={activeSection} onBack={handleBackToMenu} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ledger-wrapper-container">
      <div className="ledger-wrapper-header">
        <h1 className="ledger-wrapper-title">Choose Ledgers</h1>

        <div className="ledger-crud-buttons">
          {/* CREATE - RESTRICTED */}
          <RestrictedRoles>
            <button
              className="ledger-crud-btn ledger-crud-btn-create"
              onClick={() => handleSectionChange("create")}
              style={{ backgroundColor: "#0a152f", color: "#ffffff" }}
            >
              <FiPlus className="ledger-crud-icon" />
              Create
            </button>
          </RestrictedRoles>

          {/* DISPLAY - ALWAYS ENABLED (NO RESTRICTION) */}
          <button
            className="ledger-crud-btn ledger-crud-btn-display"
            onClick={() => handleSectionChange("display")}
            style={{ backgroundColor: "#0a152f", color: "#ffffff" }}
          >
            <FiEye className="ledger-crud-icon" />
            Display
          </button>

          {/* ALTER - RESTRICTED */}
          <RestrictedRoles>
            <button
              className="ledger-crud-btn ledger-crud-btn-alter"
              onClick={() => handleSectionChange("alter")}
              style={{ backgroundColor: "#0a152f", color: "#ffffff" }}
            >
              <FiEdit className="ledger-crud-icon" />
              Alter
            </button>
          </RestrictedRoles>

          {/* DELETE - RESTRICTED */}
          <RestrictedRoles>
            <button
              className="ledger-crud-btn ledger-crud-btn-delete"
              onClick={() => handleSectionChange("delete")}
              style={{ backgroundColor: "#0a152f", color: "#ffffff" }}
            >
              <FiTrash2 className="ledger-crud-icon" />
              Delete
            </button>
          </RestrictedRoles>
        </div>
      </div>
    </div>
  );
};

export default LedgerCreationWrapper;