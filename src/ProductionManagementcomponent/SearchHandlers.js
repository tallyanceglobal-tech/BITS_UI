import { toast } from "react-toastify"
import FabricationDatabasesearch from "../FabricationNewComponent/FabricationDatabasesearch"
import ErectionDatabasesearch from "../ErectionNewComponent/ErectionDatabasesearch"
import AlignmentDatabasesearch from "../AlignmentNewComponent/AlignmentDatabasesearch"
import PaintingDatabasesearch from "../PaintingComponent/Painting"
import Incmeterfabricationdatabasesearch from "../FabricationNewComponent/InchFabricationDatabasesearch"
import SquareMeterFabrication from "../FabricationNewComponent/SqmFabricationDatabasesearch.jsx"
import CubicMeterFabrication from "../FabricationNewComponent/CubicFabricationdatabasesearch.jsx"
import MeterFabrication from "../FabricationNewComponent/MtrFabricationDatabaseSearch.jsx"
import InchMeterFabrication from "../FabricationNewComponent/InchFabricationDatabasesearch.jsx"
import PreFabricatedErection from "../PreFabricatedComponent/Prefabricationerection.jsx"
import MeterPreFabricatedProduction from "../PreFabricatedComponent/MeterPrefabricatedProduction.jsx"

export const SearchHandlers = ({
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
}) => {
  // Handle client name selection
  const handleClientNameChange = (clientName) => {
    setSelectedClientName(clientName)
  }

  // Handle work order selection
  const handleWorkOrderChange = (workOrder) => {
    setSelectedWorkOrder(workOrder)
    setSelectedServiceDescription("")
    setSelectedUOM("")
    setSelectedDataModule("")
    setShowSearchResults(false)
    setActiveSearchComponent(null)
  }

  // Handle service description selection
  const handleServiceDescriptionChange = (serviceDesc) => {
    setSelectedServiceDescription(serviceDesc)
    setShowSearchResults(false)
    setActiveSearchComponent(null)
  }

  // ENHANCED: Handle search button click with source detection
  const handleSearch = () => {
    if (!selectedWorkOrder) {
      toast.warning("Please select a Work Order to search")
      return
    }
    if (!selectedServiceDescription) {
      toast.warning("Please select a Service Description to search")
      return
    }
    if (!selectedDataModule) {
      toast.warning("Please select a Data Module to search")
      return
    }

    console.log("Search clicked with:", {
      clientName: selectedClientName,
      workOrder: selectedWorkOrder,
      serviceDescription: selectedServiceDescription,
      uom: selectedUOM,
      dataModule: selectedDataModule,
      workOrderSource: workOrderSources[selectedWorkOrder],
    })

    // Handle Pre Fabrication data module
    if (selectedDataModule === "Pre Fabrication") {
      setActiveSearchComponent("pre-fabricated-erection")
      setShowSearchResults(true)
      toast.success("Showing Pre-Fabricated Erection Database Search")
      return
    }

    // NEW: Handle Pre Fabricated data module for meter_pre_fabricated_drawing_entry
    if (selectedDataModule === "Pre Fabricated") {
      setActiveSearchComponent("meter-pre-fabricated-production")
      setShowSearchResults(true)
      toast.success("Showing Meter Pre-Fabricated Production Database Search")
      return
    }

    // Check UOM for specific components
    if (selectedUOM === "MTR" || selectedUOM === "RM") {
      setActiveSearchComponent("meter-fabrication")
      setShowSearchResults(true)
      toast.success(`Showing ${selectedUOM === "MTR" ? "Meter" : "Running Meter"} Fabrication Database Search`)
      return
    }

    // Handle INM UOM for Inch Meter Fabrication
    if (selectedUOM === "INM") {
      setActiveSearchComponent("inch-meter-fabrication")
      setShowSearchResults(true)
      toast.success(`Showing Inch Meter Fabrication Database Search`)
      return
    }

    // Handle SQM UOM for Square Meter Fabrication
    if (selectedUOM === "SQM") {
      setActiveSearchComponent("square-meter-fabrication")
      setShowSearchResults(true)
      toast.success(`Showing Square Meter Fabrication Database Search`)
      return
    }

    // Handle CUM UOM for Cubic Meter Fabrication
    if (selectedUOM === "CUM") {
      setActiveSearchComponent("cubic-meter-fabrication")
      setShowSearchResults(true)
      toast.success(`Showing Cubic Meter Fabrication Database Search`)
      return
    }

    // Determine which search component to show based on data module
    let searchComponent = null
    switch (selectedDataModule.toLowerCase()) {
      case "fabrication":
        searchComponent = "fabrication"
        break
      case "erection":
        searchComponent = "erection"
        break
      case "alignment":
        searchComponent = "alignment"
        break
      case "painting":
        searchComponent = "painting"
        break
      default:
        searchComponent = "fabrication"
    }

    setActiveSearchComponent(searchComponent)
    setShowSearchResults(true)
    toast.success(`Showing ${selectedDataModule} search results`)
  }

  // Handle clear/back from search
  const handleClearSearch = () => {
    setShowSearchResults(false)
    setActiveSearchComponent(null)
    setSelectedClientName("")
    setSelectedWorkOrder("")
    setSelectedServiceDescription("")
    setSelectedUOM("")
    setSelectedDataModule("")
  }

  // ENHANCED: Render the appropriate search component with source information
  const renderSearchComponent = () => {
    const selectedFilters = {
      clientName: selectedClientName,
      workOrder: selectedWorkOrder,
      serviceDescription: selectedServiceDescription,
      uom: selectedUOM,
      dataModule: selectedDataModule,
      workOrderSource: workOrderSources[selectedWorkOrder],
    }

    switch (activeSearchComponent) {
      case "meter-fabrication":
        return <MeterFabrication onClear={handleClearSearch} selectedFilters={selectedFilters} />
      case "inch-meter-fabrication":
        return <InchMeterFabrication onClear={handleClearSearch} selectedFilters={selectedFilters} />
      case "square-meter-fabrication":
        return <SquareMeterFabrication onClear={handleClearSearch} selectedFilters={selectedFilters} />
      case "cubic-meter-fabrication":
        return <CubicMeterFabrication onClear={handleClearSearch} selectedFilters={selectedFilters} />
      case "inch-meter-fabrication2":
        return (
          <Incmeterfabricationdatabasesearch
            onClear={handleClearSearch}
            selectedFilters={selectedFilters}
            selectedUOM={selectedUOM}
          />
        )
      case "sqm-fabrication":
        return (
          <SquareMeterFabrication
            onClear={handleClearSearch}
            selectedFilters={selectedFilters}
            selectedUOM={selectedUOM}
          />
        )
      case "cubic-fabrication":
        return (
          <CubicMeterFabrication
            onClear={handleClearSearch}
            selectedFilters={selectedFilters}
            selectedUOM={selectedUOM}
          />
        )
      case "fabrication":
        return <FabricationDatabasesearch onClear={handleClearSearch} selectedFilters={selectedFilters} />
      case "erection":
        return <ErectionDatabasesearch onClear={handleClearSearch} selectedFilters={selectedFilters} />
      case "alignment":
        return <AlignmentDatabasesearch onClear={handleClearSearch} selectedFilters={selectedFilters} />
      case "painting":
        return <PaintingDatabasesearch onClear={handleClearSearch} selectedFilters={selectedFilters} />
      case "pre-fabricated-erection":
        return <PreFabricatedErection onClear={handleClearSearch} selectedFilters={selectedFilters} />
      case "meter-pre-fabricated-production":
        return <MeterPreFabricatedProduction onClear={handleClearSearch} selectedFilters={selectedFilters} />
      default:
        return null
    }
  }

  return {
    handleClientNameChange,
    handleWorkOrderChange,
    handleServiceDescriptionChange,
    handleSearch,
    handleClearSearch,
    renderSearchComponent,
  }
}