import { useState, useEffect } from "react"
import { IoMdOpen } from "react-icons/io"
import { MdAdd, MdDelete, MdArrowBack } from "react-icons/md"
import { ToastContainer, toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import "../POEntry Component/PoentrydatabseseTable.css"
import POEntry from "../POEntry Component/PoEntry"
import UpdatePoentryTable from "../POEntry Component/UpdatePoentryTable"
import DeleteWorkOrderPopup from "../POEntry Component/Deleteworkorder"
import API_NATURAL from "../config/api"
import { FaLink } from "react-icons/fa"
import Associatedlevel from "../POEntry Component/Associatedlevel"
import api from "../config/apiinstance"
import { useLocation, useNavigate } from "react-router-dom"

const PoentrydatabseseTable = ({ onBackToSelection }) => {
  const [workOrders, setWorkOrders] = useState([])
  const [allWorkOrders, setAllWorkOrders] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(false)
  const [showAddOrder, setShowAddOrder] = useState(false)
  const [showUpdateOrder, setShowUpdateOrder] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [initialLoad, setInitialLoad] = useState(false)
  const [showAssociatedLevel, setShowAssociatedLevel] = useState(false)
  const [showDeletePopup, setShowDeletePopup] = useState(false)
  const [orderToDelete, setOrderToDelete] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteConflict, setDeleteConflict] = useState(null)
  const [deleteConflictMessage, setDeleteConflictMessage] = useState("")
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  const location = useLocation()
  const navigate = useNavigate()

  const loadAllWorkOrders = async () => {
    try {
      setLoading(true)
      const response = await api.get(`${API_NATURAL.API_POENTRY_URL}/getAllBitsHeaders/details`)
      const sortedOrders = response.data.sort((a, b) => {
        if (a.orderId && b.orderId) return b.orderId - a.orderId
        return new Date(b.workOrderDate || 0) - new Date(a.workOrderDate || 0)
      })
      setAllWorkOrders(sortedOrders)
      setWorkOrders(sortedOrders)
      setInitialLoad(true)
      setCurrentPage(1)
    } catch (error) {
      console.error("Error loading work orders:", error)
      toast.error("Failed to load work orders")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAllWorkOrders()
  }, [refreshTrigger])

  const performLiveSearch = () => {
    if (!searchTerm.trim()) {
      setWorkOrders(allWorkOrders)
      setCurrentPage(1)
      return
    }

    const searchLower = searchTerm.toLowerCase()
    const results = allWorkOrders.filter(order =>
      [order.plantLocation, order.workOrder]
        .some(f => f?.toLowerCase().includes(searchLower))
    )

    setWorkOrders(results)
    setCurrentPage(1)
  }

  useEffect(() => {
    if (initialLoad) performLiveSearch()
  }, [searchTerm, initialLoad])

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const searchFromUrl = params.get("search")
    if (searchFromUrl) {
      setSearchTerm(decodeURIComponent(searchFromUrl))
    }
  }, [location.search])

  const handleAddOrderClick = () => setShowAddOrder(true)

  const handleAssignedProductionLevelClick = () => setShowAssociatedLevel(true)

  const handleCloseAddOrder = () => {
    setShowAddOrder(false)
    setRefreshTrigger(prev => prev + 1)
  }

  const handleWorkOrderClick = (order) => {
    localStorage.setItem("linkedWorkOrder", order.workOrder)
    setSelectedOrder(order)
    setShowUpdateOrder(true)

    navigate(
      {
        pathname: location.pathname,
        search: `?wo=${encodeURIComponent(order.workOrder)}&id=${order.orderId}`,
      },
      { replace: false }
    )
  }

  const handleCloseUpdateOrder = () => {
    setShowUpdateOrder(false)
    setSelectedOrder(null)
    setRefreshTrigger(prev => prev + 1)

    navigate(
      {
        pathname: location.pathname,
        search: "",
      },
      { replace: true }
    )
  }

  const handleDeleteClick = (order) => {
    setOrderToDelete(order)
    setShowDeletePopup(true)
  }

  const handleDeleteConfirm = async () => {
    if (!orderToDelete) return
    try {
      setDeleteLoading(true)
      setDeleteConflict(null)
      setDeleteConflictMessage("")
      await api.delete(`${API_NATURAL.API_POENTRY_URL}/deleteBitsHeader/details?id=${orderToDelete.orderId}`)
      setWorkOrders(prev => prev.filter(o => o.orderId !== orderToDelete.orderId))
      setAllWorkOrders(prev => prev.filter(o => o.orderId !== orderToDelete.orderId))
      setShowDeletePopup(false)
      setOrderToDelete(null)
      toast.success("Work order deleted successfully!")
    } catch (error) {
      if (error.response?.status === 409) {
        setDeleteConflict(error.response.data.details)
        setDeleteConflictMessage(error.response.data.message)
      } else {
        toast.error("Failed to delete work order.")
      }
    } finally {
      setDeleteLoading(false)
    }
  }

  const handleDeleteCancel = () => {
    setShowDeletePopup(false)
    setOrderToDelete(null)
    setDeleteConflict(null)
    setDeleteConflictMessage("")
  }

  const formatDate = (dateString) => {
    if (!dateString) return "-"
    const date = new Date(dateString)
    return `${date.getDate()}-${date.toLocaleString("default", { month: "short" })}-${date.getFullYear()}`
  }

  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentItems = workOrders.slice(indexOfFirstItem, indexOfLastItem)
  const totalPages = Math.ceil(workOrders.length / itemsPerPage)

  if (showAssociatedLevel) return <Associatedlevel />
  if (showAddOrder) return <POEntry onClose={handleCloseAddOrder} />
  if (showUpdateOrder && selectedOrder) return <UpdatePoentryTable order={selectedOrder} onClose={handleCloseUpdateOrder} />

  return (
    <div className="KiPoentrydatabseseTableJi">
      <ToastContainer position="top-right" autoClose={3000} />

      <DeleteWorkOrderPopup
        isOpen={showDeletePopup}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        workOrder={orderToDelete}
        isDeleting={deleteLoading}
        conflictDetails={deleteConflict}
        conflictMessage={deleteConflictMessage}
      />

      <div className="KiHeaderSectionJi">
        {onBackToSelection && (
          <button className="KiBackToSelectionButtonJi" onClick={onBackToSelection}>
            <MdArrowBack className="KiButtonIconJi" /> Back to Work Order Selection
          </button>
        )}
        <h2 className="KiPageTitleJi">Work Order Management</h2>

        <div className="KiHeaderButtonsJi">
          <button className="KiAddOrderButtonJi" onClick={handleAddOrderClick}>
            <MdAdd className="KiButtonIconJi" /> Add Order
          </button>

          <button className="KiAddOrderButtonJi" onClick={handleAssignedProductionLevelClick}>
            <FaLink className="KiButtonIconJi" /> Assigned Production Level
          </button>
        </div>
      </div>

      <div className="KiSearchSectionJi">
        <div className="KiSearchContainerJi">
          <div className="KiSearchInputWrapperJi">
            <input
              type="text"
              className="KiSearchInputJi"
              placeholder="Search by Client Name or Work Order..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button className="KiClearSearchButtonJi" onClick={() => setSearchTerm("")}>
                ×
              </button>
            )}
          </div>
          {searchTerm && workOrders.length > 0 && (
            <div className="KiSearchResultsInfoJi">
              Showing {workOrders.length} matching result{workOrders.length !== 1 ? "s" : ""}
            </div>
          )}
        </div>
      </div>

      <div className="KiTableContainerJi">
        <table className="KiWorkOrderTableJi">
          <thead>
            <tr>
              <th>Actions</th>
              <th>Client Name</th>
              <th>Work Order</th>
              <th>Department</th>
              <th>Branch Name</th>
              <th>WO Date</th>
              <th>Completion Date</th>
              <th>LD Applicable</th>
              <th>Delete</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="9" className="KiLoadingCellJi">
                  <div className="KiLoadingContentJi">
                    <div className="KiLoadingSpinnerJi"></div>
                    <span>Loading work orders...</span>
                  </div>
                </td>
              </tr>
            ) : currentItems.length > 0 ? (
              currentItems.map((order, index) => (
                <tr key={order.orderId || index} className="KiTableRowJi">
                  <td>
                    <div className="KiOrderIconJi" onClick={() => handleWorkOrderClick(order)}>
                      <IoMdOpen />
                    </div>
                  </td>
                  <td>{order.plantLocation || "-"}</td>
                  <td>
                    <button className="KiWorkOrderLinkJi" onClick={() => handleWorkOrderClick(order)}>
                      {order.workOrder}
                    </button>
                  </td>
                  <td>{order.department || "-"}</td>
                  <td>
                    <button
                      className="KiWorkOrderLinkJi"
                      onClick={() => handleWorkOrderClick(order)}
                      style={{ color: "#2563eb", textDecoration: "underline" }}
                    >
                      {order.workLocation || "-"}
                    </button>
                  </td>
                  <td>{formatDate(order.workOrderDate)}</td>
                  <td>{formatDate(order.completionDate)}</td>
                  <td>{order.ldApplicable ? "Yes" : "No"}</td>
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
                <td colSpan="9" className="KiNoDataCellJi">
                  No work orders found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {workOrders.length > itemsPerPage && (
        <div className="KiPaginationJi">
          <button
            className="KiPageBtnJi"
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            Prev
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              className={`KiPageBtnJi ${currentPage === page ? "active" : ""}`}
              onClick={() => setCurrentPage(page)}
            >
              {page}
            </button>
          ))}

          <button
            className="KiPageBtnJi"
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}

export default PoentrydatabseseTable;