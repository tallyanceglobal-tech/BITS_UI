import { CheckCircle, AlertTriangle, X } from "lucide-react";
import "../UserCredentialsDesign/approveagainpopup.css";

const ApproveAgainPopup = ({ isOpen, onClose, userEmail, onConfirm, isLoading }) => {
  if (!isOpen) return null

  return (
    <div className="approve-again-overlay">
      <div className="approve-again-popup">
        <div className="approve-again-header">
          <div className="approve-again-icon">
            <CheckCircle size={32} color="#28a745" />
          </div>
          <h3>Approve User Again?</h3>
          <button className="approve-again-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="approve-again-content">
          <div className="user-email-display">
            <strong>{userEmail}</strong>
          </div>

          <p>This user was previously rejected. Are you sure you want to approve them now?</p>

          <div className="approve-again-warning">
            <AlertTriangle size={16} />
            <span>This will allow the user to access the system immediately.</span>
          </div>
        </div>

        <div className="approve-again-actions">
          <button className="approve-again-confirm" onClick={onConfirm} disabled={isLoading}>
            {isLoading ? (
              <>
                <div className="approve-again-spinner"></div>
                Approving...
              </>
            ) : (
              <>
                <CheckCircle size={16} />
                Yes, Approve
              </>
            )}
          </button>
          <button className="approve-again-cancel" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

export default ApproveAgainPopup;
