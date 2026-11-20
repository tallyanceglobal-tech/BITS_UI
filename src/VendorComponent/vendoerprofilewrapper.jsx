import { useState } from "react";
import { FiPlus, FiEye, FiEdit, FiTrash2, FiArrowLeft } from "react-icons/fi";
import VendorProfile from "./VendorProfile";
import RestrictedRoles from "../restrictedrolescomponent/restrictedrolescode";
import "../vendorcomponentdesigncomponent/vendorprofilewrapper.css";    
import { VendorInstructionsSection } from "./vendorcreationinstruction";

const VendorProfileWrapper = () => {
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
        return "Create Company Profile";
      case "display":
        return "Display Company Profile";
      case "alter":
        return "Alter Company Profile";
      case "delete":
        return "Delete Company Profile";
      default:
        return "";
    }
  };

  const getSectionIcon = () => {
    switch (activeSection) {
      case "create":
        return <FiPlus className="vp-section-icon" />;
      case "display":
        return <FiEye className="vp-section-icon" />;
      case "alter":
        return <FiEdit className="vp-section-icon" />;
      case "delete":
        return <FiTrash2 className="vp-section-icon" />;
      default:
        return null;
    }
  };

  if (activeSection) {
    return (
      <div className="vp-wrapper-container">
        <button className="vp-back-btn" onClick={handleBackToMenu}>
          <FiArrowLeft className="vp-back-icon" />
        </button>

        <div className="vp-content-wrapper">
          <div className="vp-content-section">
            <div className="vp-section-indicator">
              {getSectionIcon()}
              {getSectionTitle()}
            </div>

            <VendorProfile initialMode={activeSection} onBack={handleBackToMenu} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="vp-wrapper-container">
      <div className="vp-wrapper-header">
        <h1 className="vp-wrapper-title">Company Profile Management</h1>

        <div className="vp-crud-buttons">
          {/* CREATE - RESTRICTED */}
          <RestrictedRoles>
            <button
              className="vp-crud-btn vp-crud-btn-create"
              onClick={() => handleSectionChange("create")}
            >
              <FiPlus className="vp-crud-icon" />
              Create
            </button>
          </RestrictedRoles>

          {/* DISPLAY - ALWAYS ENABLED */}
          <button
            className="vp-crud-btn vp-crud-btn-display"
            onClick={() => handleSectionChange("display")}
          >
            <FiEye className="vp-crud-icon" />
            Display
          </button>

          {/* ALTER - RESTRICTED */}
          <RestrictedRoles>
            <button
              className="vp-crud-btn vp-crud-btn-alter"
              onClick={() => handleSectionChange("alter")}
            >
              <FiEdit className="vp-crud-icon" />
              Alter
            </button>
          </RestrictedRoles>

          {/* DELETE - RESTRICTED */}
          <RestrictedRoles>
            <button
              className="vp-crud-btn vp-crud-btn-delete"
              onClick={() => handleSectionChange("delete")}
            >
              <FiTrash2 className="vp-crud-icon" />
              Delete
            </button>
          </RestrictedRoles>
        </div>
      </div>
      <VendorInstructionsSection/>
    </div>
  );
};

export default VendorProfileWrapper;