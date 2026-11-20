import { useState, useEffect, useCallback, useRef } from "react"
import { FaChevronUp, FaChevronDown, FaSearch, FaArrowLeft } from "react-icons/fa"
import { FiPlus } from "react-icons/fi"
import { toast } from "react-toastify"
import "../Drawingentrydesign/datamodule.css"
import API_NATURAL from "../config/api";

const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`;

const SearchableDropdown = ({
  options,
  selectedValue,
  onSelect,
  placeholder,
  disabled = false,
  getOptionLabel = (option) => option.label || option.value || option,
  getOptionValue = (option) => option.value || option,
  addButtonOnClick,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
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
        setHighlightedIndex(-1)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  useEffect(() => {
    setHighlightedIndex(-1)
  }, [filteredOptions.length, searchTerm])

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  const handleSelect = (option, index) => {
    onSelect(getOptionValue(option))
    setIsOpen(false)
    setSearchTerm("")
    setHighlightedIndex(-1)
  }

  const toggleDropdown = () => {
    if (!disabled) {
      setIsOpen(!isOpen)
      if (!isOpen) {
        setSearchTerm("")
        setHighlightedIndex(-1)
      }
    }
  }

  const selectedLabel = selectedValue
    ? getOptionLabel(options.find((opt) => getOptionValue(opt) === selectedValue) || selectedValue)
    : placeholder

  const handleKeyDown = (e) => {
    if (!isOpen) return
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setHighlightedIndex((prev) => (prev < filteredOptions.length - 1 ? prev + 1 : 0))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : filteredOptions.length - 1))
    } else if (e.key === "Enter" && highlightedIndex >= 0) {
      e.preventDefault()
      handleSelect(filteredOptions[highlightedIndex], highlightedIndex)
    } else if (e.key === "Escape" || e.key === "Tab") {
      setIsOpen(false)
      setSearchTerm("")
      setHighlightedIndex(-1)
    }
  }

  useEffect(() => {
    if (highlightedIndex >= 0 && optionRefs.current[highlightedIndex]) {
      optionRefs.current[highlightedIndex].scrollIntoView({ block: "nearest", behavior: "smooth" })
    }
  }, [highlightedIndex])

  return (
    <div className="dataKiwiModuleyy" ref={dropdownRef}>
      <div
        className="dataStrawberryModuleyy"
        onClick={toggleDropdown}
        style={{
          cursor: disabled ? "not-allowed" : "pointer",
          backgroundColor: disabled ? "#f7fafc" : "white",
          color: disabled ? "#a0aec0" : "inherit",
        }}
      >
        <span className="dataPandaModuleyy">{selectedLabel}</span>
        <span className="dataBlueberryModuleyy">{isOpen ? <FaChevronUp /> : <FaChevronDown />}</span>
      </div>
      {isOpen && !disabled && (
        <div className="dataRaspberryModuleyy">
          <div className="dataFoxModuleyy">
            {addButtonOnClick ? (
              <div className="search_with_icon">
                <input
                  ref={inputRef}
                  type="text"
                  placeholder={`Search ${placeholder.toLowerCase()}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="dataWolfModuleyy"
                  autoFocus
                />
                <button className="dataAddButton" onClick={addButtonOnClick}>
                  <FiPlus size={16} />
                </button>
              </div>
            ) : (
              <input
                ref={inputRef}
                type="text"
                placeholder={`Search ${placeholder.toLowerCase()}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleKeyDown}
                className="dataWolfModuleyy"
                autoFocus
              />
            )}
          </div>
          <div className="dataDeerModuleyy">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option, index) => (
                <div
                  key={index}
                  ref={(el) => (optionRefs.current[index] = el)}
                  className={`dataBlackberryModuleyy ${index === highlightedIndex ? "highlighted" : ""}`}
                  onClick={() => handleSelect(option, index)}
                  onMouseEnter={() => setHighlightedIndex(index)}
                >
                  {getOptionLabel(option)}
                </div>
              ))
            ) : (
              <div className="dataCherryModuleyy">No options found</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

const DrawingEntryWrapper = ({
  filterData,
  onFilterSelect,
  onSearchClick,
  onClearClick,
  onBackToSearchDb,
  showBackButton = false,
  onProceedToEntry,
}) => {
  const [clientOptions, setClientOptions] = useState([])
  const [workOrderOptions, setWorkOrderOptions] = useState([])
  const [serviceDescriptionOptions, setServiceDescriptionOptions] = useState([])
  const [uom, setUom] = useState("")
  const [uomOptions, setUomOptions] = useState([])
  const [inferredDataModule, setInferredDataModule] = useState("")
  const [assignedModule, setAssignedModule] = useState("")
  const [assignedModuleOptions, setAssignedModuleOptions] = useState([])
  const [department, setDepartment] = useState("")
  const [workLocation, setWorkLocation] = useState("")

  const isFetching = useRef(false); // ← MOVED HERE (top level)

  const fetchWithAuth = useCallback(async (url) => {
    const token = localStorage.getItem("authToken") || localStorage.getItem("token") || ""
    const headers = { "Content-Type": "application/json" }
    if (token) {
      const parsed = token.startsWith('"') ? JSON.parse(token) : token
      headers["Authorization"] = `Bearer ${parsed}`
    }
    return fetch(url, { headers })
  }, [])

  useEffect(() => {
    const fetchClients = async () => {
      try {
        let res = await fetchWithAuth(`${API_BASE_URL}/getDistinctPlantLocationsAsClients/details`)
        if (!res.ok) {
          res = await fetchWithAuth(`${API_BASE_URL}/getWorkOrdersByPlantLocation/details?plantLocation=ALL`)
        }
        if (res.ok) {
          const data = await res.json()
          const locations = Array.isArray(data)
            ? [...new Set(data.map(i => i.plantLocation || i).filter(Boolean))].sort()
            : []
          setClientOptions(locations.map(loc => ({ value: loc, label: loc })))
        }
      } catch (err) {
        toast.error("Failed to load clients.")
      }
    }
    fetchClients()
  }, [fetchWithAuth])

  useEffect(() => {
    let isCurrent = true

    const fetchWorkOrders = async () => {
      if (!filterData.clientName) {
        if (isCurrent) {
          setWorkOrderOptions([])
          setServiceDescriptionOptions([])
          setUom("")
          setUomOptions([])
          setInferredDataModule("")
        }
        return
      }

      try {
        const res = await fetchWithAuth(
          `${API_BASE_URL}/getWorkOrdersByPlantLocation/details?plantLocation=${encodeURIComponent(filterData.clientName)}`
        )
        if (!res.ok) throw new Error()

        const data = await res.json()
        const workOrders = Array.isArray(data)
          ? data.map(item => (typeof item === "string" ? item : item.workOrder)).filter(Boolean)
          : []
        const unique = [...new Set(workOrders)].sort()
        const formatted = unique.map(wo => ({ value: wo, label: wo }))

        if (isCurrent) setWorkOrderOptions(formatted)
      } catch (err) {
        if (isCurrent) setWorkOrderOptions([])
      }
    }

    fetchWorkOrders()
    return () => { isCurrent = false }
  }, [filterData.clientName, fetchWithAuth])

  useEffect(() => {
    let isCurrent = true

    const fetchServices = async () => {
      if (!filterData.workOrderNumber) {
        if (isCurrent) {
          setServiceDescriptionOptions([])
          setUom("")
          setUomOptions([])
          setInferredDataModule("")
        }
        return
      }

      try {
        const res = await fetchWithAuth(
          `${API_BASE_URL}/getServiceDescriptionsByWorkOrder/details?workOrder=${encodeURIComponent(filterData.workOrderNumber)}`
        )
        if (!res.ok) throw new Error()

        const data = await res.json()
        const services = Array.isArray(data)
          ? data.map(desc => {
              const lower = desc.toLowerCase()
              let inferred = "fabrication"
              if (lower.includes("erect")) inferred = "erection"
              else if (lower.includes("align")) inferred = "alignment"
              else if (lower.includes("paint")) inferred = "painting"
              else if (lower.includes("prefab")) inferred = "prefabricated"
              return { value: desc, label: desc, inferredModule: inferred }
            })
          : []

        if (isCurrent) setServiceDescriptionOptions(services)
      } catch (err) {
        if (isCurrent) setServiceDescriptionOptions([])
      }
    }

    fetchServices()
    return () => { isCurrent = false }
  }, [filterData.workOrderNumber, fetchWithAuth])

  useEffect(() => {
    if (!filterData.serviceDescription) {
      setUom("")
      setUomOptions([])
      setAssignedModule("")
      setAssignedModuleOptions([])
      setInferredDataModule("")
      onFilterSelect("lineId", null)
      onFilterSelect("assignedModule", assignedModule || "Not Assigned");
      onFilterSelect("inferredDataModule", inferredDataModule || "fabrication");
      onFilterSelect("dataModule", assignedModule || inferredDataModule || "fabrication");
      return
    }

    const fetchUOMAndModule = async () => {
      try {
        const bitsRes = await fetchWithAuth(
          `${API_BASE_URL}/getBitsLinesByWorkOrder/details?workOrder=${encodeURIComponent(filterData.workOrderNumber)}`
        )
        if (bitsRes.ok) {
          const bitsData = await bitsRes.json()
          const line = bitsData.find(item => item.serviceDesc === filterData.serviceDescription)
          if (line) {
            const newUom = line.uom || "MT"
            setUom(newUom)
            setUomOptions([{ value: newUom, label: newUom }])

            const lineModule = (line.dataModule || "").trim()
            setInferredDataModule(lineModule)

            if (lineModule) {
              setAssignedModule(lineModule)
              setAssignedModuleOptions([{ value: lineModule, label: lineModule }])
            } else {
              setAssignedModule("Not Assigned")
              setAssignedModuleOptions([{ value: "Not Assigned", label: "Not Assigned" }])
            }

            onFilterSelect("lineId", line.lineId || null)
            onFilterSelect("assignedModule", lineModule.trim() || "Not Assigned");
            onFilterSelect("inferredDataModule", lineModule || selected?.inferredModule || "fabrication");
            onFilterSelect("dataModule", lineModule || selected?.inferredModule || "fabrication");
            return
          }
        }
      } catch (err) {
        console.warn("UOM fetch failed", err)
      }

      const selected = serviceDescriptionOptions.find(s => s.value === filterData.serviceDescription)
      if (selected) {
        const fallbackUom = "MT"
        setUom(fallbackUom)
        setUomOptions([{ value: fallbackUom, label: fallbackUom }])
        setInferredDataModule(selected.inferredModule || "fabrication")
        setAssignedModule("Not Assigned")
        setAssignedModuleOptions([{ value: "Not Assigned", label: "Not Assigned" }])
        onFilterSelect("lineId", null)
      }
    }

    fetchUOMAndModule()
  }, [filterData.serviceDescription, filterData.workOrderNumber, serviceDescriptionOptions, fetchWithAuth])

  useEffect(() => {
    let isCurrent = true
    let timeoutId

    const fetchHeaderDetails = async () => {
      if (isFetching.current) return;
      isFetching.current = true;

      if (!filterData.workOrderNumber || filterData.workOrderNumber.trim() === "" || filterData.workOrderNumber.includes("PREFAB")) {
        if (isCurrent) {
          setDepartment("")
          setWorkLocation("")
        }
        isFetching.current = false;
        return
      }

      try {
        const encoded = btoa(unescape(encodeURIComponent(filterData.workOrderNumber)))
        const res = await fetchWithAuth(`${API_BASE_URL}/getworkorder/base64/${encoded}`)

        if (!res.ok) throw new Error(`HTTP ${res.status}`)

        const data = await res.json()

        if (isCurrent) {
          setDepartment(data.department || "Not Specified")
          setWorkLocation(data.workLocation || "Not Specified")
        }
      } catch (err) {
        console.warn("Header fetch failed", err)
        if (isCurrent) {
          setDepartment("Not Available")
          setWorkLocation("Not Available")
        }
      } finally {
        isFetching.current = false;
      }
    }

    const debouncedFetch = () => {
      if (timeoutId) clearTimeout(timeoutId)
      timeoutId = setTimeout(fetchHeaderDetails, 300)
    }

    debouncedFetch()

    return () => {
      isCurrent = false
      if (timeoutId) clearTimeout(timeoutId)
    }
  }, [filterData.workOrderNumber, fetchWithAuth])

  const handleSearchClickWithRouting = () => {
    if (!filterData.workOrderNumber || filterData.workOrderNumber.trim() === "" || filterData.workOrderNumber.includes("PREFAB")) {
      toast.error("Please select a valid Work Order Number")
      return
    }

    const u = (uom || "MT").toUpperCase().trim()
    let m = (assignedModule || inferredDataModule || "fabrication").toLowerCase().trim()

    if (m === "" || m.includes("not assigned") || m.includes("notassigned")) {
      m = "fabrication"
    }
    if (m.includes("prefabricated") || m.includes("pre fabricated") || m.includes("prefab")) {
      m = "prefabricated"
    }
    if (m.includes("erection") || m.includes("erect")) m = "erection"
    if (m.includes("alignment") || m.includes("align")) m = "alignment"
    if (m.includes("painting") || m.includes("paint")) m = "painting"

    if (["erection", "alignment", "painting", "prefabricated"].includes(m)) {
      onProceedToEntry("pre_fabricated_entry_for_new", { uom: uom || "" });
      toast.success(`Opening ${m.charAt(0).toUpperCase() + m.slice(1)} Drawing Entry`);
      return;
    }

    if (["MTR", "RM"].includes(u)) {
      onProceedToEntry("meter_entry_for_new")
      toast.success("Opening Meter / Running Meter Drawing Entry")
      return
    }
    if (["INM", "INCH"].includes(u)) {
      onProceedToEntry("inch_meter_entry_for_new")
      toast.success("Opening Inch Meter Drawing Entry")
      return
    }
    if (u === "SQM") {
      onProceedToEntry("square_meter_entry_for_new")
      toast.success("Opening Square Meter Drawing Entry")
      return
    }
    if (u === "CUM") {
      onProceedToEntry("cubic_meter_entry_for_new")
      toast.success("Opening Cubic Meter Drawing Entry")
      return
    }
    if (["NOS", "NO", "EA"].includes(u)) {
      onProceedToEntry("number_each_entry_for_new")
      toast.success(`Opening ${u} Drawing Entry`)
      return
    }

    onProceedToEntry("entry_for_new")
    toast.success("Opening Drawing Entry")
  }

  return (
    <div className="dataAppleModuleyy">
      <div className="dataGrapeModuleyy">
        <div className="dataMangoModuleyy">
          <label className="dataPineappleModuleyy">Client Name</label>
          <SearchableDropdown
            selectedValue={filterData.clientName}
            options={clientOptions}
            onSelect={(v) => onFilterSelect("clientName", v)}
            placeholder="Select Client Name"
            addButtonOnClick={() => window.open("/client/management", "_blank")}
          />
        </div>

        <div className="dataMangoModuleyy">
          <label className="dataPineappleModuleyy">Work Order Number</label>
          <SearchableDropdown
            selectedValue={filterData.workOrderNumber}
            options={workOrderOptions}
            onSelect={(v) => onFilterSelect("workOrderNumber", v)}
            placeholder="Select Work Order Number"
            disabled={!filterData.clientName}
            addButtonOnClick={() => window.open("/workorder/management", "_blank")}
          />
        </div>

        <div className="dataMangoModuleyy">
          <label className="dataPineappleModuleyy">Service Description</label>
          <SearchableDropdown
            selectedValue={filterData.serviceDescription}
            options={serviceDescriptionOptions}
            onSelect={(v) => onFilterSelect("serviceDescription", v)}
            placeholder="Select Service Description"
            disabled={!filterData.workOrderNumber}
          />
        </div>

        <div className="dataMangoModuleyy">
          <label className="dataPineappleModuleyy">UOM</label>
          <SearchableDropdown
            selectedValue={uom}
            options={uomOptions}
            onSelect={(v) => {
              setUom(v)
              onFilterSelect("uom", v)
            }}
            placeholder="Auto-filled"
            disabled={!filterData.serviceDescription}
          />
        </div>

        <div className="dataMangoModuleyy">
          <label className="dataPineappleModuleyy">Data Module</label>
          <SearchableDropdown
            selectedValue={assignedModule}
            options={assignedModuleOptions}
            onSelect={(v) => setAssignedModule(v)}
            placeholder="Auto-filled from Service"
            disabled={true}
          />
        </div>
      </div>

      <div className="dataPeachModuleyy">
        <button className="dataPlumModuleyy dataAvocadoModuleyy" onClick={handleSearchClickWithRouting}>
          <FaSearch className="dataLemonModuleyy" /> Search
        </button>
        <button className="dataPlumModuleyy dataCoconutModuleyy" onClick={onClearClick}>
          Clear
        </button>
        {showBackButton && (
          <button className="dataPlumModuleyy dataBackButton" onClick={onBackToSearchDb}>
            <FaArrowLeft /> Back to Drawing Entry
          </button>
        )}
      </div>
    </div>
  )
}

export default DrawingEntryWrapper;