import { useState, useEffect } from "react";
import axios from "axios";
import { IoMdOpen } from "react-icons/io";
import { FiSearch } from "react-icons/fi";
import { MdDelete } from "react-icons/md";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../POEntry Component/PoentrydatabseseTable.css";
import UpdatePoentryTable from "../POEntry Component/UpdatePoentryTable";
import DeleteWorkOrderPopup from "../POEntry Component/Deleteworkorder";
import API_NATURAL from "../config/api"
import api from "../config/apiinstance";
import { useNavigate } from "react-router-dom";

const Associatedlevel = ({ onBack }) => {
  const [workOrders, setWorkOrders] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate();
  const [showUpdateOrder, setShowUpdateOrder] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [hasSearched, setHasSearched] = useState(false)
  const [searchHighlight, setSearchHighlight] = useState("")
  const [assignedWorkOrders, setAssignedWorkOrders] = useState(new Set())

  // Delete popup state
  const [showDeletePopup, setShowDeletePopup] = useState(false)
  const [orderToDelete, setOrderToDelete] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  useEffect(() => {
    // Load assigned work orders from backend on component mount
    loadAssignedWorkOrders()
  }, [])

  const loadAssignedWorkOrders = async () => {
    try {
      // Check which work orders have assigned levels
      const response = await api.get(`${API_NATURAL.API_POENTRY_URL}/getWorkOrdersWithAssignments/details`)
      const assignedOrderIds = new Set(response.data.map((order) => order.orderId))
      setAssignedWorkOrders(assignedOrderIds)
    } catch (error) {
      console.error("Error loading assigned work orders:", error)
    }
  }

  const loadWorkOrders = async () => {
    try {
      setLoading(true)
      await new Promise((resolve) => setTimeout(resolve, 1000))
      const response = await api.get(`${API_NATURAL.API_POENTRY_URL}/getAllBitsHeaders/details`)
      const sortedOrders = response.data.sort((a, b) => {
        if (a.orderId && b.orderId) return b.orderId - a.orderId
        return new Date(b.workOrderDate || 0) - new Date(a.workOrderDate || 0)
      })
      setWorkOrders(sortedOrders)
      // Reload assigned work orders after loading all work orders
      await loadAssignedWorkOrders()
    } catch (error) {
      console.error("Error loading work orders:", error)
      toast.error("Failed to load work orders")
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      setLoading(true)
      setHasSearched(true)
      await new Promise((resolve) => setTimeout(resolve, 1000))
      await loadWorkOrders()
      return
    }

    try {
      setLoading(true)
      setHasSearched(true)
      await new Promise((resolve) => setTimeout(resolve, 1000))
      setSearchHighlight(searchTerm)
      setTimeout(() => setSearchHighlight(""), 3000)

      const searchPromises = [
        api.get(
          `${API_NATURAL.API_POENTRY_URL}/searchBitsHeadersByWorkOrder/details?workOrder=${encodeURIComponent(searchTerm)}`,
        ),
        api.get(
          `${API_NATURAL.API_POENTRY_URL}/searchBitsHeadersByPlantLocation/details?plantLocation=${encodeURIComponent(searchTerm)}`,
        ),
        api.get(
          `${API_NATURAL.API_POENTRY_URL}/searchBitsHeadersByDepartment/details?department=${encodeURIComponent(searchTerm)}`,
        ),
        api.get(
          `${API_NATURAL.API_POENTRY_URL}/searchBitsHeadersByWorkLocation/details?workLocation=${encodeURIComponent(searchTerm)}`,
        ),
      ]

      const results = await Promise.allSettled(searchPromises)
      let allResults = []
      results.forEach((result) => {
        if (result.status === "fulfilled" && result.value.data) {
          allResults = [...allResults, ...result.value.data]
        }
      })

      const uniqueResults = allResults.filter(
        (order, index, self) => index === self.findIndex((o) => o.orderId === order.orderId),
      )

      const sortedResults = uniqueResults.sort((a, b) => {
        if (a.orderId && b.orderId) return b.orderId - a.orderId
        return new Date(b.workOrderDate || 0) - new Date(a.workOrderDate || 0)
      })

      setWorkOrders(sortedResults)
      // Reload assigned work orders after search
      await loadAssignedWorkOrders()
    } catch (error) {
      console.error("Error searching work orders:", error)
      toast.error("Search failed")
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteClick = (order) => {
    setOrderToDelete(order)
    setShowDeletePopup(true)
  }

  const handleDeleteConfirm = async () => {
    if (!orderToDelete) return

    try {
      setDeleteLoading(true)
      await axios.delete(`${API_NATURAL.API_POENTRY_URL}/deleteBitsHeader/details?id=${orderToDelete.orderId}`)

      setWorkOrders((prevOrders) => prevOrders.filter((order) => order.orderId !== orderToDelete.orderId))

      toast.success("Work order deleted successfully!")
      setShowDeletePopup(false)
      setOrderToDelete(null)
    } catch (error) {
      console.error("Error deleting work order:", error)
      toast.error("Failed to delete work order")
    } finally {
      setDeleteLoading(false)
    }
  }

  const handleDeleteCancel = () => {
    setShowDeletePopup(false)
    setOrderToDelete(null)
  }

  // UPDATED: Direct navigation to UpdatePoentryTable without popup
  const handleWorkOrderClick = (order) => {
    setSelectedOrder(order)
    setShowUpdateOrder(true)
  }

  const handleCloseUpdateOrder = () => {
    setShowUpdateOrder(false)
    setSelectedOrder(null)
    if (hasSearched) {
      loadWorkOrders()
    }
    // Reload assigned work orders when returning from update page
    loadAssignedWorkOrders()
  }

  const formatDate = (dateString) => {
    if (!dateString) return "-"
    const date = new Date(dateString)
    const day = date.getDate()
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    const month = monthNames[date.getMonth()]
    const year = date.getFullYear()
    return `${day}-${month}-${year}`
  }

  if (showUpdateOrder && selectedOrder) {
    return <UpdatePoentryTable order={selectedOrder} onClose={handleCloseUpdateOrder} />
  }

  return (
    <div className="KiPoentrydatabseseTableJi">
       
      <div className="KiHeaderSectionJi">
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
         <button
  onClick={() => navigate("/poentry-table")}   
  style={{
    padding: "8px 16px",
    backgroundColor: "#6c757d",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  }}
>
  ← Back
</button>
          <h2 className="KiPageTitleJi">Associated Production Level</h2>
        </div>
      </div>

      {/* Search Section */}
      <div className="KiSearchSectionJi">
        <div className="KiSearchContainerJi">
          <input
            type="text"
            placeholder="Search Your Work Order Here..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="KiSearchInputJi"
            onKeyPress={(e) => e.key === "Enter" && handleSearch()}
          />
          <button onClick={handleSearch} className="KiSearchButtonJi">
            <FiSearch className="KiSearchIconJi" />
          </button>
        </div>
      </div>

      {/* Search Highlight */}
      {searchHighlight && <div className="KiSearchHighlightJi">Search results for: "{searchHighlight}"</div>}

      {/* Table Section */}
      <div className="KiTableContainerJi">
        <table className="KiWorkOrderTableJi">
          <thead>
            <tr>
              <th>Actions</th>
              <th>Client Name</th>
              <th>Work Order</th>
              <th>Department</th>
              <th>Work Location</th>
              <th>Work Order Date</th>
              <th>Completion Date</th>
              <th>LD Applicable</th>
              <th>Status</th>
              <th>Delete</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="10" className="KiLoadingCellJi">
                  <div className="KiLoadingContentJi">
                    <div className="KiLoadingSpinnerJi">⟳</div>
                    <span>Loading...</span>
                  </div>
                </td>
              </tr>
            ) : hasSearched && workOrders.length > 0 ? (
              workOrders.map((order, index) => (
                <tr key={order.orderId || index} className="KiTableRowJi">
                  <td>
                    <div className="KiOrderIconJi">
                      <IoMdOpen />
                    </div>
                  </td>
                  <td>{order.plantLocation || "-"}</td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <button className="KiWorkOrderLinkJi" onClick={() => handleWorkOrderClick(order)}>
                        {order.workOrder}
                      </button>
                      {/* NEW: Show assigned tag for work orders with assignments */}
                      {assignedWorkOrders.has(order.orderId) && (
                        <span
                          style={{
                            backgroundColor: "#28a745",
                            color: "white",
                            padding: "2px 8px",
                            borderRadius: "12px",
                            fontSize: "12px",
                            fontWeight: "bold",
                          }}
                        >
                          Assigned
                        </span>
                      )}
                    </div>
                  </td>
                  <td>{order.department || "-"}</td>
                  <td>{order.workLocation || "-"}</td>
                  <td>{formatDate(order.workOrderDate)}</td>
                  <td>{formatDate(order.completionDate)}</td>
                  <td>
                    <span className="KiLdApplicableJi">{order.ldApplicable ? "Yes" : "No"}</span>
                  </td>
                  <td>
                    {assignedWorkOrders.has(order.orderId) ? (
                      <span
                        style={{
                          color: "#28a745",
                          fontWeight: "bold",
                        }}
                      >
                        Assigned to Production Level
                      </span>
                    ) : (
                      <span
                        style={{
                          color: "#6c757d",
                          fontStyle: "italic",
                        }}
                      >
                        Not Assigned
                      </span>
                    )}
                  </td>
                  <td>
                    <button
                      className="KiDeleteButtonJi"
                      onClick={() => handleDeleteClick(order)}
                      title="Delete Work Order"
                    >
                      <MdDelete className="KiDeleteIconJi" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="10" className="KiNoDataCellJi">
                  <div className="KiNoDataContentJi">
                    <div className="KiNoDataMessageJi">
                      {hasSearched
                        ? "Click on search button to show your Work Orders"
                        : "Click on search button to show your Work Orders"}
                    </div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Delete Confirmation Popup */}
      <DeleteWorkOrderPopup
        isOpen={showDeletePopup}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        workOrder={orderToDelete}
        isDeleting={deleteLoading}
      />

      <ToastContainer />
    </div>
  )
}

export default Associatedlevel;
