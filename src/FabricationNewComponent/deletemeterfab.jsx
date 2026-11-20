import React from 'react';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';
import { MdDelete, MdWarning } from 'react-icons/md';
import '../Fabrication Design/deletemeterfab.css';

const DeleteConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  isDeleting = false,
  title = "Confirm Delete",
  message = "Are you sure you want to delete this record? This action cannot be undone.",
  itemDetails = null,
  deleteButtonText = "Delete",
  cancelButtonText = "Cancel"
}) => {
  if (!isOpen) return null;

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && !isDeleting) {
      onClose();
    }
  };

  const handleConfirm = () => {
    if (!isDeleting) {
      onConfirm();
    }
  };

  const handleCancel = () => {
    if (!isDeleting) {
      onClose();
    }
  };

  return (
    <div className="delete-modal-overlay" onClick={handleOverlayClick}>
      <div className="delete-modal-container">
        {/* Header */}
        <div className="delete-modal-header">
          <div className="delete-modal-header-content">
            <MdWarning className="delete-modal-warning-icon" />
            <h3 className="delete-modal-title">{title}</h3>
          </div>
          {!isDeleting && (
            <button 
              className="delete-modal-close-button" 
              onClick={onClose}
              aria-label="Close modal"
            >
              ✕
            </button>
          )}
        </div>

        {/* Content */}
        <div className="delete-modal-content">
          <div className="delete-modal-message">
            {message}
          </div>
          
          {/* Item Details */}
          {itemDetails && (
            <div className="delete-modal-item-details">
              <div className="delete-modal-details-header">
                <strong>Record Details:</strong>
              </div>
              <div className="delete-modal-details-grid">
                {Object.entries(itemDetails).map(([key, value]) => (
                  <div key={key} className="delete-modal-detail-item">
                    <span className="delete-modal-detail-label">
                      {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}:
                    </span>
                    <span className="delete-modal-detail-value">
                      {value || '-'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Warning Message */}
          <div className="delete-modal-warning">
            <MdWarning className="delete-modal-warning-small-icon" />
            <span>This action is permanent and cannot be undone.</span>
          </div>
        </div>

        {/* Actions */}
        <div className="delete-modal-actions">
          <button
            className="delete-modal-cancel-button"
            onClick={handleCancel}
            disabled={isDeleting}
          >
            {cancelButtonText}
          </button>
          <button
            className="delete-modal-delete-button"
            onClick={handleConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <AiOutlineLoading3Quarters className="delete-modal-loading-icon" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <MdDelete />
                <span>{deleteButtonText}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmationModal;
