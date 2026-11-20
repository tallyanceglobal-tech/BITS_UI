import { useState, useEffect } from "react"
import { toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import { ClientDataFetcher } from "../ProductionManagementcomponent/Fabwrappersearch"

import { UtilityFunctions } from "../ProductionManagementcomponent/UtilityFunctions"
import { SearchHandlers } from "../ProductionManagementcomponent/SearchHandlers"
import { SearchableDropdown } from "../ProductionManagementcomponent/SearchableDropdown"
import "../Fabrication Design/FabWrapper.css"

const MainFabWrapper = ({ onBackToProduction }) => {
  // State management
  const [loading, setLoading] = useState(false)
  const [workOrders, setWorkOrders] = useState([])
  const [clientOptions, setClientOptions] = useState([])
  const [serviceDescriptions, setServiceDescriptions] = useState([])
  const [uomOptions, setUomOptions] = useState([])
  const [dataModuleOptions, setDataModuleOptions] = useState([])
  const [workOrderSources, setWorkOrderSources] = useState({})
  const [showSearchResults, setShowSearchResults] = useState(false)
  const [activeSearchComponent, setActiveSearchComponent] = useState(null)
  const [selectedClientName, setSelectedClientName] = useState("")
  const [selectedWorkOrder, setSelectedWorkOrder] = useState("")
  const [selectedServiceDescription, setSelectedServiceDescription] = useState("")
  const [selectedUOM, setSelectedUOM] = useState("")
  const [selectedDataModule, setSelectedDataModule] = useState("")

  // Initialize hooks
  const { fetchClients } = ClientDataFetcher({ setClientOptions })
  const { fetchWorkOrders, fetchServiceDescriptionsByWorkOrder, updateUOMAndDataModule } = WorkOrderDataFetcher({
    setLoading,
    setWorkOrders,
    setWorkOrderSources,
    selectedWorkOrder,
    workOrderSources,
    setServiceDescriptions,
    setUomOptions,
    setSelectedUOM,
    setDataModuleOptions,
    setSelectedDataModule,
    selectedServiceDescription,
  })
  const { parseDataModuleFromServiceDesc, getWorkOrderDisplayLabel } = UtilityFunctions()
  const {
    handleClientNameChange,
    handleWorkOrderChange,
    handleServiceDescriptionChange,
    handleSearch,
    handleClearSearch,
    renderSearchComponent,
  } = SearchHandlers({
    selectedWorkOrder,
    selectedServiceDescription,
    selectedDataModule,
    selectedClientName,
    selectedUOM,
    workOrderSources,
    setActiveSearchComponent,
    setShowSearchResults,
    setSelectedClientName,
    setSelectedWorkOrder,
    setSelectedServiceDescription,
    setSelectedUOM,
    setSelectedDataModule,
  })

  // Fetch clients on component mount
  useEffect(() => {
    fetchClients()
  }, [])

  // Fetch work orders when client changes
  useEffect(() => {
    if (selectedClientName) {
      fetchWorkOrders()
    } else {
      setWorkOrders([])
      setWorkOrderSources({})
      setSelectedWorkOrder("")
      setServiceDescriptions([])
      setSelectedServiceDescription("")
      setUomOptions([])
      setSelectedUOM("")
      setDataModuleOptions([])
      setSelectedDataModule("")
      setShowSearchResults(false)
      setActiveSearchComponent(null)
    }
  }, [selectedClientName])

  // Fetch service descriptions when work order changes
  useEffect(() => {
    if (selectedWorkOrder) {
      fetchServiceDescriptionsByWorkOrder(selectedWorkOrder)
    } else {
      setServiceDescriptions([])
      setSelectedServiceDescription("")
      setUomOptions([])
      setSelectedUOM("")
      setDataModuleOptions([])
      setSelectedDataModule("")
      setShowSearchResults(false)
      setActiveSearchComponent(null)
    }
  }, [selectedWorkOrder])

  // Update UOM and Data Module when service description changes
  useEffect(() => {
    if (selectedServiceDescription && selectedWorkOrder) {
      updateUOMAndDataModule(selectedServiceDescription)
    } else {
      setUomOptions([])
      setSelectedUOM("")
      setDataModuleOptions([])
      setSelectedDataModule("")
      setShowSearchResults(false)
      setActiveSearchComponent(null)
    }
  }, [selectedServiceDescription])

  return (
    <div className="fabwrap-container">
      {!showSearchResults ? (
        <div className="fabwrap-search-container">
          <h2 className="fabwrap-title">Fabrication Search</h2>
          <div className="fabwrap-search-grid">
            <div className="fabwrap-search-field">
              <label className="fabwrap-label">Client Name</label>
              <SearchableDropdown
                options={clientOptions}
                selectedValue={selectedClientName}
                onSelect={handleClientNameChange}
                placeholder="Select Client Name"
                getOptionLabel={(option) => option.label}
                getOptionValue={(option) => option.value}
              />
            </div>
            <div className="fabwrap-search-field">
              <label className="fabwrap-label">Work Order</label>
              <SearchableDropdown
                options={workOrders.map((wo) => ({
                  value: wo,
                  label: getWorkOrderDisplayLabel(wo, workOrderSources),
                }))}
                selectedValue={selectedWorkOrder}
                onSelect={handleWorkOrderChange}
                placeholder="Select Work Order"
                disabled={!selectedClientName}
                getOptionLabel={(option) => option.label}
                getOptionValue={(option) => option.value}
              />
            </div>
            <div className="fabwrap-search-field">
              <label className="fabwrap-label">Service Description</label>
              <SearchableDropdown
                options={serviceDescriptions.map((desc) => ({
                  value: desc,
                  label: desc,
                }))}
                selectedValue={selectedServiceDescription}
                onSelect={handleServiceDescriptionChange}
                placeholder="Select Service Description"
                disabled={!selectedWorkOrder}
                getOptionLabel={(option) => option.label}
                getOptionValue={(option) => option.value}
              />
            </div>
            <div className="fabwrap-search-field">
              <label className="fabwrap-label">UOM</label>
              <SearchableDropdown
                options={uomOptions.map((uom) => ({
                  value: uom,
                  label: uom,
                }))}
                selectedValue={selectedUOM}
                onSelect={setSelectedUOM}
                placeholder="Select UOM"
                disabled={!selectedServiceDescription}
                getOptionLabel={(option) => option.label}
                getOptionValue={(option) => option.value}
              />
            </div>
            <div className="fabwrap-search-field">
              <label className="fabwrap-label">Data Module</label>
              <SearchableDropdown
                options={dataModuleOptions.map((module) => ({
                  value: module,
                  label: module,
                }))}
                selectedValue={selectedDataModule}
                onSelect={setSelectedDataModule}
                placeholder="Select Data Module"
                disabled={!selectedServiceDescription}
                getOptionLabel={(option) => option.label}
                getOptionValue={(option) => option.value}
              />
            </div>
          </div>
          <div className="fabwrap-button-container">
            <button
              className="fabwrap-search-button"
              onClick={handleSearch}
              disabled={loading || !selectedClientName || !selectedWorkOrder || !selectedServiceDescription}
            >
              {loading ? "Searching..." : "Search"}
            </button>
            <button className="fabwrap-back-button" onClick={onBackToProduction}>
              Back to Production
            </button>
          </div>
        </div>
      ) : (
        <div className="fabwrap-results-container">
          {renderSearchComponent()}
        </div>
      )}
    </div>
  )
}

export default MainFabWrapper;