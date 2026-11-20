import { useState, useEffect } from "react";
import { CheckCircle, XCircle, Clock, User, Mail, Calendar, Eye, Filter, RefreshCw } from "lucide-react";
import axios from "axios";
import API_NATURAL from "../config/api";
import ApproveAgainPopup from "../UserCredentials/Approvalagainrequest";
import "../Design Component/admindashboard.css";

const ActualNewAdmin = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState("all")
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(null)
  const [showApproveAgainPopup, setShowApproveAgainPopup] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [toast, setToast] = useState({
    show: false,
    type: "success",
    title: "",
    message: "",
  })

  const getAuthToken = () => {
    const token = localStorage.getItem("authToken")
    console.log("Retrieved token:", token ? "Token exists" : "No token found")
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser)
        console.log("User email:", userData.email)
        console.log("Is admin:", userData.email === "info@bellaryinfotech.com")
      } catch (error) {
        console.error("Error parsing user data:", error)
      }
    }
    return token
  }

  const fetchRequests = async (type = "all") => {
    try {
      setLoading(true)
      const token = getAuthToken()
      if (!token) {
        throw new Error("No authentication token found")
      }
      let endpoint = "/admin/dashboard/requests"
      if (type === "pending") endpoint += "/pending"
      else if (type === "approved") endpoint += "/approved"
      else if (type === "rejected") endpoint += "/rejected"

      const response = await axios.get(`${API_NATURAL.API_URL}${endpoint}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      setRequests(response.data)
    } catch (error) {
      console.error("Failed to fetch requests:", error)
      showToast("error", "Error", "Failed to fetch requests")
    } finally {
      setLoading(false)
    }
  }

  const handleApprovalAction = async (requestId, email, action) => {
    try {
      setActionLoading(requestId)
      const token = getAuthToken()
      if (!token) {
        throw new Error("No authentication token found")
      }

      const response = await axios.post(
        `${API_NATURAL.API_URL}/admin/dashboard/action`,
        {
          requestId: requestId,
          email: email,
          action: action,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      )

      const actionText = action === "approve" ? "approved" : "rejected"
      const icon = action === "approve" ? "✅" : "❌"

      const toastMessages = {
        approve: {
          title: `${icon} User Approved Successfully!`,
          message: `${email} has been approved and can now access the system. They will be notified of the approval.`,
        },
        reject: {
          title: `${icon} User Access Denied`,
          message: `${email} has been rejected. They can request approval again if needed.`,
        },
      }

      showToast("success", toastMessages[action].title, toastMessages[action].message)
      fetchRequests(activeTab)
    } catch (error) {
      console.error("Failed to process action:", error)
      showToast("error", "Action Failed", error.response?.data || "Failed to process the action")
    } finally {
      setActionLoading(null)
    }
  }

  const handleApproveAgain = (request) => {
    setSelectedRequest(request)
    setShowApproveAgainPopup(true)
  }

  const confirmApproveAgain = async () => {
    if (!selectedRequest) return

    try {
      setActionLoading(selectedRequest.id)
      await handleApprovalAction(selectedRequest.id, selectedRequest.email, "approve")
      setShowApproveAgainPopup(false)
      setSelectedRequest(null)
    } catch (error) {
      console.error("Failed to approve again:", error)
    } finally {
      setActionLoading(null)
    }
  }

  const showToast = (type, title, message) => {
    setToast({
      show: true,
      type,
      title,
      message,
    })
    setTimeout(() => {
      setToast({ ...toast, show: false })
    }, 6000)
  }

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    fetchRequests(tab)
  }

  const formatDateTime = (datetime) => {
    return new Date(datetime).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      Pending: { icon: Clock, color: "orange", bg: "#fff3cd" },
      Approved: { icon: CheckCircle, color: "green", bg: "#d4edda" },
      Rejected: { icon: XCircle, color: "red", bg: "#f8d7da" },
    }
    const config = statusConfig[status] || statusConfig.Pending
    const IconComponent = config.icon
    return (
      <span
        className="status-badge"
        style={{
          backgroundColor: config.bg,
          color: config.color,
          border: `1px solid ${config.color}`,
        }}
      >
        <IconComponent size={14} />
        {status}
      </span>
    )
  }

  const getTabCounts = () => {
    const counts = {
      all: requests.length,
      pending: requests.filter((r) => r.status === "Pending").length,
      approved: requests.filter((r) => r.status === "Approved").length,
      rejected: requests.filter((r) => r.status === "Rejected").length,
    }
    return counts
  }

  useEffect(() => {
    fetchRequests("all")

    const showAdminWelcome = () => {
      const pendingCount = requests.filter((r) => r.status === "Pending").length
      if (pendingCount > 0) {
        showToast(
          "info",
          "👋 Welcome Back, Admin!",
          `You have ${pendingCount} pending login request${pendingCount > 1 ? "s" : ""} awaiting your review.`,
        )
      } else {
        showToast(
          "success",
          "👋 Welcome Back, Admin!",
          "All login requests have been processed. System is running smoothly!",
        )
      }
    }

    const timer = setTimeout(showAdminWelcome, 1500)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (requests.length > 0) {
      const pendingCount = requests.filter((r) => r.status === "Pending").length
      if (pendingCount > 0) {
        const lastShown = localStorage.getItem("lastAdminNotification")
        const now = Date.now()
        if (!lastShown || now - Number.parseInt(lastShown) > 300000) {
          showToast(
            "info",
            "📋 Pending Requests Update",
            `${pendingCount} user${pendingCount > 1 ? "s are" : " is"} waiting for access approval.`,
          )
          localStorage.setItem("lastAdminNotification", now.toString())
        }
      }
    }
  }, [requests])

  const filteredRequests =
    activeTab === "all" ? requests : requests.filter((request) => request.status.toLowerCase() === activeTab)

  const tabCounts = getTabCounts()

  return (
    <div className="admin-dashboard">
      {/* Enhanced Toast Notification */}
      {toast.show && (
        <div className={`admin-toast admin-toast-${toast.type}`}>
          <div className="admin-toast-content">
            <div className="admin-toast-title">{toast.title}</div>
            <div className="admin-toast-message">{toast.message}</div>
          </div>
          <button className="admin-toast-close" onClick={() => setToast({ ...toast, show: false })}>
            ×
          </button>
          <div className="admin-toast-progress"></div>
        </div>
      )}

      {/* Approve Again Popup */}
      <ApproveAgainPopup
        isOpen={showApproveAgainPopup}
        onClose={() => {
          setShowApproveAgainPopup(false)
          setSelectedRequest(null)
        }}
        userEmail={selectedRequest?.email || ""}
        onConfirm={confirmApproveAgain}
        isLoading={actionLoading === selectedRequest?.id}
      />

      

      {/* Tab Navigation */}
      <div className="admin-tabs">
        <button className={`admin-tab ${activeTab === "all" ? "active" : ""}`} onClick={() => handleTabChange("all")}>
          <Filter size={16} />
          All Requests
          {tabCounts.all > 0 && <span className="tab-count">{tabCounts.all}</span>}
        </button>
        <button
          className={`admin-tab ${activeTab === "pending" ? "active" : ""}`}
          onClick={() => handleTabChange("pending")}
        >
          <Clock size={16} />
          Pending
          {tabCounts.pending > 0 && <span className="tab-count pending">{tabCounts.pending}</span>}
        </button>
        <button
          className={`admin-tab ${activeTab === "approved" ? "active" : ""}`}
          onClick={() => handleTabChange("approved")}
        >
          <CheckCircle size={16} />
          Approved
          {tabCounts.approved > 0 && <span className="tab-count approved">{tabCounts.approved}</span>}
        </button>
        <button
          className={`admin-tab ${activeTab === "rejected" ? "active" : ""}`}
          onClick={() => handleTabChange("rejected")}
        >
          <XCircle size={16} />
          Rejected
          {tabCounts.rejected > 0 && <span className="tab-count rejected">{tabCounts.rejected}</span>}
        </button>
      </div>

      {/* Content Area */}
      <div className="admin-content">
        {loading ? (
          <div className="admin-loading">
            <div className="admin-spinner"></div>
            <p>Loading requests...</p>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="admin-empty-state">
            <div className="empty-icon">
              {activeTab === "pending" && <Clock size={48} />}
              {activeTab === "approved" && <CheckCircle size={48} />}
              {activeTab === "rejected" && <XCircle size={48} />}
              {activeTab === "all" && <User size={48} />}
            </div>
            <h3>No {activeTab === "all" ? "" : activeTab} requests found</h3>
            <p>
              {activeTab === "pending" && "No pending login requests at the moment."}
              {activeTab === "approved" && "No approved users yet."}
              {activeTab === "rejected" && "No rejected requests yet."}
              {activeTab === "all" && "No login requests have been made yet."}
            </p>
          </div>
        ) : (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Email</th>
                  <th>Full Name</th>
                  <th>Username</th>
                  <th>Role</th>
                  <th>Date & Time</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((request) => (
                  <tr key={request.id}>
                    <td>#{request.userId}</td>
                    <td>
                      <div className="user-email">
                        <Mail size={14} />
                        {request.email}
                      </div>
                    </td>
                    <td>{request.fullname || "N/A"}</td>
                    <td>{request.username || "N/A"}</td>
                    <td>
                      <span className="role-badge">{request.role || "N/A"}</span>
                    </td>
                    <td>
                      <div className="datetime">
                        <Calendar size={14} />
                        {formatDateTime(request.datetime)}
                      </div>
                    </td>
                    <td>{getStatusBadge(request.status)}</td>
                    <td>
                      <div className="action-buttons">
                        {request.status === "Pending" && (
                          <>
                            <button
                              className="approve-btn"
                              onClick={() => handleApprovalAction(request.id, request.email, "approve")}
                              disabled={actionLoading === request.id}
                            >
                              {actionLoading === request.id ? (
                                <div className="btn-spinner"></div>
                              ) : (
                                <CheckCircle size={14} />
                              )}
                              Approve
                            </button>
                            <button
                              className="reject-btn"
                              onClick={() => handleApprovalAction(request.id, request.email, "reject")}
                              disabled={actionLoading === request.id}
                            >
                              {actionLoading === request.id ? (
                                <div className="btn-spinner"></div>
                              ) : (
                                <XCircle size={14} />
                              )}
                              Reject
                            </button>
                          </>
                        )}
                        {request.status === "Rejected" && (
                          <button
                            className="approve-again-btn"
                            onClick={() => handleApproveAgain(request)}
                            disabled={actionLoading === request.id}
                          >
                            {actionLoading === request.id ? (
                              <div className="btn-spinner"></div>
                            ) : (
                              <RefreshCw size={14} />
                            )}
                            Approve Again
                          </button>
                        )}
                        {request.status === "Approved" && (
                          <button className="view-btn" disabled>
                            <Eye size={14} />
                            View Details
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default ActualNewAdmin;
