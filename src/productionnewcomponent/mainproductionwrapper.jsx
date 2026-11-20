import { useState, useEffect, useRef } from "react"
import { toast } from "react-toastify"
import { FiPlus, FiSearch, FiRefreshCw } from "react-icons/fi"
import "react-toastify/dist/ReactToastify.css"
import FabWrapper from "../FabricationNewComponent/FabWrapper"
import CombinedTableDataFab from "../productionnewcomponent/combinedtabledatafab"
import CombinedTableDataErect from "../productionnewcomponent/combinedtableerect"
import AlignmentCombinedTableData from "../productionnewcomponent/combinedtabledataalignment"
import CombinedTableDataPrefabricatedErection from "../productionnewcomponent/combinedtabledataprefabricated"
import CombinedTableDataPaint from "../productionnewcomponent/combineddatapainting.jsx"
import ConfirmModal from "../productionnewcomponent/confirmmodal"
import { InstructionsSection } from "../Productionwrappercomponent/instructionproduction"
import "../productionnewcomponent/designmainproductionwrapper.css"
import FabricationDatabasesearch from "../FabricationNewComponent/FabricationDatabasesearch"
import ErectionDatabaseSearch from "../ErectionNewComponent/ErectionDatabasesearch"
import AlignmentDatabasesearch from "../AlignmentNewComponent/AlignmentDatabasesearch"
import PreFabricatedErection from "../PreFabricatedComponent/Prefabricationerection"
import api from "../config/apiinstance.js"
import API_NATURAL from "../config/api.js"

const API_PRODUCTION = `${API_NATURAL.MAIN_API}/api/V2.0`;

const SearchableDropdown = ({
  options,
  selectedValue,
  onSelect,
  placeholder,
  disabled = false,
  getOptionLabel = (option) => option,
  getOptionValue = (option) => option,
  addButtonOnClick,
  isServiceDesc = false,
  keyProp,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [focusedIndex, setFocusedIndex] = useState(-1)
  const dropdownRef = useRef(null)
  const inputRef = useRef(null)
  const optionRefs = useRef([])

  const filteredOptions = options.filter((option) => {
    const label = getOptionLabel(option).toLowerCase()
    return label.includes(searchTerm.toLowerCase())
  })

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
        setSearchTerm("")
        setFocusedIndex(-1)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  useEffect(() => {
    if (isOpen && inputRef.current) inputRef.current.focus()
    if (!isOpen) {
      setFocusedIndex(-1)
      setSearchTerm("")
    }
  }, [isOpen])

  useEffect(() => {
    if (focusedIndex >= 0 && optionRefs.current[focusedIndex]) {
      optionRefs.current[focusedIndex].scrollIntoView({ block: "nearest" })
    }
  }, [focusedIndex])

  const handleSelect = (option) => {
    onSelect(getOptionValue(option))
    setIsOpen(false)
    setSearchTerm("")
    setFocusedIndex(-1)
  }

  const toggleDropdown = () => {
    if (!disabled) {
      setIsOpen(!isOpen)
      if (!isOpen) setSearchTerm("")
    }
  }

  const handleKeyDown = (e) => {
    if (disabled) return
    if (!isOpen) {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault()
        setIsOpen(true)
      }
      return
    }
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setFocusedIndex((prev) => Math.min(prev + 1, filteredOptions.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setFocusedIndex((prev) => Math.max(prev - 1, 0))
    } else if (e.key === "Enter") {
      e.preventDefault()
      if (focusedIndex >= 0 && filteredOptions[focusedIndex]) {
        handleSelect(filteredOptions[focusedIndex])
      }
    } else if (e.key === "Escape" || e.key === "Tab") {
      e.preventDefault()
      setIsOpen(false)
      setSearchTerm("")
      setFocusedIndex(-1)
    }
  }

  const selectedLabel = selectedValue
    ? getOptionLabel(options.find((opt) => getOptionValue(opt) === selectedValue) || selectedValue)
    : placeholder

  const hasValue = !!selectedValue

  return (
    <div className="pw-dropdown" ref={dropdownRef} key={keyProp}>
      <div
        className={`pw-trigger${disabled ? " pw-disabled" : ""}${hasValue ? " pw-has-value" : ""}${isOpen ? " pw-open" : ""}`}
        onClick={toggleDropdown}
        onKeyDown={handleKeyDown}
        tabIndex={disabled ? -1 : 0}
      >
        <span className="pw-trigger-text">
          {hasValue ? selectedLabel : <span className="pw-placeholder">{selectedLabel}</span>}
        </span>
        <svg className={`pw-chevron${isOpen ? " open" : ""}`} width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      {isOpen && !disabled && (
        <div className="pw-menu">
          <div className="pw-menu-search">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="pw-search-icon">
              <circle cx="5" cy="5" r="3.5" stroke="currentColor" strokeWidth="1.3" />
              <path d="M7.5 7.5L10 10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
            {addButtonOnClick && isServiceDesc ? (
              <div className="pw-search-with-add">
                <input
                  ref={inputRef}
                  type="text"
                  placeholder={`Search ${placeholder.toLowerCase()}...`}
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setFocusedIndex(-1) }}
                  className="pw-menu-input"
                  onMouseDown={(e) => e.stopPropagation()}
                  onKeyDown={handleKeyDown}
                />
                <button className="pw-add-btn" onClick={addButtonOnClick} tabIndex={-1}>
                  <FiPlus size={14} />
                </button>
              </div>
            ) : (
              <input
                ref={inputRef}
                type="text"
                placeholder={`Search...`}
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setFocusedIndex(-1) }}
                className="pw-menu-input"
                onMouseDown={(e) => e.stopPropagation()}
                onKeyDown={handleKeyDown}
              />
            )}
          </div>
          <div className="pw-menu-options">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option, index) => (
                <div
                  key={index}
                  ref={(el) => (optionRefs.current[index] = el)}
                  className={`pw-option${index === focusedIndex ? " pw-focused" : ""}${getOptionValue(option) === selectedValue ? " pw-selected" : ""}`}
                  onClick={() => handleSelect(option)}
                  onMouseDown={(e) => e.preventDefault()}
                >
                  {getOptionLabel(option)}
                </div>
              ))
            ) : (
              <div className="pw-no-options">No options found</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

const MainProductionWrapper = () => {
  const [loading, setLoading] = useState(false)
  const [clientOptions, setClientOptions] = useState([])
  const [workOrders, setWorkOrders] = useState([])
  const [serviceDescriptions, setServiceDescriptions] = useState([])
  const [raNumbers, setRaNumbers] = useState([])
  const [selectedClientName, setSelectedClientName] = useState("")
  const [selectedWorkOrder, setSelectedWorkOrder] = useState("")
  const [selectedServiceDescription, setSelectedServiceDescription] = useState("")
  const [selectedDataModule, setSelectedDataModule] = useState("")
  const [selectedRaNo, setSelectedRaNo] = useState("")
  const [dataModule, setDataModule] = useState("fabrication")
  const [tableData, setTableData] = useState([])
  const [showSearchResults, setShowSearchResults] = useState(false)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [deleteItem, setDeleteItem] = useState(null)
  const [showNewEntry, setShowNewEntry] = useState(false)
  const [activeTab, setActiveTab] = useState("production")
  const [editFilters, setEditFilters] = useState(null)
  const [raNoPlaceholder, setRaNoPlaceholder] = useState("Select RA NO")
  const [selectedUOM, setSelectedUOM] = useState("")

  const canSearch = !loading && !!selectedWorkOrder && !!selectedRaNo
  const noDropdownOpen = true

  useEffect(() => {
    const handleGlobalKey = (e) => {
      if ((e.key === "Enter" || e.key === " ") && canSearch) {
        const active = document.activeElement
        const isInDropdown = active && (active.classList.contains("pw-trigger") || active.classList.contains("pw-menu-input"))
        if (!isInDropdown) {
          e.preventDefault()
          handleSearch()
        }
      }
    }
    document.addEventListener("keydown", handleGlobalKey)
    return () => document.removeEventListener("keydown", handleGlobalKey)
  }, [canSearch, selectedWorkOrder, selectedRaNo, selectedDataModule])

  useEffect(() => {
    const fetchClients = async () => {
      try {
        setLoading(true)
        const response = await api.get(`${API_PRODUCTION}/getDistinctPlantLocationsAsClients/details`)
        if (response) {
          const data = response.data
          const clients = Array.isArray(data) ? data.map((loc) => ({ value: loc, label: loc })) : []
          setClientOptions(clients)
        } else {
          setClientOptions([])
          toast.error("Failed to search clients")
        }
      } catch (error) {
        setClientOptions([])
        toast.error("Error fetching clients")
      } finally {
        setLoading(false)
      }
    }
    fetchClients()
  }, [])

  useEffect(() => {
    if (selectedClientName) {
      const fetchWorkOrders = async () => {
        try {
          setLoading(true)
          const response = await api.get(
            `${API_PRODUCTION}/getWorkOrdersByPlantLocation/details?plantLocation=${encodeURIComponent(selectedClientName)}`,
          )
          if (response) {
            const data = response.data
            const formatted = Array.isArray(data) ? data.map((wo) => ({ value: wo, label: wo })) : []
            setWorkOrders(formatted)
          } else {
            setWorkOrders([])
            toast.error("Failed to search work orders")
          }
        } catch (error) {
          setWorkOrders([])
          toast.error("Error fetching work orders")
        } finally {
          setLoading(false)
        }
      }
      fetchWorkOrders()
    } else {
      setWorkOrders([])
      setSelectedWorkOrder("")
      setServiceDescriptions([])
      setRaNumbers([])
      setSelectedRaNo("")
      setSelectedDataModule("")
      setSelectedUOM("")
      setRaNoPlaceholder("Select RA NO")
      setTableData([])
      setShowSearchResults(false)
    }
  }, [selectedClientName])

  useEffect(() => {
    if (selectedWorkOrder) {
      const fetchServiceDescriptions = async () => {
        try {
          setLoading(true)
          const response = await api.get(
            `${API_PRODUCTION}/getServiceDescriptionsWithDataModule/details?workOrder=${encodeURIComponent(selectedWorkOrder)}`,
          )
          if (response) {
            const data = response.data
            const services = Array.isArray(data)
              ? data.map((item) => ({
                  value: item.service_desc,
                  label: item.service_desc,
                  dataModule: item.data_module?.toLowerCase() || "fabrication",
                  uom: item.uom || "",
                }))
              : []
            setServiceDescriptions(services)
          } else {
            setServiceDescriptions([])
            toast.error("Failed to search service descriptions")
          }
        } catch (error) {
          setServiceDescriptions([])
          toast.error("Error fetching service descriptions")
        } finally {
          setLoading(false)
        }
      }
      fetchServiceDescriptions()
    } else {
      setServiceDescriptions([])
      setSelectedServiceDescription("")
      setSelectedDataModule("")
      setSelectedUOM("")
      setRaNumbers([])
      setSelectedRaNo("")
      setRaNoPlaceholder("Select RA NO")
      setTableData([])
      setShowSearchResults(false)
    }
  }, [selectedWorkOrder])

  useEffect(() => {
    if (selectedServiceDescription) {
      const selectedService = serviceDescriptions.find((s) => s.value === selectedServiceDescription)
      if (selectedService) {
        setSelectedDataModule(selectedService.dataModule)
        setSelectedUOM(selectedService.uom?.toUpperCase().trim() || "")
      }
    } else {
      setSelectedDataModule("")
      setSelectedUOM("")
    }
  }, [selectedServiceDescription, serviceDescriptions])

  useEffect(() => {
    setRaNumbers([])
    setSelectedRaNo("")
    setRaNoPlaceholder("Loading RA NO...")

    if (!selectedWorkOrder || !selectedServiceDescription || !selectedDataModule) {
      setRaNoPlaceholder("Select Service Description")
      return
    }

    const dataModuleToUse = selectedDataModule.toLowerCase()

    const fetchRaNumbers = async () => {
      try {
        setLoading(true)
        let endpoint = ""

        if (dataModuleToUse === "fabrication") {
          endpoint = `${API_PRODUCTION}/getDistinctRaNoByWorkOrder/details?workOrder=${encodeURIComponent(selectedWorkOrder)}`
        } else if (dataModuleToUse === "erection") {
          endpoint = `${API_PRODUCTION}/erection-production/report/ra-nos/new?workOrders=${encodeURIComponent(selectedWorkOrder)}`
        } else if (dataModuleToUse === "alignment") {
          endpoint = `${API_PRODUCTION}/alignment-production/report/ra-nos?workOrders=${encodeURIComponent(selectedWorkOrder)}`
        } else if (dataModuleToUse === "prefabricatederection") {
          endpoint = `${API_PRODUCTION}/getDistinctRaNumbersByWorkOrderFromPostFabricatedModule/details?workOrder=${encodeURIComponent(selectedWorkOrder)}`
        } else if (dataModuleToUse === "painting") {
          endpoint = `${API_PRODUCTION}/painting-production/report/ra-nos/new?workOrders=${encodeURIComponent(selectedWorkOrder)}`
        } else {
          endpoint = `${API_PRODUCTION}/getDistinctRaNoByWorkOrder/details?workOrder=${encodeURIComponent(selectedWorkOrder)}`
        }

        const response = await api.get(endpoint)
        if (!response) throw new Error(`RA NO search failed: ${response.status}`)

        const result = response.data
        const rawRaNos = Array.isArray(result) ? result : result.data || []

        if (rawRaNos.length === 0) {
          setRaNumbers([])
          setRaNoPlaceholder("No RA NO available for this service")
          toast.info("No RA NO available for selected service description")
          return
        }

        const formatted = rawRaNos.map((ra) => {
          const moduleLabel = dataModuleToUse === "prefabricatederection"
            ? "Prefabricated Erection"
            : dataModuleToUse === "painting"
            ? "Painting"
            : dataModuleToUse.charAt(0).toUpperCase() + dataModuleToUse.slice(1)

          return {
            value: `${ra}_${dataModuleToUse}`,
            label: `${ra} (${moduleLabel})`,
            module: dataModuleToUse,
            raNo: ra,
          }
        })

        setRaNumbers(formatted)
        setRaNoPlaceholder("Select RA NO")
      } catch (error) {
        console.error("RA NO search error:", error)
        setRaNumbers([])
        setRaNoPlaceholder("Failed to load RA NO")
        toast.error("Failed to load RA numbers")
      } finally {
        setLoading(false)
      }
    }

    fetchRaNumbers()
  }, [selectedServiceDescription, selectedWorkOrder, serviceDescriptions, selectedDataModule])

  const handleSearch = async () => {
    if (!selectedWorkOrder || !selectedRaNo) {
      toast.error("Please select Work Order and RA NO")
      return
    }

    try {
      setLoading(true)

      const raParts = selectedRaNo.split("_")
      const raNo = raParts[0]
      const moduleFromValue = raParts[1]
      const moduleToUse = selectedDataModule || moduleFromValue

      const moduleLower = moduleToUse?.toLowerCase() || ""

      let endpoint = ""

      if (moduleLower === "fabrication") {
        endpoint = `${API_PRODUCTION}/getFabricationDataByWorkOrderAndRaNo/details?workOrder=${encodeURIComponent(selectedWorkOrder)}&raNo=${encodeURIComponent(raNo)}`
      } else if (moduleLower === "erection") {
        endpoint = `${API_PRODUCTION}/erection-production/report/erection-data?workOrders=${encodeURIComponent(selectedWorkOrder)}&raNos=${encodeURIComponent(raNo)}`
      } else if (moduleLower === "alignment") {
        endpoint = `${API_PRODUCTION}/alignment-production/report/data?workOrders=${encodeURIComponent(selectedWorkOrder)}&raNos=${encodeURIComponent(raNo)}`
      } else if (moduleLower === "prefabricatederection") {
        endpoint = `${API_PRODUCTION}/getPostFabricatedModulesByWorkOrderAndRaNumber/details?workOrder=${encodeURIComponent(selectedWorkOrder)}&raNumber=${encodeURIComponent(raNo)}`
      } else if (moduleLower === "painting") {
        endpoint = `${API_PRODUCTION}/painting-production/report/painting-data?workOrders=${encodeURIComponent(selectedWorkOrder)}&raNos=${encodeURIComponent(raNo)}`
      }

      const response = await api.get(endpoint)
      if (!response) {
        throw new Error(`Search failed: ${response.status}`)
      }

      const result = response.data
      let entries = Array.isArray(result) ? result : result.data || []

      let tableRows = []
      if (moduleLower === "fabrication") {
        const grouped = entries.reduce((acc, item) => {
          const key = `${item.drawingNo}_${item.markNo}`
          if (!acc[key]) {
            acc[key] = {
              drawingNo: item.drawingNo,
              markNo: item.markNo,
              markedQty: item.markedQty,
              totalMarkedWgt: 0,
              raNo: item.raNo,
              status: "Assigned to Reports",
              moduleType: moduleLower,
            }
          }
          acc[key].totalMarkedWgt += Number.parseFloat(item.totalMarkedWgt) || 0
          return acc
        }, {})
        tableRows = Object.values(grouped)
      } else if (moduleLower === "erection") {
        tableRows = entries.map((e) => ({
          drawingNo: e.drawingNo,
          raNo: e.raNo,
          markNo: e.markNo,
          markedQty: e.markQty,
          totalMarkedWgt: e.totalMarkWeight,
          status: "Erected",
          moduleType: moduleLower,
        }))
      } else if (moduleLower === "alignment") {
        tableRows = entries.map((e) => ({
          drawingNo: e.drawingNo,
          raNo: e.raNo,
          markNo: e.markNo,
          markedQty: e.markQty,
          totalMarkedWgt: e.totalMarkWeight,
          status: "Aligned",
          moduleType: moduleLower,
        }))
      } else if (moduleLower === "prefabricatederection") {
        tableRows = entries.map((e) => ({
          drawingNo: e.drawingNo,
          raNo: e.raNumber,
          markNo: e.markNo,
          markedQty: e.markQty,
          totalMarkedWgt: e.totalMarkWeight,
          status: "Prefabricated Erected",
          moduleType: moduleLower,
        }))
      } else if (moduleLower === "painting") {
        tableRows = entries.map((e) => ({
          drawingNo: e.drawingNo,
          raNo: e.raNo,
          markNo: e.markNo,
          markedQty: e.markQty,
          totalMarkedWgt: e.totalMarkWeight,
          status: "Painted",
          moduleType: moduleLower,
        }))
      }

      setTableData(tableRows)
      setDataModule(moduleLower)
      setShowSearchResults(true)

      if (tableRows.length === 0) {
        toast.warning("No data found for selected criteria")
      } else {
        toast.success(`Found ${tableRows.length} record(s)`)
      }
    } catch (error) {
      setTableData([])
      setShowSearchResults(false)
      toast.error("Search failed: " + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = () => {
    if (selectedWorkOrder && selectedRaNo) {
      handleSearch()
      toast.info("Data refreshed")
    } else {
      toast.info("Select Work Order & RA NO first")
    }
  }
  const handleClear = () => {
  setSelectedClientName("")
  setSelectedWorkOrder("")
  setSelectedServiceDescription("")
  setSelectedDataModule("")
  setSelectedRaNo("")
  setSelectedUOM("")
  setWorkOrders([])
  setServiceDescriptions([])
  setRaNumbers([])
  setRaNoPlaceholder("Select RA NO")
  setTableData([])
  setShowSearchResults(false)
}

  const handleDelete = (item) => {
    setDeleteItem(item)
    setShowConfirmModal(true)
  }

  const confirmDelete = async () => {
    if (!deleteItem || !selectedWorkOrder || !selectedRaNo) return

    try {
      setLoading(true)

      const raParts = selectedRaNo.split("_")
      const raNo = raParts[0]
      const module = raParts[1] ? raParts[1].toLowerCase() : ""

      let endpoint = ""

      if (module === "fabrication") {
        endpoint = `${API_PRODUCTION}/deleteFabricationEntryByMarkNo/details?markNo=${encodeURIComponent(deleteItem.markNo)}&workOrder=${encodeURIComponent(selectedWorkOrder)}&raNo=${encodeURIComponent(raNo)}`
      } else if (module === "erection") {
        endpoint = `${API_PRODUCTION}/erection-production/erection-production/delete?markNo=${encodeURIComponent(deleteItem.markNo)}&workOrder=${encodeURIComponent(selectedWorkOrder)}&raNo=${encodeURIComponent(raNo)}`
      } else if (module === "alignment") {
        endpoint = `${API_PRODUCTION}/alignment-production/alignment-production/delete?markNo=${encodeURIComponent(deleteItem.markNo)}&workOrder=${encodeURIComponent(selectedWorkOrder)}&raNo=${encodeURIComponent(raNo)}`
      } else if (module === "prefabricatederection") {
        endpoint = `${API_PRODUCTION}/deletePostFabricatedModuleByMarkNo/details?markNo=${encodeURIComponent(deleteItem.markNo)}&workOrder=${encodeURIComponent(selectedWorkOrder)}&raNumber=${encodeURIComponent(raNo)}`
      } else if (module === "painting") {
        endpoint = `${API_PRODUCTION}/painting-production/painting-production/delete?markNo=${encodeURIComponent(deleteItem.markNo)}&workOrder=${encodeURIComponent(selectedWorkOrder)}&raNo=${encodeURIComponent(raNo)}`
      }

      const response = await api.delete(endpoint)

      if (response) {
        toast.success("Deleted successfully")
        handleSearch()
      } else {
        toast.error("Delete failed")
      }
    } catch (error) {
      toast.error("Error: " + error.message)
    } finally {
      setShowConfirmModal(false)
      setDeleteItem(null)
      setLoading(false)
    }
  }

  const closeConfirmModal = () => {
    setShowConfirmModal(false)
    setDeleteItem(null)
  }

  const handleEdit = (item) => {
    setEditFilters({
      workOrder: selectedWorkOrder,
      drawingNo: [item.drawingNo],
      markNo: [item.markNo],
    })

    const raParts = selectedRaNo.split("_")
    const module = raParts[1] ? raParts[1].toLowerCase() : ""

    let tabName = ""
    if (module === "fabrication") tabName = "fabricationSearch"
    else if (module === "erection") tabName = "erectionSearch"
    else if (module === "alignment") tabName = "alignmentSearch"
    else if (module === "prefabricatederection") tabName = "prefabricatederectionSearch"
    else if (module === "painting") tabName = "paintingSearch"

    setActiveTab(tabName)
  }

  const handleBackToProduction = () => {
    setActiveTab("production")
    setEditFilters(null)
    handleSearch()
  }

  const handleNewEntry = () => setShowNewEntry(true)

  if (showNewEntry) return <FabWrapper onBackToProduction={() => setShowNewEntry(false)} />

  if (activeTab === "fabricationSearch") {
    return <FabricationDatabasesearch onClear={handleBackToProduction} selectedFilters={editFilters} />
  }
  if (activeTab === "erectionSearch") {
    return <ErectionDatabaseSearch onClear={handleBackToProduction} selectedFilters={editFilters} />
  }
  if (activeTab === "alignmentSearch") {
    return <AlignmentDatabasesearch onClear={handleBackToProduction} selectedFilters={editFilters} />
  }
  if (activeTab === "prefabricatederectionSearch") {
    return <PreFabricatedErection onClear={handleBackToProduction} selectedFilters={editFilters} />
  }

  const getFabricationTitle = () => {
    if (selectedDataModule !== "fabrication") return "Fabrication Drawing Entry"
    const u = selectedUOM?.toUpperCase() || ""
    if (u.includes("MTR") || u.includes("METER")) return "Meter Fabrication"
    if (u.includes("INM") || u.includes("INCH")) return "Inch Meter Fabrication"
    if (u.includes("SQM") || u.includes("SQ.M") || u.includes("M²")) return "Square Meter Fabrication"
    if (u.includes("CUM") || u.includes("CU.M") || u.includes("M³")) return "Cubic Meter Fabrication"
    if (u.includes("NOS") || u.includes("NO")) return "Number Meter Fabrication"
    if (u.includes("EA") || u.includes("EACH")) return "Each Meter Fabrication"
    return "Fabrication Drawing Entry"
  }

  const moduleDisplayName =
    selectedDataModule === "fabrication" ? getFabricationTitle()
    : selectedDataModule === "erection" ? "Erection Production"
    : selectedDataModule === "alignment" ? "Alignment Production"
    : selectedDataModule === "prefabricatederection" ? "Prefabricated Erection"
    : selectedDataModule === "painting" ? "Painting Production"
    : selectedDataModule
      ? selectedDataModule.charAt(0).toUpperCase() + selectedDataModule.slice(1)
      : ""

  return (
    <div className="pw-root">
      <div className="pw-header">
        <div className="pw-header-left">
          <div className="pw-header-icon">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <div>
            <h2 className="pw-title">Production Management</h2>
            <span className="pw-subtitle">Search for Production Management</span>
          </div>
        </div>
        {loading && <div className="pw-loading-pill"><span className="pw-loading-dot" />Processing...</div>}
      </div>

      {loading && <div className="pw-progress-bar"><div className="pw-progress-fill" /></div>}

      <div className="pw-panel">
        <div className="pw-fields-row">
          <div className="pw-field">
            <label className="pw-label">Client Name</label>
            <SearchableDropdown
              options={clientOptions}
              selectedValue={selectedClientName}
              onSelect={setSelectedClientName}
              placeholder="Select Client"
              disabled={loading}
              getOptionLabel={(o) => o.label}
              getOptionValue={(o) => o.value}
              addButtonOnClick={() => window.open("/client/management", "_blank")}
            />
          </div>

          <div className="pw-field">
            <label className="pw-label">Work Order</label>
            <SearchableDropdown
              options={workOrders}
              selectedValue={selectedWorkOrder}
              onSelect={setSelectedWorkOrder}
              placeholder="Select Work Order"
              disabled={!selectedClientName || loading}
              getOptionLabel={(o) => o.label}
              getOptionValue={(o) => o.value}
            />
          </div>

          <div className="pw-field">
            <label className="pw-label">Service Description</label>
            <SearchableDropdown
              options={serviceDescriptions}
              selectedValue={selectedServiceDescription}
              onSelect={setSelectedServiceDescription}
              placeholder="Select Service"
              disabled={!selectedWorkOrder || loading}
              getOptionLabel={(o) => o.label}
              getOptionValue={(o) => o.value}
              isServiceDesc={true}
              keyProp={`service-${selectedServiceDescription}`}
            />
          </div>

          <div className="pw-field">
            <label className="pw-label">RA No</label>
            <SearchableDropdown
              options={raNumbers}
              selectedValue={selectedRaNo}
              onSelect={setSelectedRaNo}
              placeholder={raNoPlaceholder}
              disabled={!selectedServiceDescription || loading || raNumbers.length === 0}
              getOptionLabel={(o) => o.label}
              getOptionValue={(o) => o.value}
              keyProp={`ra-${selectedServiceDescription}-${raNumbers.length}`}
            />
          </div>
        </div>

        <div className="pw-actions-row">
          <div className="pw-actions-left">
            {selectedClientName && (
              <span className="pw-chip">
                <span className="pw-chip-dot pw-chip-dot-blue" />
                {selectedClientName}
              </span>
            )}
            {selectedWorkOrder && (
              <span className="pw-chip">
                <span className="pw-chip-dot pw-chip-dot-purple" />
                {selectedWorkOrder}
              </span>
            )}
            {selectedDataModule && (
              <span className={`pw-module-badge pw-module-${selectedDataModule}`}>
                {moduleDisplayName}
              </span>
            )}
          </div>

          <div className="pw-actions-right">
            {canSearch && (
              <span className="pw-kbd-hint">
                <kbd>Enter</kbd> to search
              </span>
            )}
            <button className="pw-btn-new" onClick={handleNewEntry} disabled={loading}>
              <FiPlus size={13} />
              New Entry
            </button>
            <button
  className="pw-btn-clear"
  onClick={handleClear}
  disabled={loading || (!selectedClientName && !selectedWorkOrder && !selectedRaNo)}
>
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
    <path d="M2 2L11 11M11 2L2 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
  Clear
</button>
            <button
              className="pw-btn-refresh"
              onClick={handleRefresh}
              disabled={loading || !selectedWorkOrder || !selectedRaNo}
            >
              <FiRefreshCw size={13} className={loading ? "pw-spin" : ""} />
              Refresh
            </button>
            <button
              className="pw-btn-search"
              onClick={handleSearch}
              disabled={!canSearch}
            >
              <FiSearch size={13} />
              Search
            </button>
          </div>
        </div>
      </div>

      <div className="pw-content">
        {!showSearchResults || tableData.length === 0 ? (
          !loading && (
            <div className="pw-empty">
              <div className="pw-empty-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>
              </div>
              <p className="pw-empty-title">No results yet</p>
              <p className="pw-empty-sub">Select filters and press Search to view production data</p>
              <InstructionsSection />
            </div>
          )
        ) : (
          <div className="pw-results">
            <div className="pw-results-header">
              <div className="pw-results-meta">
                <span className="pw-results-title">{moduleDisplayName}</span>
                <span className="pw-results-count">{tableData.length} record{tableData.length !== 1 ? "s" : ""}</span>
              </div>
            </div>

            {selectedDataModule === "fabrication" ? (
              <CombinedTableDataFab
                tableData={tableData}
                handleEdit={handleEdit}
                handleDelete={handleDelete}
                moduleTitle={getFabricationTitle()}
              />
            ) : selectedDataModule === "erection" ? (
              <CombinedTableDataErect tableData={tableData} handleEdit={handleEdit} handleDelete={handleDelete} />
            ) : selectedDataModule === "alignment" ? (
              <AlignmentCombinedTableData tableData={tableData} handleEdit={handleEdit} handleDelete={handleDelete} />
            ) : selectedDataModule === "prefabricatederection" ? (
              <CombinedTableDataPrefabricatedErection
                tableData={tableData}
                handleEdit={handleEdit}
                handleDelete={handleDelete}
              />
            ) : selectedDataModule === "painting" ? (
              <CombinedTableDataPaint tableData={tableData} handleEdit={handleEdit} handleDelete={handleDelete} />
            ) : null}
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={closeConfirmModal}
        onConfirm={confirmDelete}
        message={`Delete mark "${deleteItem?.markNo}"? This cannot be undone.`}
      />
    </div>
  )
}

export default MainProductionWrapper;