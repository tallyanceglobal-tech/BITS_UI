import { useState, useEffect } from "react"
import { FiEdit, FiTrash2, FiCheckCircle } from "react-icons/fi"
import { toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import "../Productionwrappercomponent/designworkorderout.css"
import API_NATURAL from "../config/api"

const WorkOrderOutResultEnhanced = ({ handleClearSearch }) => {
   

  const [loading, setLoading] = useState(false)
  const [clientNames, setClientNames] = useState([])
  const [workOrders, setWorkOrders] = useState([])
  const [serviceDescriptions, setServiceDescriptions] = useState([])
  const [subAgencyNames, setSubAgencyNames] = useState([])
  const [raNumbers, setRaNumbers] = useState([])

  const [selectedClientName, setSelectedClientName] = useState("")
  const [selectedWorkOrder, setSelectedWorkOrder] = useState("")
  const [selectedServiceDescription, setSelectedServiceDescription] = useState("")
  const [selectedSubAgencyName, setSelectedSubAgencyName] = useState("")
  const [selectedRaNo, setSelectedRaNo] = useState("")

  const [searchResults, setSearchResults] = useState([])
  const [showSubAgencyName, setShowSubAgencyName] = useState(false)

  // Fetch client names on component mount
  useEffect(() => {
    fetchClientNames()
  }, [])

  // Smart filtering: Client Name → Work Order
  useEffect(() => {
    if (selectedClientName) {
      fetchWorkOrdersByClient(selectedClientName)
      resetDependentFields(["workOrder", "serviceDescription", "subAgencyName", "raNo"])
    } else {
      resetAllFields()
    }
  }, [selectedClientName])

  // Smart filtering: Work Order → Service Description
  useEffect(() => {
    if (selectedClientName && selectedWorkOrder) {
      fetchServiceDescriptionsByClientAndWorkOrder(selectedClientName, selectedWorkOrder)
      resetDependentFields(["serviceDescription", "subAgencyName", "raNo"])
    } else {
      setServiceDescriptions([])
      resetDependentFields(["serviceDescription", "subAgencyName", "raNo"])
    }
  }, [selectedClientName, selectedWorkOrder])

  // Smart filtering: Service Description → RA NO (sub_agency_ra_no)
  useEffect(() => {
    if (selectedClientName && selectedWorkOrder && selectedServiceDescription) {
      checkServiceDescriptionSource(selectedClientName, selectedWorkOrder, selectedServiceDescription)
      resetDependentFields(["subAgencyName", "raNo"])
    } else {
      setShowSubAgencyName(false)
      resetDependentFields(["subAgencyName", "raNo"])
    }
  }, [selectedClientName, selectedWorkOrder, selectedServiceDescription])

  // Smart filtering: RA NO → Sub Agency Name (after RA NO selection)
  useEffect(() => {
    if (selectedClientName && selectedWorkOrder && selectedServiceDescription && selectedRaNo) {
      fetchSubAgencyNamesByRaNo(selectedClientName, selectedWorkOrder, selectedServiceDescription, selectedRaNo)
      setSelectedSubAgencyName("")
      setShowSubAgencyName(true)
    } else {
      setSubAgencyNames([])
      setSelectedSubAgencyName("")
      setShowSubAgencyName(false)
    }
  }, [selectedRaNo])

  const resetDependentFields = (fields) => {
    if (fields.includes("workOrder")) {
      setSelectedWorkOrder("")
      setWorkOrders([])
    }
    if (fields.includes("serviceDescription")) {
      setSelectedServiceDescription("")
      setServiceDescriptions([])
    }
    if (fields.includes("subAgencyName")) {
      setSelectedSubAgencyName("")
      setSubAgencyNames([])
      setShowSubAgencyName(false)
    }
    if (fields.includes("raNo")) {
      setSelectedRaNo("")
      setRaNumbers([])
    }
  }

  const resetAllFields = () => {
    setWorkOrders([])
    setServiceDescriptions([])
    setSubAgencyNames([])
    setRaNumbers([])
    setSelectedWorkOrder("")
    setSelectedServiceDescription("")
    setSelectedSubAgencyName("")
    setSelectedRaNo("")
    setShowSubAgencyName(false)
  }

  const fetchClientNames = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${API_NATURAL.API_WORK_ORDER_OUT_RESULTS}/getDistinctClientNamesFromWorkOrderOutFabrication/details`)
      if (response.ok) {
        const data = await response.json()
        setClientNames(data || [])
      } else {
        toast.error("Failed to fetch client names")
      }
    } catch (error) {
      toast.error(`Error fetching client names: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const fetchWorkOrdersByClient = async (clientName) => {
    try {
      setLoading(true)
      const response = await fetch(
        `${API_NATURAL.API_WORK_ORDER_OUT_RESULTS}/getDistinctWorkOrdersByClientFromWorkOrderOutFabrication/details?clientName=${encodeURIComponent(clientName)}`,
      )
      if (response.ok) {
        const data = await response.json()
        setWorkOrders(data || [])
      } else {
        toast.error("Failed to fetch work orders")
      }
    } catch (error) {
      toast.error(`Error fetching work orders: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const fetchServiceDescriptionsByClientAndWorkOrder = async (clientName, workOrder) => {
    try {
      setLoading(true)
      const response = await fetch(
        `${API_NATURAL.API_WORK_ORDER_OUT_RESULTS}/getDistinctServiceDescriptionsByClientAndWorkOrderFromWorkOrderOutFabrication/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}`,
      )
      if (response.ok) {
        const data = await response.json()
        setServiceDescriptions(data || [])
      } else {
        toast.error("Failed to fetch service descriptions")
      }
    } catch (error) {
      toast.error(`Error fetching service descriptions: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const checkServiceDescriptionSource = async (clientName, workOrder, serviceDescription) => {
    try {
      setLoading(true)
      // Fixed endpoint name - using the correct one from controller
      const response = await fetch(
        `${API_NATURAL.API_WORK_ORDER_OUT_RESULTS}/checkServiceDescriptionFromWorkOrderOutFabrication/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}&serviceDescription=${encodeURIComponent(serviceDescription)}`,
      )
      if (response.ok) {
        const data = await response.json()
        if (data.existsInFabrication) {
          // Fetch sub_agency_ra_no values for RA NO dropdown
          fetchSubAgencyRaNumbers(clientName, workOrder, serviceDescription)
        } else {
          setRaNumbers([])
          setSelectedRaNo("")
        }
      } else {
        setRaNumbers([])
        setSelectedRaNo("")
      }
    } catch (error) {
      setRaNumbers([])
      setSelectedRaNo("")
      console.error("Error checking service description source:", error)
    } finally {
      setLoading(false)
    }
  }

  // NEW: Fetch sub_agency_ra_no values for RA NO dropdown
  const fetchSubAgencyRaNumbers = async (clientName, workOrder, serviceDescription) => {
    try {
      setLoading(true)
      const response = await fetch(
        `${API_NATURAL.API_WORK_ORDER_OUT_RESULTS}/getDistinctSubAgencyRaNosByClientWorkOrderAndService/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}&serviceDescription=${encodeURIComponent(serviceDescription)}`,
      )
      if (response.ok) {
        const data = await response.json()
        setRaNumbers(data || [])
      } else {
        toast.error("Failed to fetch RA numbers")
      }
    } catch (error) {
      toast.error(`Error fetching RA numbers: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  // NEW: Fetch sub agency names based on selected RA NO (sub_agency_ra_no)
  const fetchSubAgencyNamesByRaNo = async (clientName, workOrder, serviceDescription, subAgencyRaNo) => {
    try {
      setLoading(true)
      const response = await fetch(
        `${API_NATURAL.API_WORK_ORDER_OUT_RESULTS}/getDistinctSubAgencyNamesByRaNo/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}&serviceDescription=${encodeURIComponent(serviceDescription)}&subAgencyRaNo=${encodeURIComponent(subAgencyRaNo)}`,
      )
      if (response.ok) {
        const data = await response.json()
        setSubAgencyNames(data || [])
      } else {
        toast.error("Failed to fetch sub agency names")
      }
    } catch (error) {
      toast.error(`Error fetching sub agency names: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async () => {
    const requiredFields = [selectedClientName, selectedWorkOrder, selectedServiceDescription, selectedRaNo]
    const subAgencyRequired = showSubAgencyName ? selectedSubAgencyName : true

    if (!requiredFields.every((field) => field) || !subAgencyRequired) {
      toast.warning("Please select all required filters before searching")
      return
    }

    try {
      setLoading(true)
      // Search using sub_agency_ra_no and sub_agency_name
      let url = `${API_NATURAL.API_WORK_ORDER_OUT_RESULTS}/searchBySubAgencyRaNoAndSubAgencyName/details?clientName=${encodeURIComponent(selectedClientName)}&workOrder=${encodeURIComponent(selectedWorkOrder)}&serviceDescription=${encodeURIComponent(selectedServiceDescription)}&subAgencyRaNo=${encodeURIComponent(selectedRaNo)}`

      if (showSubAgencyName && selectedSubAgencyName) {
        url += `&subAgencyName=${encodeURIComponent(selectedSubAgencyName)}`
      }

      const response = await fetch(url)
      if (response.ok) {
        const data = await response.json()
        setSearchResults(data)
        if (data.length > 0) {
          toast.success(`Found ${data.length} fabrication records`)
        } else {
          toast.info("No records found for the selected criteria")
        }
      } else {
        toast.error("Failed to search fabrication records")
      }
    } catch (error) {
      toast.error(`Error searching: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (id) => {
    console.log("Edit clicked for ID:", id)
    toast.info(`Edit functionality for ID: ${id}`)
  }

  const handleDelete = (id) => {
    console.log("Delete clicked for ID:", id)
    if (window.confirm("Are you sure you want to delete this record?")) {
      toast.info(`Delete functionality for ID: ${id}`)
    }
  }

  const formatNumber = (value) => {
    if (value === null || value === undefined) return "-"
    return Number.parseFloat(value).toFixed(3)
  }

  const formatInteger = (value) => {
    if (value === null || value === undefined) return "-"
    return Number.parseInt(value).toString()
  }

  return (
    <div className="prodwrap-results-section">
      <div className="prodwrap-results-container">
        <div className="prodwrap-results-header">
          <h4 className="prodwrap-source-title">
            Work Order Out Results
            <span className="prodwrap-source-count">({searchResults.length} records)</span>
          </h4>
          <button className="prodwrap-clear-button" onClick={handleClearSearch}>
            Clear Results
          </button>
        </div>

        {/* Smart Filter Section */}
        <div className="workorder-filter-section">
          <div className="workorder-filter-container">
            <div className="workorder-filter-row">
              {/* Client Name */}
              <div className="workorder-dropdown-container">
                <label className="workorder-dropdown-label">Client Name</label>
                <select
                  className="workorder-dropdown-select"
                  value={selectedClientName}
                  onChange={(e) => setSelectedClientName(e.target.value)}
                  disabled={loading}
                >
                  <option value="">Select Client Name</option>
                  {clientNames.map((clientName, index) => (
                    <option key={`client_${index}`} value={clientName}>
                      {clientName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Work Order */}
              <div className="workorder-dropdown-container">
                <label className="workorder-dropdown-label">Work Order</label>
                <select
                  className="workorder-dropdown-select"
                  value={selectedWorkOrder}
                  onChange={(e) => setSelectedWorkOrder(e.target.value)}
                  disabled={!selectedClientName || loading}
                >
                  <option value="">Select Work Order</option>
                  {workOrders.map((workOrder, index) => (
                    <option key={`work_order_${index}`} value={workOrder}>
                      {workOrder}
                    </option>
                  ))}
                </select>
              </div>

              {/* Service Description */}
              <div className="workorder-dropdown-container">
                <label className="workorder-dropdown-label">Service Description</label>
                <select
                  className="workorder-dropdown-select"
                  value={selectedServiceDescription}
                  onChange={(e) => setSelectedServiceDescription(e.target.value)}
                  disabled={!selectedWorkOrder || loading}
                >
                  <option value="">Select Service Description</option>
                  {serviceDescriptions.map((serviceDesc, index) => (
                    <option key={`service_desc_${index}`} value={serviceDesc}>
                      {serviceDesc}
                    </option>
                  ))}
                </select>
              </div>

              {/* RA NO (sub_agency_ra_no) */}
              <div className="workorder-dropdown-container">
                <label className="workorder-dropdown-label"> Sub Agency RA NO</label>
                <select
                  className="workorder-dropdown-select"
                  value={selectedRaNo}
                  onChange={(e) => setSelectedRaNo(e.target.value)}
                  disabled={!selectedServiceDescription || loading}
                >
                  <option value="">Select RA NO</option>
                  {raNumbers.map((raNo, index) => (
                    <option key={`ra_no_${index}`} value={raNo}>
                      {raNo}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sub Agency Name - Show after RA NO selection */}
              {showSubAgencyName && (
                <div className="workorder-dropdown-container">
                  <label className="workorder-dropdown-label">Sub Agency Name</label>
                  <select
                    className="workorder-dropdown-select"
                    value={selectedSubAgencyName}
                    onChange={(e) => setSelectedSubAgencyName(e.target.value)}
                    disabled={!selectedRaNo || loading}
                  >
                    <option value="">Select Sub Agency Name</option>
                    {subAgencyNames.map((subAgencyName, index) => (
                      <option key={`sub_agency_${index}`} value={subAgencyName}>
                        {subAgencyName}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Search Button */}
              <div className="workorder-search-container">
                <button
                  className="workorder-search-button"
                  onClick={handleSearch}
                  disabled={
                    loading ||
                    !selectedClientName ||
                    !selectedWorkOrder ||
                    !selectedServiceDescription ||
                    !selectedRaNo ||
                    (showSubAgencyName && !selectedSubAgencyName)
                  }
                >
                  {loading ? "Searching..." : "Search"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Results Table */}
        <div className="prodwrap-table-container">
          <table className="prodwrap-table">
            <thead>
              <tr>
                <th>S.No</th>
                <th>Drawing No</th>
                <th>Mark No</th>
                
                <th>Item Weight</th>
                 <th>Item Qty</th>
                <th>Total Item Weight</th>
                <th>Actions</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {searchResults.length > 0 ? (
                searchResults.map((row, index) => (
                  <tr key={`workorder_result_${index}`} className="prodwrap-table-row">
                    <td>{index + 1}</td>
                    <td>{row.drawingNo || "-"}</td>
                    <td>{row.markNo || "-"}</td>
                    
                    <td>{formatNumber(row.itemWeight)}</td>
                     <td>{formatInteger(row.itemQty)}</td>
                    <td>{formatNumber(row.totalItemWeight)}</td>
                    <td>
                      <div className="prodwrap-actions">
                        <FiEdit
                          className="prodwrap-action-icon prodwrap-edit-icon"
                          size={18}
                          onClick={() => handleEdit(row.id)}
                          title="Edit"
                        />
                        <FiTrash2
                          className="prodwrap-action-icon prodwrap-delete-icon"
                          size={18}
                          onClick={() => handleDelete(row.id)}
                          title="Delete"
                        />
                      </div>
                    </td>
                    <td>
                      <div className="prodwrap-status-tag">
                        <FiCheckCircle className="prodwrap-status-icon" size={16} />
                        <span className="prodwrap-status-text">Assigned to Reports</span>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr className="prodwrap-empty-row">
                  <td colSpan="8">
                    <div className="prodwrap-empty-state">
                      <div className="prodwrap-empty-text">
                        {selectedClientName || selectedWorkOrder || selectedServiceDescription || selectedRaNo
                          ? "No records found for the selected criteria."
                          : "Please select filters and click Search to view results."}
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default WorkOrderOutResultEnhanced;
