import { useState, useEffect } from "react"
import { IoMdOpen } from "react-icons/io"
import { FiSearch } from "react-icons/fi"
import { MdAdd, MdDelete, MdArrowBack } from "react-icons/md"
import { ToastContainer, toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import "../POEntry Component/outentrydatabasedesign.css"
import WorkOrderOutEntry from "../POEntry Component/WorkOrderOutEntry"
import UpdateWorkOrderOutEntry from "../POEntry Component/WorkOrderOutUpdateTable"
import API_NATURAL from "../config/api"
import api from "../config/apiinstance"

const OutWorkOrderTableData = ({ onBackToSelection }) => {
  const [workOrderOuts, setWorkOrderOuts] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(false)
  const [showAddReferenceOrder, setShowAddReferenceOrder] = useState(false)
  const [showUpdateReferenceOrder, setShowUpdateReferenceOrder] = useState(false)
  const [selectedReferenceWorkOrder, setSelectedReferenceWorkOrder] = useState("")
  const [hasSearched, setHasSearched] = useState(false)
  const [searchHighlight, setSearchHighlight] = useState("")
  const [showDeletePopup, setShowDeletePopup] = useState(false)
  const [orderToDelete, setOrderToDelete] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  // Role-based states (exactly like PoentrydatabseseTable)
  const [userRole, setUserRole] = useState("")
  const [canSaveWorkOrder, setCanSaveWorkOrder] = useState(false)
  const [showAccessPopup, setShowAccessPopup] = useState(false)

  // Fetch role exactly like PoentrydatabseseTable
  const fetchUserRole = async () => {
    try {
      const token = localStorage.getItem("authToken") || localStorage.getItem("token")
      if (!token) return

      // Handle JSON string token
      let parsedToken = token
      if (token.startsWith('"')) {
        parsedToken = JSON.parse(token)
      }

      const response = await api.get(`${API_NATURAL.API_URL}/user/role`, {
        headers: { Authorization: `Bearer ${parsedToken}` },
      })

      const { role, canSaveWorkOrder } = response.data
      setUserRole(role?.toLowerCase() || "")
      setCanSaveWorkOrder(!!canSaveWorkOrder)
    } catch (error) {
      console.error("Error fetching role:", error)
      if (error.response?.status === 401) {
        toast.error("Session expired. Please login again.")
      } else {
        toast.error("Failed to load user permissions")
      }
    }
  }

  useEffect(() => {
    fetchUserRole()
    loadWorkOrderOuts()
  }, [])

  // Load all work order outs
  const loadWorkOrderOuts = async () => {
    try {
      setLoading(true)
      const response = await api.get(
        `${API_NATURAL.API_BASE_WORK_ORDER_OUT_DATABASE_TABLE}/workOrderOut/getUniqueWorkOrders`
      )

      const sortedOrders = response.data.sort((a, b) =>
        a.id && b.id ? b.id - a.id : new Date(b.createdDate || 0) - new Date(a.createdDate || 0)
      )

      setWorkOrderOuts(sortedOrders)
      
    } catch (error) {
      console.error("Error loading work order outs:", error)
      toast.error("Failed to load work order out entries")
    } finally {
      setLoading(false)
    }
  }

  // Search with highlight
  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      setHasSearched(true)
      await loadWorkOrderOuts()
      return
    }

    try {
      setLoading(true)
      setHasSearched(true)
      setSearchHighlight(searchTerm)
      setTimeout(() => setSearchHighlight(""), 3000)

      const response = await api.get(
        `${API_NATURAL.API_BASE_WORK_ORDER_OUT_DATABASE_TABLE}/workOrderOut/searchUniqueWorkOrders?searchTerm=${encodeURIComponent(searchTerm)}`
      )

      const sortedResults = response.data.sort((a, b) =>
        a.id && b.id ? b.id - a.id : new Date(b.createdDate || 0) - new Date(a.createdDate || 0)
      )

      setWorkOrderOuts(sortedResults)
      toast.success(`Found ${sortedResults.length} matching entries`)
    } catch (error) {
      console.error("Error searching:", error)
      toast.error("Search failed")
    } finally {
      setLoading(false)
    }
  }

  // Role-restricted Add Button
  const handleAddReferenceOrderClick = () => {
    if (canSaveWorkOrder) {
      setShowAddReferenceOrder(true)
    } else {
      setShowAccessPopup(true)
    }
  }

  const handleCloseAddReferenceOrder = () => {
    setShowAddReferenceOrder(false)
    if (hasSearched) loadWorkOrderOuts()
  }

  const handleReferenceWorkOrderClick = (referenceWorkOrder) => {
    setSelectedReferenceWorkOrder(referenceWorkOrder)
    setShowUpdateReferenceOrder(true)
    localStorage.setItem("linkedReferenceWorkOrder", referenceWorkOrder)
  }

  const handleCloseUpdateReferenceOrder = () => {
    setShowUpdateReferenceOrder(false)
    setSelectedReferenceWorkOrder("")
    if (hasSearched) loadWorkOrderOuts()
  }

  // Delete Logic
  const handleDeleteClick = (order) => {
    setOrderToDelete(order)
    setShowDeletePopup(true)
  }

  const handleDeleteConfirm = async () => {
    if (!orderToDelete) return

    try {
      setDeleteLoading(true)
      await api.delete(
        `${API_NATURAL.API_BASE_WORK_ORDER_OUT_DATABASE_TABLE}/workOrderOut/deleteByReferenceWorkOrder?referenceWorkOrder=${encodeURIComponent(orderToDelete.referenceWorkOrder)}`
      )

      setWorkOrderOuts((prev) =>
        prev.filter((o) => o.referenceWorkOrder !== orderToDelete.referenceWorkOrder)
      )
      toast.success("Work order out deleted successfully!")
      setShowDeletePopup(false)
      setOrderToDelete(null)
    } catch (error) {
      console.error("Delete error:", error)
      toast.error("Failed to delete")
    } finally {
      setDeleteLoading(false)
    }
  }

  const handleDeleteCancel = () => {
    setShowDeletePopup(false)
    setOrderToDelete(null)
  }

  const formatDate = (dateString) => {
    if (!dateString) return "-"
    const date = new Date(dateString)
    return `${date.getDate()}-${date.toLocaleString("default", { month: "short" })}-${date.getFullYear()}`
  }

  // Conditional Rendering
  if (showAddReferenceOrder) return <WorkOrderOutEntry onBackToSelection={handleCloseAddReferenceOrder} />
  if (showUpdateReferenceOrder)
    return (
      <UpdateWorkOrderOutEntry
        referenceWorkOrder={selectedReferenceWorkOrder}
        onBackToSelection={handleCloseUpdateReferenceOrder}
      />
    )

  return (
    <div className="outWorkOrderTableDataContainer">
      {/* HEADER */}
      <div className="outWorkOrderHeaderSection">
        {onBackToSelection && (
          <button className="outWorkOrderBackButton" onClick={onBackToSelection}>
            <MdArrowBack className="outWorkOrderButtonIcon" /> Back to Work Order Selection
          </button>
        )}
        <h2 className="outWorkOrderPageTitle">Work Order Out Search</h2>

        <div className="outWorkOrderHeaderButtons">
          <button
            className="outWorkOrderAddButton"
            onClick={handleAddReferenceOrderClick}
            style={{
              backgroundColor: canSaveWorkOrder ? "#2563eb" : "#94a3b8",
              cursor: canSaveWorkOrder ? "pointer" : "not-allowed",
              opacity: canSaveWorkOrder ? 1 : 0.7,
            }}
          >
            <MdAdd className="outWorkOrderButtonIcon" /> Add Reference Order
          </button>
        </div>
      </div>

      {/* ACCESS RESTRICTED POPUP (Same as PoentrydatabseseTable) */}
      {showAccessPopup && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.6)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
          }}
        >
          <div
            style={{
              backgroundColor: "#fff",
              padding: "35px",
              borderRadius: "15px",
              boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
              textAlign: "center",
              width: "350px",
              animation: "fadeIn 0.3s ease",
            }}
          >
            <h2 style={{ color: "#ef4444", marginBottom: "15px" }}>Access Restricted</h2>
            <p style={{ marginBottom: "25px", color: "#475569", fontSize: "15px" }}>
              Your role is <b>{userRole || "read-only"}</b>. <br />
              You don’t have permission to <b>add reference orders</b>.
            </p>
            <button
              onClick={() => setShowAccessPopup(false)}
              style={{
                backgroundColor: "#2563eb",
                color: "white",
                padding: "10px 25px",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              OK
            </button>
          </div>
        </div>
      )}

      {/* SEARCH */}
      <div className="outWorkOrderSearchSection">
        <div className="outWorkOrderSearchContainer">
          <input
            type="text"
            placeholder="Search Your Work Order Out Entries Here..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="outWorkOrderSearchInput"
            onKeyPress={(e) => e.key === "Enter" && handleSearch()}
          />
          <button onClick={handleSearch} className="outWorkOrderSearchButton">
            <FiSearch className="outWorkOrderSearchIcon" />
          </button>
        </div>
      </div>

      {/* TABLE */}
      <div className="outWorkOrderTableContainer">
        <table className="outWorkOrderTable">
          <thead>
            <tr>
              <th>Actions</th>
              <th>Client Name</th>
              <th>Reference Work Order</th>
              <th>Work Location</th>
              <th>Completion Date</th>
              <th>Delete</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="outWorkOrderLoadingCell">
                  <div className="outWorkOrderLoadingContent">
                    <div className="outWorkOrderLoadingSpinner">Loading...</div>
                    <span>Loading...</span>
                  </div>
                </td>
              </tr>
            ) : hasSearched && workOrderOuts.length > 0 ? (
              workOrderOuts.map((order, i) => (
                <tr key={i}>
                  <td>
                    <div
                      className="outWorkOrderOrderIcon"
                      onClick={() => handleReferenceWorkOrderClick(order.referenceWorkOrder)}
                    >
                      <IoMdOpen />
                    </div>
                  </td>
                  <td>{order.clientName || "-"}</td>
                  <td>
                    <button
                      className="outWorkOrderReferenceLink"
                      onClick={() => handleReferenceWorkOrderClick(order.referenceWorkOrder)}
                    >
                      {order.referenceWorkOrder}
                    </button>
                  </td>
                  <td>{order.workLocation || "-"}</td>
                  <td>{formatDate(order.completionDate)}</td>
                  <td>
                    <button
                      className="outWorkOrderDeleteButton"
                      onClick={() => handleDeleteClick(order)}
                      title="Delete"
                    >
                      <MdDelete className="outWorkOrderDeleteIcon" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="outWorkOrderNoDataCell">
                  <div className="outWorkOrderNoDataMessage">
                    {hasSearched
                      ? "No entries found"
                      : "Click search to load Work Order Out entries"}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* DELETE POPUP */}
      {showDeletePopup && (
        <div className="outWorkOrderDeletePopup">
          <div className="outWorkOrderDeletePopupContent">
            <h3>Confirm Delete</h3>
            <p>Delete this work order out entry?</p>
            <p><strong>Reference:</strong> {orderToDelete?.referenceWorkOrder}</p>
            <div className="outWorkOrderDeletePopupButtons">
              <button onClick={handleDeleteConfirm} disabled={deleteLoading}>
                {deleteLoading ? "Deleting..." : "Delete"}
              </button>
              <button onClick={handleDeleteCancel}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  )
}

export default OutWorkOrderTableData;