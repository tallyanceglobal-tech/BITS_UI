import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ErectionDatabasesearch from "../ErectionNewComponent/ErectionDatabasesearch";
import AlignmentDatabasesearch from "../AlignmentNewComponent/AlignmentDatabasesearch";
import PaintingDatabasesearch from "../PaintingComponent/Painting";
import "../ErectionNewComponent/ErectionWrapper.css";
import API_NATURAL from "../config/api"

const ErectionWrapper = () => {
  // API Base URL
  const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`
  const API_BASE_URL2 = `${API_NATURAL.MAIN_API}/`

  // State management
  const [loading, setLoading] = useState(false)
  const [workOrders, setWorkOrders] = useState([])
  const [clientOptions, setClientOptions] = useState([]) // NEW: Client options state
  const [showDatabaseSearch, setShowDatabaseSearch] = useState(false)
  const [selectedDataModule, setSelectedDataModule] = useState("")

  // Dropdown states
  const [selectedClientName, setSelectedClientName] = useState("") // NEW: Client name state
  const [selectedWorkOrder, setSelectedWorkOrder] = useState("")
  const [selectedServiceDescription, setSelectedServiceDescription] = useState("")
  const [selectedUOM, setSelectedUOM] = useState("")
  const [selectedDataModuleOption, setSelectedDataModuleOption] = useState("")

  // Service description options
  const serviceDescriptionOptions = ["Erection", "Alignment", "Painting"]

  // Fetch work orders and clients on component mount
  useEffect(() => {
    fetchWorkOrders()
    fetchClients() // NEW: Fetch clients
  }, [])

  // NEW: Fetch clients from the ledger API
  const fetchClients = async () => {
    try {
      console.log("🔄 Fetching clients from ledger API...")
      const response = await fetch(`${API_BASE_URL2}api/ledgers`)
      if (response.ok) {
        const data = await response.json()
        console.log("✅ Raw client data from ledger API:", data)
        if (Array.isArray(data) && data.length > 0) {
          const formattedOptions = data.map((ledger) => ({
            value: ledger.ledgerName || ledger.name || `Client_${ledger.id}`,
            label: ledger.ledgerName || ledger.name || `Client ${ledger.id}`,
            clientData: ledger,
          }))
          setClientOptions(formattedOptions)
          console.log("✅ Successfully fetched clients:", formattedOptions)
        } else {
          console.warn("⚠️ No clients found in ledger database")
          setClientOptions([])
          toast.warning("No clients found in database. Please add some clients first.")
        }
      } else {
        console.error("❌ Failed to fetch clients, status:", response.status)
        const errorText = await response.text()
        console.error("Error response:", errorText)
        setClientOptions([])
        toast.error(`Failed to fetch clients: ${response.status} - ${errorText}`)
      }
    } catch (error) {
      console.error("❌ Error fetching clients:", error)
      setClientOptions([])
      toast.error(`Error connecting to server: ${error.message}`)
    }
  }

  // Fetch work orders from ErectionDatabasesearch
  const fetchWorkOrders = async () => {
    try {
      setLoading(true)
      console.log("Fetching work orders from:", `${API_BASE_URL}/getDistinctErectionWorkOrders/details`)
      const workOrderResponse = await fetch(`${API_BASE_URL}/getDistinctErectionWorkOrders/details`)
      console.log("Work Order response status:", workOrderResponse.status)
      if (workOrderResponse.ok) {
        const workOrderData = await workOrderResponse.json()
        console.log("Work Orders received:", workOrderData)
        setWorkOrders(workOrderData || [])
      } else {
        console.error("Error fetching work orders:", workOrderResponse.status, workOrderResponse.statusText)
        const errorText = await workOrderResponse.text()
        console.error("Error details:", errorText)
        toast.error(`Error fetching work orders: ${workOrderResponse.statusText}`)
      }
    } catch (error) {
      console.error("Error fetching work orders:", error)
      toast.error(`Error fetching work orders: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  // NEW: Handle client name selection
  const handleClientNameChange = (clientName) => {
    setSelectedClientName(clientName)
  }

  // Handle work order selection
  const handleWorkOrderChange = (workOrder) => {
    setSelectedWorkOrder(workOrder)
    if (!workOrder) {
      // Clear other dropdowns when work order is cleared
      setSelectedServiceDescription("")
      setSelectedUOM("")
      setSelectedDataModuleOption("")
    }
  }

  // Handle service description selection
  const handleServiceDescriptionChange = (serviceDescription) => {
    setSelectedServiceDescription(serviceDescription)
    if (serviceDescription) {
      // Auto-populate UOM and Data Module based on service description
      setSelectedUOM("MT")
      setSelectedDataModuleOption(serviceDescription) // Same as service description
    } else {
      // Clear dependent dropdowns
      setSelectedUOM("")
      setSelectedDataModuleOption("")
    }
  }

  // Handle search button click - Updated to show both components
  const handleSearch = () => {
    if (!selectedWorkOrder) {
      toast.warning("Please select a Work Order to search")
      return
    }
    if (!selectedServiceDescription) {
      toast.warning("Please select a Service Description to search")
      return
    }
    if (!selectedDataModuleOption) {
      toast.warning("Please select a Data Module to search")
      return
    }

    console.log("Search clicked with:", {
      clientName: selectedClientName, // NEW: Include client name
      workOrder: selectedWorkOrder,
      serviceDescription: selectedServiceDescription,
      uom: selectedUOM,
      dataModule: selectedDataModuleOption,
    })

    // Set the selected data module for rendering the appropriate component
    setSelectedDataModule(selectedDataModuleOption)
    setShowDatabaseSearch(true)
  }

  // Handle clear/back from database search - Updated to reset all fields
  const handleClearSearch = () => {
    setShowDatabaseSearch(false)
    setSelectedDataModule("")
    // Reset all dropdown selections
    setSelectedClientName("")
    setSelectedWorkOrder("")
    setSelectedServiceDescription("")
    setSelectedUOM("")
    setSelectedDataModuleOption("")
  }

  // Render the appropriate database search component based on selected data module
  const renderDatabaseSearchComponent = () => {
    const selectedFilters = {
      clientName: selectedClientName,
      workOrder: selectedWorkOrder,
      serviceDescription: selectedServiceDescription,
      uom: selectedUOM,
      dataModule: selectedDataModuleOption,
    }

    switch (selectedDataModule) {
      case "Erection":
        return <ErectionDatabasesearch onClear={handleClearSearch} selectedFilters={selectedFilters} />
      case "Alignment":
        return <AlignmentDatabasesearch onClear={handleClearSearch} selectedFilters={selectedFilters} />
      case "Painting":
        return <PaintingDatabasesearch onClear={handleClearSearch} selectedFilters={selectedFilters} />
      default:
        return null
    }
  }

  return (
    <div className="erectswordwraptigerpper-container-main">
      {/* Header */}
      <div className="erectswordwraptigerpper-header-section">
        <div className="erectswordwraptigerpper-title-container">
          <h3>Erection Module</h3>
        </div>
      </div>

      {/* Filter Section */}
      <div className="erectswordwraptigerpper-filter-section">
        <div className="erectswordwraptigerpper-filter-container">
          <div className="erectswordwraptigerpper-filter-row">
            {/* NEW: Client Name Dropdown */}
            <div className="erectswordwraptigerpper-dropdown-container">
              <label className="erectswordwraptigerpper-dropdown-label">Client Name</label>
              <select
                className="erectswordwraptigerpper-dropdown-select"
                value={selectedClientName}
                onChange={(e) => handleClientNameChange(e.target.value)}
                disabled={loading}
              >
                <option value="">Select Client Name</option>
                {clientOptions.map((client, index) => (
                  <option key={`client_${index}`} value={client.value}>
                    {client.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Work Order Dropdown */}
            <div className="erectswordwraptigerpper-dropdown-container">
              <label className="erectswordwraptigerpper-dropdown-label">Work Order</label>
              <select
                className="erectswordwraptigerpper-dropdown-select"
                value={selectedWorkOrder}
                onChange={(e) => handleWorkOrderChange(e.target.value)}
                disabled={loading}
              >
                <option value="">Select Work Order</option>
                {workOrders.map((workOrder, index) => (
                  <option key={`work_order_${index}`} value={workOrder}>
                    {workOrder}
                  </option>
                ))}
              </select>
            </div>

            {/* Service Description Dropdown */}
            <div className="erectswordwraptigerpper-dropdown-container">
              <label className="erectswordwraptigerpper-dropdown-label">Service Description</label>
              <select
                className="erectswordwraptigerpper-dropdown-select"
                value={selectedServiceDescription}
                onChange={(e) => handleServiceDescriptionChange(e.target.value)}
                disabled={!selectedWorkOrder}
              >
                <option value="">Select Service Description</option>
                {serviceDescriptionOptions.map((option, index) => (
                  <option key={`service_desc_${index}`} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            {/* UOM Dropdown */}
            <div className="erectswordwraptigerpper-dropdown-container">
              <label className="erectswordwraptigerpper-dropdown-label">UOM</label>
              <select
                className="erectswordwraptigerpper-dropdown-select"
                value={selectedUOM}
                onChange={(e) => setSelectedUOM(e.target.value)}
                disabled={!selectedServiceDescription}
              >
                <option value="">Select UOM</option>
                <option value="MT">MT</option>
              </select>
            </div>

            {/* Data Module Dropdown */}
            <div className="erectswordwraptigerpper-dropdown-container">
              <label className="erectswordwraptigerpper-dropdown-label">Data Module</label>
              <select
                className="erectswordwraptigerpper-dropdown-select"
                value={selectedDataModuleOption}
                onChange={(e) => setSelectedDataModuleOption(e.target.value)}
                disabled={!selectedServiceDescription}
              >
                <option value="">Select Data Module</option>
                {selectedServiceDescription && (
                  <option value={selectedServiceDescription}>{selectedServiceDescription}</option>
                )}
              </select>
            </div>

            {/* Search Button */}
            <div className="erectswordwraptigerpper-search-container">
              <button
                className="erectswordwraptigerpper-search-button"
                onClick={handleSearch}
                disabled={loading || !selectedWorkOrder || !selectedServiceDescription || !selectedDataModuleOption}
              >
                {loading ? "Loading..." : "Search"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Values Display */}
      {(selectedClientName || selectedWorkOrder) && (
        <div className="erectswordwraptigerpper-selected-section">
          <div className="erectswordwraptigerpper-selected-container">
            <h4>Selected Configuration:</h4>
            <div className="erectswordwraptigerpper-selected-grid">
              {/* NEW: Display selected client name */}
              {selectedClientName && (
                <div className="erectswordwraptigerpper-selected-item">
                  <span className="erectswordwraptigerpper-selected-label">Client Name:</span>
                  <span className="erectswordwraptigerpper-selected-value">{selectedClientName}</span>
                </div>
              )}
              {selectedWorkOrder && (
                <div className="erectswordwraptigerpper-selected-item">
                  <span className="erectswordwraptigerpper-selected-label">Work Order:</span>
                  <span className="erectswordwraptigerpper-selected-value">{selectedWorkOrder}</span>
                </div>
              )}
              {selectedServiceDescription && (
                <div className="erectswordwraptigerpper-selected-item">
                  <span className="erectswordwraptigerpper-selected-label">Service Description:</span>
                  <span className="erectswordwraptigerpper-selected-value">{selectedServiceDescription}</span>
                </div>
              )}
              {selectedUOM && (
                <div className="erectswordwraptigerpper-selected-item">
                  <span className="erectswordwraptigerpper-selected-label">UOM:</span>
                  <span className="erectswordwraptigerpper-selected-value">{selectedUOM}</span>
                </div>
              )}
              {selectedDataModuleOption && (
                <div className="erectswordwraptigerpper-selected-item">
                  <span className="erectswordwraptigerpper-selected-label">Data Module:</span>
                  <span className="erectswordwraptigerpper-selected-value">{selectedDataModuleOption}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* NEW: Show Database Search component below when search is performed */}
      {showDatabaseSearch && selectedDataModule && renderDatabaseSearchComponent()}

      {/* Instructions - Only show when database search is not shown */}
      {!showDatabaseSearch && (
        <div className="erectswordwraptigerpper-instructions-section">
          {/* Add any instructions content here if needed */}
        </div>
      )}
    </div>
  )
}

export default ErectionWrapper;
