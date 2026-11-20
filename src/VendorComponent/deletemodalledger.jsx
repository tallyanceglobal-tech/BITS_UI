import { FiAlertTriangle, FiX } from "react-icons/fi";
import "../vendorcomponentdesigncomponent/deletemodal.css";

const DeleteConfirmationModal = ({ clientName, onConfirm, onCancel, loading }) => {
  return (
    <div className="delete-modal-overlay">
      <div className="delete-modal-container">
        <div className="delete-modal-header">
          <div className="delete-modal-icon-container">
            <FiAlertTriangle className="delete-modal-warning-icon" />
          </div>
          <button onClick={onCancel} className="delete-modal-close-btn" disabled={loading}>
            <FiX className="delete-modal-close-icon" />
          </button>
        </div>

        <div className="delete-modal-content">
          <h3 className="delete-modal-title">Delete Client</h3>
          <p className="delete-modal-message">
            Are you sure you want to delete <strong>"{clientName}"</strong>?
          </p>
          <p className="delete-modal-warning">
            This action cannot be undone. All client data will be permanently removed from the system.
          </p>
        </div>

        <div className="delete-modal-actions">
          <button onClick={onCancel} className="delete-modal-cancel-btn" disabled={loading}>
            Cancel
          </button>
          <button onClick={onConfirm} className="delete-modal-confirm-btn" disabled={loading}>
            {loading ? "Deleting..." : "Delete Client"}
          </button>
        </div>
      </div>
    </div>
  )
}

export default DeleteConfirmationModal;
