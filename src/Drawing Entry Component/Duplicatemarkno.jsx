import { FaExclamationTriangle, FaTimes } from "react-icons/fa";
import "../Drawingentrydesign/DuplicateMarkNo.css";

const DuplicateMarkNo = ({ isOpen, onConfirm, onCancel, markNo, existingData }) => {
  if (!isOpen) return null;

  const handleCancel = (e) => {
    e?.stopPropagation();
    onCancel?.();
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      handleCancel();
    }
  };

  return (
    <div className="dmnOverlay" onClick={handleOverlayClick}>
      <div className="dmnModal" onClick={(e) => e.stopPropagation()}>
        <div className="dmnHeader">
          <div className="dmnHeaderContent">
            <FaExclamationTriangle className="dmnWarningIcon" />
            <h3 className="dmnTitle">Duplicate Mark Number Detected</h3>
          </div>
          <button onClick={handleCancel} className="dmnCloseButton" aria-label="Close">
            <FaTimes />
          </button>
        </div>

        <div className="dmnBody">
          <div className="dmnMessage">
            <p className="dmnMainText">
              The Mark Number <strong>"{markNo}"</strong> already exists in the database.
            </p>
            <p className="dmnSubText">
              Are you sure you want to proceed with saving this duplicate entry?
            </p>
          </div>

          {existingData && (
            <div className="dmnExistingData">
              <div style={{ padding: "12px", background: "#f8f9fa", borderRadius: "6px", fontSize: "14px" }}>
                <strong>Existing Record Details:</strong><br />
                Drawing No: <strong>{existingData.drawingNo}</strong><br />
                Building: <strong>{existingData.buildingName}</strong><br />
                Mark Weight: <strong>{existingData.markWeight}</strong> | Qty: <strong>{existingData.markQty}</strong><br />
                Created: <strong>{existingData.createdDate}</strong>
              </div>
            </div>
          )}

          <div className="dmnWarningBox">
            <FaExclamationTriangle className="dmnWarningBoxIcon" />
            <div className="dmnWarningText">
              <strong>Warning:</strong> Proceeding will create a duplicate entry in the system. This may cause data inconsistency issues.
            </div>
          </div>
        </div>

        <div className="dmnFooter">
          <button onClick={handleCancel} className="dmnButton dmnCancelButton">
            Cancel
          </button>
          <button onClick={onConfirm} className="dmnButton dmnConfirmButton">
            Proceed Anyway
          </button>
        </div>
      </div>
    </div>
  );
};

export default DuplicateMarkNo;