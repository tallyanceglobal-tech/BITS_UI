import { useState, useEffect } from "react"
import { toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import FabWrapper from "../FabricationNewComponent/FabWrapper"
import { CombinedResultsTable } from "../Productionwrappercomponent/combinedresults"
// import PrefabricatedTable from "../Productionwrappercomponent/prefabriacteddatatable"
import WorkOrderOutResultEnhanced from "../Productionwrappercomponent/workorderoutresults"
import FabricationDatabasesearch from "../FabricationNewComponent/FabricationDatabasesearch" // NEW: Import the edit component
import "../Fabrication Design/productionwrapper.css"
import { useProductionData } from "../Productionwrappercomponent/useproductiondata"
import { FilterSection } from "../Productionwrappercomponent/filterproductiondata"
import { SelectedValuesDisplay } from "../Productionwrappercomponent/selectedproduction"
import { InstructionsSection } from "../Productionwrappercomponent/instructionproduction"
import { CombinedResultsTableWrapper } from "../Productionwrappercomponent/combinedresultstablewrapper"

const MainProductionWrapper = () => {
  const [loading, setLoading] = useState(false)
  const [clientOptions, setClientOptions] = useState([])
  const [workOrders, setWorkOrders] = useState([])
  const [serviceDescriptions, setServiceDescriptions] = useState([])
  const [raNumbers, setRaNumbers] = useState([])
  const [workOrderSources, setWorkOrderSources] = useState({})
  const [serviceDescSources, setServiceDescSources] = useState({})
  const [raNumberSources, setRaNumberSources] = useState({})
  const [selectedClientName, setSelectedClientName] = useState("")
  const [selectedWorkOrder, setSelectedWorkOrder] = useState("")
  const [selectedServiceDescription, setSelectedServiceDescription] = useState("")
  const [selectedRaNo, setSelectedRaNo] = useState("")
  const [searchResults, setSearchResults] = useState([])
  const [showSearchResults, setShowSearchResults] = useState(false)
  const [showNewEntry, setShowNewEntry] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [showPrefabricatedTable, setShowPrefabricatedTable] = useState(false)
  const [showWorkOrderOutResults, setShowWorkOrderOutResults] = useState(false)

  // NEW: Edit Mode States
  const [showEditMode, setShowEditMode] = useState(false)
  const [editWorkOrder, setEditWorkOrder] = useState("")
  const [editRaNo, setEditRaNo] = useState("")
  const [editServiceDescription, setEditServiceDescription] = useState("")

  // Use the custom hook for all unified data operations
  const {
    fetchClients,
    fetchCombinedWorkOrders,
    fetchCombinedServiceDescriptionsByWorkOrder,
    fetchCombinedRaNumbersByWorkOrder,
    handleSearch: performSearch,
    getWorkOrderDisplayLabel,
    getServiceDescDisplayLabel,
    getRaNoDisplayLabel,
    // NEW UNIFIED FUNCTIONS - Fetch from ALL sources
    fetchAllClients,
    fetchAllWorkOrders,
    fetchAllServiceDescriptions,
    fetchAllRaNumbers,
    handleAllSearch,
  } = useProductionData({
    setLoading,
    setClientOptions,
    setWorkOrders,
    setServiceDescriptions,
    setRaNumbers,
    setWorkOrderSources,
    setServiceDescSources,
    setRaNumberSources,
    setSearchResults,
    setShowSearchResults,
    workOrderSources,
    serviceDescSources,
    raNumberSources,
  })

  // Fetch initial data on component mount - NOW USING UNIFIED FUNCTIONS
  useEffect(() => {
    console.log("🚀 MainProductionWrapper: Loading initial data from ALL sources...")
    fetchAllClients()
  }, [])

  // Fetch work orders when client name changes - NOW USING UNIFIED FUNCTIONS
  useEffect(() => {
    if (selectedClientName) {
      console.log("🔄 MainProductionWrapper: Fetching work orders for client:", selectedClientName)
      fetchAllWorkOrders(selectedClientName)
      // Reset dependent selections
      setSelectedWorkOrder("")
      setSelectedServiceDescription("")
      setSelectedRaNo("")
      setServiceDescriptions([])
      setRaNumbers([])
    } else {
      setWorkOrders([])
      setSelectedWorkOrder("")
      setSelectedServiceDescription("")
      setSelectedRaNo("")
      setServiceDescriptions([])
      setRaNumbers([])
    }
  }, [selectedClientName])

  // Fetch service descriptions when work order changes - NOW USING UNIFIED FUNCTIONS
  useEffect(() => {
    if (selectedClientName && selectedWorkOrder) {
      console.log("🔄 MainProductionWrapper: Fetching service descriptions for:", {
        client: selectedClientName,
        workOrder: selectedWorkOrder,
      })
      fetchAllServiceDescriptions(selectedClientName, selectedWorkOrder)
      // Reset dependent selections
      setSelectedServiceDescription("")
      setSelectedRaNo("")
      setRaNumbers([])
    } else {
      setServiceDescriptions([])
      setSelectedServiceDescription("")
      setSelectedRaNo("")
      setRaNumbers([])
    }
  }, [selectedClientName, selectedWorkOrder])

  // Fetch RA numbers when service description changes - NOW USING UNIFIED FUNCTIONS
  useEffect(() => {
    if (selectedClientName && selectedWorkOrder && selectedServiceDescription) {
      console.log("🔄 MainProductionWrapper: Fetching RA numbers for:", {
        client: selectedClientName,
        workOrder: selectedWorkOrder,
        serviceDescription: selectedServiceDescription,
      })
      fetchAllRaNumbers(selectedClientName, selectedWorkOrder, selectedServiceDescription)
      // Reset dependent selection
      setSelectedRaNo("")
    } else {
      setRaNumbers([])
      setSelectedRaNo("")
    }
  }, [selectedClientName, selectedWorkOrder, selectedServiceDescription])

  // Handle refresh button click with smooth refresh
  const handleRefresh = () => {
    setRefreshing(true)
    toast.info("Refreshing data from all sources...")

    // Reset all selections
    setSelectedClientName("")
    setSelectedWorkOrder("")
    setSelectedServiceDescription("")
    setSelectedRaNo("")
    setWorkOrders([])
    setServiceDescriptions([])
    setRaNumbers([])
    setSearchResults([])
    setShowSearchResults(false)
    setShowPrefabricatedTable(false)
    setShowWorkOrderOutResults(false)

    // Refetch initial data from all sources
    setTimeout(() => {
      fetchAllClients().finally(() => {
        setRefreshing(false)
        toast.success("All data refreshed successfully from all sources!")
      })
    }, 500)
  }

  // Handle search - NOW USING UNIFIED SEARCH
  const handleSearch = async () => {
    if (!selectedClientName || !selectedWorkOrder || !selectedServiceDescription || !selectedRaNo) {
      toast.warning("Please select all options before searching")
      return
    }

    console.log("🔍 MainProductionWrapper: Performing unified search with:", {
      clientName: selectedClientName,
      workOrder: selectedWorkOrder,
      serviceDescription: selectedServiceDescription,
      raNo: selectedRaNo,
    })

    await handleAllSearch(selectedClientName, selectedWorkOrder, selectedServiceDescription, selectedRaNo)

    // Show prefabricated table after search
    setShowPrefabricatedTable(true)
  }

  // Handle new entry
  const handleNewEntry = () => {
    console.log("➕ MainProductionWrapper: Opening new entry form")
    setShowNewEntry(true)
  }

  // NEW: Handle Edit Click - Load FabricationDatabasesearch with auto-selected values
  const handleEditClick = (workOrder, raNo, serviceDescription) => {
    console.log("✏️ Edit clicked - Loading FabricationDatabasesearch with:", { workOrder, raNo, serviceDescription })
    
    // Check if service is fabrication-related
    if (serviceDescription.toLowerCase().includes("fabrication")) {
      setEditWorkOrder(workOrder)
      setEditRaNo(raNo)
      setEditServiceDescription(serviceDescription)
      setShowEditMode(true)
      toast.info("Loading Fabrication Editor...")
    } else {
      toast.warning(`Edit not available for ${serviceDescription}. Contact admin for other modules.`)
    }
  }

  // Handle back to production management
  const handleBackToProduction = () => {
    console.log("⬅️ MainProductionWrapper: Returning to production management")
    setShowNewEntry(false)
    setShowSearchResults(false)
    setShowPrefabricatedTable(false)
    setShowWorkOrderOutResults(false)
    setShowEditMode(false) // NEW: Close edit mode too
  }

  // Handle clear search
  const handleClearSearch = () => {
    console.log("🧹 MainProductionWrapper: Clearing search results")
    setShowSearchResults(false)
    setSearchResults([])
    setShowPrefabricatedTable(false)
    setShowWorkOrderOutResults(false)
  }

  // Handle work order out results
  const handleWorkOrderOutResults = () => {
    console.log("📊 MainProductionWrapper: Opening work order out results")
    setShowWorkOrderOutResults(true)
    setShowSearchResults(false)
    setShowPrefabricatedTable(false)
  }

  // Handle clear work order out results
  const handleClearWorkOrderOutResults = () => {
    console.log("🧹 MainProductionWrapper: Clearing work order out results")
    setShowWorkOrderOutResults(false)
  }

  // If showing new entry, render FabWrapper
  if (showNewEntry) {
    return <FabWrapper onBackToProduction={handleBackToProduction} />
  }

  // NEW: If showing edit mode, render FabricationDatabasesearch
  if (showEditMode) {
    return (
      <div className="prodwrap-edit-container">
        <div className="prodwrap-edit-header">
          <h2>Edit Fabrication Data</h2>
         <button
  onClick={() => setShowEditMode(false)}
  style={{
    background: 'linear-gradient(90deg, #007bff, #00b4d8)',
    color: 'white',
    border: 'none',
    padding: '10px 18px',
    borderRadius: '8px',
    fontSize: '15px',
    fontWeight: '500',
    cursor: 'pointer',
    boxShadow: '0 3px 6px rgba(0, 0, 0, 0.2)',
    transition: 'all 0.3s ease',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
  }}
  onMouseOver={(e) => {
    e.target.style.background = 'linear-gradient(90deg, #0056b3, #0096c7)';
    e.target.style.transform = 'scale(1.05)';
  }}
  onMouseOut={(e) => {
    e.target.style.background = 'linear-gradient(90deg, #007bff, #00b4d8)';
    e.target.style.transform = 'scale(1)';
  }}
>
  ← Back to Production
</button>

        </div>
        <FabricationDatabasesearch
          selectedFilters={{
            workOrder: editWorkOrder,
            raNo: editRaNo, // Pass RA NO for auto-assignment if needed
          }}
          onBackToProduction={() => setShowEditMode(false)} // Use existing onClear prop if available
        />
      </div>
    )
  }

  return (
    <div className="prodwrap-container-main">
      {/* Header Section - Updated for Unified System */}
      <div className="prodwrap-header-section">
        <div className="prodwrap-header-content"></div>
      </div>

      {/* Filter Section - Pass edit handler */}
      <FilterSection
        clientOptions={clientOptions}
        workOrders={workOrders}
        serviceDescriptions={serviceDescriptions}
        raNumbers={raNumbers}
        selectedClientName={selectedClientName}
        selectedWorkOrder={selectedWorkOrder}
        selectedServiceDescription={selectedServiceDescription}
        selectedRaNo={selectedRaNo}
        setSelectedClientName={setSelectedClientName}
        setSelectedWorkOrder={setSelectedWorkOrder}
        setSelectedServiceDescription={setSelectedServiceDescription}
        setSelectedRaNo={setSelectedRaNo}
        loading={loading}
        handleSearch={handleSearch}
        handleNewEntry={handleNewEntry}
        handleRefresh={handleRefresh}
        refreshing={refreshing}
        getWorkOrderDisplayLabel={getWorkOrderDisplayLabel}
        getServiceDescDisplayLabel={getServiceDescDisplayLabel}
        getRaNoDisplayLabel={getRaNoDisplayLabel}
        handleWorkOrderOutResults={handleWorkOrderOutResults}
      />

      {/* Selected Values Display */}
      <SelectedValuesDisplay
        selectedClientName={selectedClientName}
        selectedWorkOrder={selectedWorkOrder}
        selectedServiceDescription={selectedServiceDescription}
        selectedRaNo={selectedRaNo}
        getWorkOrderDisplayLabel={getWorkOrderDisplayLabel}
        getServiceDescDisplayLabel={getServiceDescDisplayLabel}
        getRaNoDisplayLabel={getRaNoDisplayLabel}
      />

      {/* Loading Indicator */}
      {loading && (
        <div className="prodwrap-loading-section">
          <div className="prodwrap-loading-container">
            <div className="prodwrap-loading-spinner"></div>
            <div className="prodwrap-loading-text">
              <h4>Loading data from all sources...</h4>
            </div>
          </div>
        </div>
      )}

      {/* Prefabricated Table - Shows filtered data only - Pass edit handler */}
      {showPrefabricatedTable && (
        <div className="prodwrap-prefab-wrapper">
          {/* <PrefabricatedTable
            filterCriteria={{
              clientName: selectedClientName,
              workOrder: selectedWorkOrder,
              serviceDescription: selectedServiceDescription,
              raNo: selectedRaNo,
            }}
            onClearResults={handleClearSearch}
            onEdit={handleEditClick} // NEW: Pass edit handler
          /> */}
        </div>
      )}

      {/* Unified Search Results Table - Shows data from ALL sources - Pass edit handler */}
      {showSearchResults && (
        <div className="prodwrap-results-wrapper">
          {/* Combined Results Table - Shows all data sources together */}
          <CombinedResultsTableWrapper 
            searchResults={searchResults} 
            handleClearSearch={handleClearSearch}
            onEdit={handleEditClick} // NEW: Pass edit handler
          />

          {/* Summary Section */}
          <div className="prodwrap-results-summary"></div>
        </div>
      )}

      {/* Work Order Out Results - Shows data from work_order_out_fabrication */}
      {showWorkOrderOutResults && (
        <div className="prodwrap-workorder-out-wrapper">
          <WorkOrderOutResultEnhanced handleClearSearch={handleClearWorkOrderOutResults} />
        </div>
      )}

      {/* Instructions - Only show when no search results */}
      {!showSearchResults && !showPrefabricatedTable && !showWorkOrderOutResults && (
        <div className="prodwrap-instructions-wrapper">
          <InstructionsSection />

          {/* Enhanced Instructions for Unified System */}
          <div className="prodwrap-unified-instructions">
            <div className="prodwrap-instructions-grid">
              <div className="prodwrap-instruction-card"></div>
            </div>
          </div>

          {/* Data Source Information */}
          <div className="prodwrap-data-sources-info">
            <h4 className="prodwrap-sources-title">Connected Data Sources:</h4>
            <div className="prodwrap-sources-list">
              <div className="prodwrap-source-item">
                <span className="prodwrap-source-indicator fabrication"></span>
                <div className="prodwrap-source-details">
                  <h5>Fabrication Drawing Entry</h5>
                  <p>Contains drawing numbers, mark numbers, quantities, and weights from fabrication processes.</p>
                </div>
              </div>
              <div className="prodwrap-source-item">
                <span className="prodwrap-source-indicator mtr-fab"></span>
                <div className="prodwrap-source-details">
                  <h5>MTR Fabrication Module</h5>
                  <p>Specialized for meter-based fabrication with length measurements and mark quantities.</p>
                </div>
              </div>
              <div className="prodwrap-source-item">
                <span className="prodwrap-source-indicator inch-meter-fab"></span>
                <div className="prodwrap-source-details">
                  <h5>Inch Meter Fabrication Module</h5>
                  <p>Handles inch-meter based fabrication data with precise length calculations.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Status Bar */}
      <div className="prodwrap-status-bar">
        <div className="prodwrap-status-left">
          <span className="prodwrap-status-indicator active"></span>
          <span className="prodwrap-status-text">System Online - All Sources Connected</span>
        </div>
        <div className="prodwrap-status-right">
          <span className="prodwrap-status-info">Last Updated: {new Date().toLocaleTimeString()}</span>
        </div>
      </div>
    </div>
  )
}

export default MainProductionWrapper;