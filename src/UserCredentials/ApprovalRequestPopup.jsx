import { useState, useEffect } from "react";
import { Clock, Mail, User, AlertCircle, CheckCircle, XCircle, RefreshCw } from "lucide-react";
import "../UserCredentialsDesign/approvalrequestpopup.css";

const ApprovalRequestPopup = ({
  isOpen,
  onClose,
  userEmail,
  status = "pending", // "pending", "approved", "rejected"
  onRetryLogin,
}) => {
  const [countdown, setCountdown] = useState(30)
  const [showRetryButton, setShowRetryButton] = useState(false)

  useEffect(() => {
    if (isOpen && status === "pending") {
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            setShowRetryButton(true)
            clearInterval(timer)
            return 0
          }
          return prev - 1
        })
      }, 1000)

      return () => clearInterval(timer)
    }
  }, [isOpen, status])

  useEffect(() => {
    if (status !== "pending") {
      setShowRetryButton(true)
    }
  }, [status])

  if (!isOpen) return null

  const getStatusConfig = () => {
    switch (status) {
      case "approved":
        return {
          icon: CheckCircle,
          color: "#28a745",
          title: "Access Approved! 🎉",
          message: "Your login request has been approved by the administrator. You can now access the system.",
          buttonText: "Login Now",
          buttonClass: "approval-success-btn",
        }
      case "rejected":
        return {
          icon: XCircle,
          color: "#dc3545",
          title: "Access Denied ❌",
          message:
            "Your login request has been rejected by the administrator. Don't worry - you can try to request approval again!",
          buttonText: "Request Approval Again",
          buttonClass: "approval-retry-btn",
        }
      default:
        return {
          icon: Clock,
          color: "#ffc107",
          title: "Approval Required ⏳",
          message: "Your login request has been sent to the administrator for approval. Please wait for confirmation.",
          buttonText: showRetryButton ? "Check Status" : `Please wait ${countdown}s`,
          buttonClass: "approval-pending-btn",
        }
    }
  }

  const config = getStatusConfig()
  const IconComponent = config.icon

  const handleButtonClick = () => {
    if (status === "approved") {
      onRetryLogin()
    } else if (status === "rejected") {
      // For rejected status, allow user to request approval again
      onRetryLogin()
    } else {
      // For pending status, check status again
      onRetryLogin()
    }
  }

  return (
    <div className="approval-popup-overlay">
      <div className="approval-popup">
        <div className="approval-popup-header">
          <div className="approval-icon" style={{ color: config.color }}>
            <IconComponent size={48} />
          </div>
          <h2 className="approval-title">{config.title}</h2>
          <button className="approval-close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="approval-popup-content">
          <div className="user-info">
            <div className="user-detail">
              <Mail size={16} />
              <span>{userEmail}</span>
            </div>
            <div className="user-detail">
              <User size={16} />
              <span>Requesting Access</span>
            </div>
          </div>

          <div className="approval-message">
            <p>{config.message}</p>
          </div>

          {status === "pending" && (
            <div className="approval-status-info">
              <div className="status-indicator">
                <div className="pulse-dot"></div>
                <span>Request Status: Pending Review</span>
              </div>
              <div className="admin-info">
                <AlertCircle size={16} />
                <span>Administrator will review your request shortly</span>
              </div>
            </div>
          )}

          {status === "approved" && (
            <div className="approval-success-info">
              <div className="success-checkmark">✅</div>
              <p>Welcome to Bellary Infotech Solutions!</p>
            </div>
          )}

          {status === "rejected" && (
            <div className="approval-error-info">
              <div className="retry-info">
                <RefreshCw size={24} className="retry-icon" />
                <p>
                  <strong>You can try to get approval again!</strong>
                </p>
                <p>
                  Click the button below to send a new approval request to the administrator. Sometimes requests are
                  rejected due to timing or other factors.
                </p>
                <div className="contact-info">
                  <p>If you continue to have issues, contact support:</p>
                  <strong>📧 info@bellaryinfotech.com</strong>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="approval-popup-actions">
          <button
            className={`approval-action-btn ${config.buttonClass}`}
            onClick={handleButtonClick}
            disabled={status === "pending" && !showRetryButton}
          >
            {status === "rejected" && <RefreshCw size={16} />}
            {config.buttonText}
          </button>

          <button className="approval-cancel-btn" onClick={onClose}>
            {status === "approved" ? "Maybe Later" : "Cancel"}
          </button>
        </div>

        <div className="approval-popup-footer">
          <p>Bellary Infotech Solutions - Secure Access Control</p>
        </div>
      </div>
    </div>
  )
}

export default ApprovalRequestPopup;
