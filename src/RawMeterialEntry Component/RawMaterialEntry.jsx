import { useState, useEffect, useRef, useMemo } from "react"
import { createPortal } from "react-dom"
import { MdDelete, MdEdit } from "react-icons/md"
import { FaCheck, FaChevronDown } from "react-icons/fa"
import { toast, ToastContainer } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import "../RawMeterialEntry Component/RawMaterialEntry.css"
import RestrictedRoles from "../restrictedrolescomponent/restrictedrolescode"
import { FaSearch } from "react-icons/fa";
import api from "../config/apiinstance"
import API_NATURAL from "../config/api"

const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`

const RawMaterialEntry = ({
  selectedClient,
  selectedWorkOrder,
  selectedPlantLocation,
  selectedReceiptOption,
  detailFields,
  setDetailFields,
  triggerSearch,
  setTriggerSearch,
  triggerAdd,
  setTriggerAdd,
  triggerSave,
  setTriggerSave,
  setSearching,
  setSaving,
}) => {
  const [serviceCodeOptions, setServiceCodeOptions] = useState([])
  const [isSearchMode, setIsSearchMode] = useState(false)
  const [searchResultsDetailFields, setSearchResultsDetailFields] = useState({
    transferredTo: "",
    vehicleNumber: "",
    documentNo: "",
    documentDate: "",
    receivedDate: "",
  })
  const [serviceRows, setServiceRows] = useState([])
  const [savedServiceRows, setSavedServiceRows] = useState([])
  const [editingRowId, setEditingRowId] = useState(null)
  const [showEntryRows, setShowEntryRows] = useState(false)
  const [deletePopup, setDeletePopup] = useState({
    show: false,
    rowId: null,
    isNewRow: false,
  })
  const [openUomDropdown, setOpenUomDropdown] = useState(null)
  const documentNoRefs = useRef({})
  const detailInputRefs = useRef({})
  const inputRefs = useRef({})
  const uomSelectRefs = useRef({})

  const detailFieldOrder = ["vehicleNumber", "documentNo", "documentDate", "receivedDate"]
  const fieldOrder = ["materialCode","sectionCode", "uom", "qty", "remarks"]

  const uomOptions = [
    { value: "MT", label: "MT (METRIC TONS)" },
    { value: "KG", label: "KG (KILOGRAM)" },
    { value: "MTR", label: "MTR (METER)" },
    { value: "RM", label: "RM (RUNNING METER)" },
    { value: "INM", label: "INM (INCH METER)" },
    { value: "SQM", label: "SQM (SQUARE METER)" },
    { value: "CUM", label: "CUM (CUBIC METER)" },
    { value: "NOS", label: "NOS (NUMBERS)" },
    { value: "EA", label: "EA (EACH)" },
    { value: "DAY", label: "DAY (DAYS)" },
    { value: "MNT", label: "MNT (MONTHS)" },
  ]

   

  useEffect(() => {
    if (openUomDropdown && uomSelectRefs.current[openUomDropdown]) {
      const select = uomSelectRefs.current[openUomDropdown]
      select.focus()
      select.click()
    }
  }, [openUomDropdown])

  const fetchServiceCodes = async () => {
    try {
      const response = await api.get(`${API_BASE_URL}/service_code_entry/all`)
      if (response) {
        const data = response.data
        if (Array.isArray(data) && data.length > 0) {
          const serviceCodeOptions = data.map((serviceCode) => ({
            value: serviceCode.code,
            label: `${serviceCode.code} - ${serviceCode.name}`,
            name: serviceCode.name,
            code: serviceCode.code,
          }))
          setServiceCodeOptions(serviceCodeOptions)
        } else {
          setServiceCodeOptions([])
        }
      } else {
        setServiceCodeOptions([])
        toast.error("Failed to search service codes from server")
      }
    } catch (error) {
      console.error("Error fetching service codes:", error)
      setServiceCodeOptions([])
      toast.error(`Error connecting to server: ${error.message}`)
    }
  }

  useEffect(() => {
    fetchServiceCodes()
  }, [])

  useEffect(() => {
    if (triggerSearch) {
      handleSearchEntries()
      setTriggerSearch(false)
    }
  }, [triggerSearch])

  useEffect(() => {
    if (triggerAdd) {
      handleAddEntryRows()
      setTriggerAdd(false)
    }
  }, [triggerAdd])

  useEffect(() => {
    if (triggerSave) {
      handleSaveRawMaterialEntry()
      setTriggerSave(false)
    }
  }, [triggerSave])

  const handleSearchEntries = async () => {
    try {
      setSearching(true)
      setIsSearchMode(true)
      let searchResults = []
      const allResponse = await api.get(`${API_BASE_URL}/rawmaterialentry`)
      if (allResponse) {
        const allData = allResponse.data
        searchResults = allData || []
      }

      let filteredResults = searchResults
      if (selectedWorkOrder) {
        filteredResults = filteredResults.filter((entry) => entry.workOrder === selectedWorkOrder)
      }
      if (selectedPlantLocation && selectedWorkOrder) {
        const drawingEntryResponse = await api.get(
          `${API_BASE_URL}/getDistinctDrawingNumbersByAttributes/details?workOrder=${encodeURIComponent(selectedWorkOrder)}&buildingName=${encodeURIComponent(selectedPlantLocation)}`,
        )
        if (drawingEntryResponse) {
          const drawingEntryData = drawingEntryResponse.data
          if (!Array.isArray(drawingEntryData) || drawingEntryData.length === 0) {
            filteredResults = []
          }
        }
      }

      if (selectedReceiptOption) {
        filteredResults = filteredResults.filter((entry) => entry.receiptType === selectedReceiptOption)
      }

      setSavedServiceRows(filteredResults)
      if (filteredResults.length > 0) {
        const firstEntry = filteredResults[0]
        setSearchResultsDetailFields({
          transferredTo: firstEntry.receiverName || "",
          vehicleNumber: firstEntry.vehicleNumber || "",
          documentNo: firstEntry.documentNo || "",
          documentDate: firstEntry.documentDate || "",
          receivedDate: firstEntry.receivedDate || "",
        })
        toast.success(`Found ${filteredResults.length} entries for the selected criteria`)
      } else {
        setSearchResultsDetailFields({
          transferredTo: "",
          vehicleNumber: "",
          documentNo: "",
          documentDate: "",
          receivedDate: "",
        })
        toast.info("No entries found for the selected Client, Work Order and Building Name combination")
      }
    } catch (error) {
      console.error("Error searching entries:", error)
      toast.error("Error searching entries")
    } finally {
      setSearching(false)
    }
  }

  const generateUniqueId = () => {
    return `row_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  const createNewServiceRow = () => ({
    id: generateUniqueId(),
     materialCode: "",
    sectionCode: "",
    section: "",
    qty: "",
    uom: "KG",
    remarks: "",
  })

  const handleAddEntryRows = () => {
    setIsSearchMode(false)
    setSavedServiceRows([])
    setShowEntryRows(true)
    setServiceRows((prev) => [...prev, createNewServiceRow()])
  }

  const handleDetailFieldChange = (field, value) => {
  // Length validation for Transferred To
  if (field === "transferredTo") {
    if (value.length > 100) {
      toast.error("Transferred To cannot exceed 100 characters");
      return;
    }
  }

  // Length validation for Document No (now allows any characters including symbols)
  if (field === "documentNo") {
    if (value.length > 50) {
      toast.error("Document Number cannot exceed 50 characters");
      return;
    }
  }

  // Prevent future dates for both Document Date and Received Date
  if (field === "documentDate" || field === "receivedDate") {
    const today = new Date().toISOString().split("T")[0];
    if (value > today) {
      toast.error(
        field === "documentDate"
          ? "Document Date cannot be a future date"
          : "Received Date cannot be a future date"
      );
      return;
    }
  }

  setDetailFields((prev) => ({ ...prev, [field]: value }));
};

  const handleServiceInputChange = (rowId, field, value) => {
   if (field === "materialCode") {
  if (value.length > 50) {
    toast.error("Material Code cannot exceed 50 characters")
    return
  }
}else if (field === "qty") {
      if (value < 0) {
        toast.error("Qty cannot be negative")
        return
      }
    } else if (field === "remarks") {
      if (value && !/^[a-zA-Z0-9\s\-/]*$/.test(value)) {
        toast.error("Remarks can only contain letters, numbers, spaces, hyphens, or slashes")
        return
      }
      if (value.length > 100) {
        toast.error("Remarks cannot exceed 100 characters")
        return
      }
    } else if (field === "uom") {
      setTimeout(() => {
        const materialCodeInput = inputRefs.current[`${rowId}_materialCode`]
        if (materialCodeInput) {
          materialCodeInput.focus()
          materialCodeInput.select()
        }
      }, 100)
    }
    setServiceRows((prev) =>
      prev.map((row) => {
        if (row.id === rowId) {
          const updatedRow = { ...row, [field]: value }
          if (field === "sectionCode") {
            const selectedServiceCode = serviceCodeOptions.find((option) => option.value === value)
            if (selectedServiceCode) {
              updatedRow.section = selectedServiceCode.name
              setOpenUomDropdown(rowId)
            }
          }
          return updatedRow
        }
        return row
      }),
    )
  }

  const handleSavedRowInputChange = (rowId, field, value) => {
if (field === "materialCode") {
  if (value.length > 50) {
    toast.error("Material Code cannot exceed 50 characters")
    return
  }
}else if (field === "qty") {
      if (value < 0) {
        toast.error("Qty cannot be negative")
        return
      }
    } else if (field === "remarks") {
      if (value && !/^[a-zA-Z0-9\s\-/]*$/.test(value)) {
        toast.error("Remarks can only contain letters, numbers, spaces, hyphens, or slashes")
        return
      }
      if (value.length > 100) {
        toast.error("Remarks cannot exceed 100 characters")
        return
      }
    }
    setSavedServiceRows((prev) =>
      prev.map((row) => {
        if (row.id === rowId) {
          const updatedRow = { ...row, [field]: value }
          if (field === "sectionCode") {
            const selectedServiceCode = serviceCodeOptions.find((option) => option.value === value)
            if (selectedServiceCode) {
              updatedRow.section = selectedServiceCode.name
            }
          }
          return updatedRow
        }
        return row
      }),
    )
  }

  const handleDocumentNoKeyPress = (e, rowId) => {
    if (e.key === "Enter") {
      e.preventDefault()
      const newRow = createNewServiceRow()
      setServiceRows((prev) => [...prev, newRow])
      setTimeout(() => {
        if (documentNoRefs.current[newRow.id]) {
          documentNoRefs.current[newRow.id].focus()
        }
      }, 100)
    }
  }

  const handleDetailKeyDown = (e, fieldName) => {
    const currentIndex = detailFieldOrder.indexOf(fieldName)
    switch (e.key) {
      case "Enter":
      case "Tab":
      case "ArrowRight":
        e.preventDefault()
        const nextField = currentIndex < detailFieldOrder.length - 1 ? detailFieldOrder[currentIndex + 1] : null
        if (nextField && detailInputRefs.current[nextField]) {
          detailInputRefs.current[nextField].focus()
          detailInputRefs.current[nextField].select()
        } else if (serviceRows.length > 0) {
          const firstRowId = serviceRows[0].id
          const sectionCodeElement = document.querySelector(`[data-row-id="${firstRowId}"][data-field="sectionCode"]`)
          if (sectionCodeElement) {
            sectionCodeElement.focus()
          }
        }
        break
      case "ArrowLeft":
        e.preventDefault()
        const prevField = currentIndex > 0 ? detailFieldOrder[currentIndex - 1] : null
        if (prevField && detailInputRefs.current[prevField]) {
          detailInputRefs.current[prevField].focus()
          detailInputRefs.current[prevField].select()
        }
        break
      case "ArrowDown":
        e.preventDefault()
        const downField = currentIndex < detailFieldOrder.length - 1 ? detailFieldOrder[currentIndex + 1] : null
        if (downField && detailInputRefs.current[downField]) {
          detailInputRefs.current[downField].focus()
          detailInputRefs.current[downField].select()
        } else if (serviceRows.length > 0) {
          const firstRowId = serviceRows[0].id
          const sectionCodeElement = document.querySelector(`[data-row-id="${firstRowId}"][data-field="sectionCode"]`)
          if (sectionCodeElement) {
            sectionCodeElement.focus()
          }
        }
        break
      case "ArrowUp":
        e.preventDefault()
        const upField = currentIndex > 0 ? detailFieldOrder[currentIndex - 1] : null
        if (upField && detailInputRefs.current[upField]) {
          detailInputRefs.current[upField].focus()
          detailInputRefs.current[upField].select()
        }
        break
      default:
        break
    }
  }

  const handleKeyDown = (e, rowId, field, rowIndex) => {
    const currentRowIndex = serviceRows.findIndex((row) => row.id === rowId)
    const currentFieldIndex = fieldOrder.indexOf(field)

    switch (e.key) {
      case "Enter":
      case "Tab":
      case "ArrowRight":
        e.preventDefault()
        if (field === "remarks" || (e.key === "Tab" && !e.shiftKey)) {
          const newRow = createNewServiceRow()
          setServiceRows((prev) => [...prev, newRow])
          setTimeout(() => {
            const newRowElement = document.querySelector(`[data-row-id="${newRow.id}"][data-field="sectionCode"]`)
            if (newRowElement) {
              newRowElement.focus()
            }
          }, 100)
        } else {
          const nextField = fieldOrder[currentFieldIndex + 1]
          if (nextField) {
            const nextElement =
              inputRefs.current[`${rowId}_${nextField}`] ||
              document.querySelector(`[data-row-id="${rowId}"][data-field="${nextField}"]`)
            if (nextElement) {
              nextElement.focus()
              if (nextField === "uom") {
                setOpenUomDropdown(rowId)
              }
            }
          }
        }
        break
      case "ArrowLeft":
        e.preventDefault()
        const prevField = fieldOrder[currentFieldIndex - 1]
        if (prevField) {
          const prevElement =
            inputRefs.current[`${rowId}_${prevField}`] ||
            document.querySelector(`[data-row-id="${rowId}"][data-field="${prevField}"]`)
          if (prevElement) {
            prevElement.focus()
          }
        } else if (currentRowIndex === 0 && detailInputRefs.current["receivedDate"]) {
          detailInputRefs.current["receivedDate"].focus()
          detailInputRefs.current["receivedDate"].select()
        }
        break
      case "ArrowDown":
        e.preventDefault()
        if (currentRowIndex < serviceRows.length - 1) {
          const nextRow = serviceRows[currentRowIndex + 1]
          const nextElement =
            inputRefs.current[`${nextRow.id}_${field}`] ||
            document.querySelector(`[data-row-id="${nextRow.id}"][data-field="${field}"]`)
          if (nextElement) {
            nextElement.focus()
          }
        } else {
          const newRow = createNewServiceRow()
          setServiceRows((prev) => [...prev, newRow])
          setTimeout(() => {
            const newRowElement =
              inputRefs.current[`${newRow.id}_${field}`] ||
              document.querySelector(`[data-row-id="${newRow.id}"][data-field="${field}"]`)
            if (newRowElement) {
              newRowElement.focus()
            }
          }, 100)
        }
        break
      case "ArrowUp":
        e.preventDefault()
        if (currentRowIndex > 0) {
          const prevRow = serviceRows[currentRowIndex - 1]
          const prevElement =
            inputRefs.current[`${prevRow.id}_${field}`] ||
            document.querySelector(`[data-row-id="${prevRow.id}"][data-field="${field}"]`)
          if (prevElement) {
            prevElement.focus()
          }
        } else if (detailInputRefs.current["receivedDate"]) {
          detailInputRefs.current["receivedDate"].focus()
          detailInputRefs.current["receivedDate"].select()
        }
        break
      default:
        break
    }
  }

  const showDeleteConfirmation = (rowId, isNewRow = false) => {
    setDeletePopup({
      show: true,
      rowId,
      isNewRow,
    })
  }

  const handleDeleteConfirm = () => {
    const { rowId, isNewRow } = deletePopup
    if (rowId === null) return

    if (isNewRow) {
      setServiceRows((prev) => prev.filter((row) => row.id !== rowId))
      toast.success("Row removed successfully!")
    } else {
      handleDeleteSavedService(rowId)
    }
    setDeletePopup({ show: false, rowId: null, isNewRow: false })
  }

  const handleDeleteCancel = () => {
    setDeletePopup({ show: false, rowId: null, isNewRow: false })
  }

  const handleDeleteSavedService = async (id) => {
  try {
    await api.delete(`${API_BASE_URL}/rawmaterialentry/${id}`);

    setSavedServiceRows((prev) => prev.filter((row) => row.id !== id));
    toast.success("Service entry deleted successfully!");
  } catch (error) {
    console.error("Error deleting service entry:", error);
    const errorMsg = error.response?.data?.message || error.message || "Unknown error";
    toast.error(`Failed to delete: ${errorMsg}`);
  }
};

  const handleEdit = (rowId) => {
    setEditingRowId(rowId)
  }

 const handleSaveEdit = async (rowId) => {
  try {
    const rowToUpdate = savedServiceRows.find((row) => row.id === rowId);
    if (!rowToUpdate) return;

    const payload = {
      ...rowToUpdate,
      qty: Number.parseFloat(rowToUpdate.qty),
    };

    const response = await api.put(`${API_BASE_URL}/rawmaterialentry/${rowId}`, payload);

    const updatedData = response.data;

    setEditingRowId(null);

    toast.success("Service entry updated successfully!");

    await handleSearchEntries();
  } catch (error) {
    console.error("Error updating service entry:", error);
    const errorMsg = error.response?.data?.message || error.message || "Unknown error";
    toast.error(`Failed to update: ${errorMsg}`);
  }
};

  const handleCancelEdit = () => {
    setEditingRowId(null)
    handleSearchEntries()
  }

 const handleSaveRawMaterialEntry = async () => {
  if (serviceRows.length === 0) {
    toast.error("Please add at least one service entry");
    return;
  }
  if (!detailFields.transferredTo || !detailFields.vehicleNumber || !detailFields.documentNo) {
    toast.error("Please fill in all required detail fields (Transferred To, Vehicle Number, Document No)");
    return;
  }
  if (!selectedWorkOrder) {
    toast.error("Please select a Work Order");
    return;
  }
  if (!selectedReceiptOption) {
    toast.error("Please select a Receipt/Transfer option from the tabs above.");
    return;
  }

  try {
    setSaving(true);

    const serviceEntriesPayload = serviceRows
      .filter((row) => row.section && row.sectionCode && row.qty)
      .map((row) => ({
        materialCode: row.materialCode || "",
        sectionCode: row.sectionCode,
        section: row.section,
        qty: Number.parseFloat(row.qty).toString(),
        uom: row.uom || "KG",
        width: "",
        length: "",
        totalWeight: "",
        totalReceived: "",
        totalTransferredToOther: detailFields.transferredTo ? detailFields.transferredTo.trim() : "No data exists",
        receiverName: detailFields.transferredTo ? detailFields.transferredTo.trim() : "No data exists",
        documentNo: detailFields.documentNo ? detailFields.documentNo.trim() : "",
        documentDate: detailFields.documentDate || "",
        receivedDate: detailFields.receivedDate || "",
        remarks: row.remarks || "",
        receiptType: selectedReceiptOption,
        vehicleNumber: detailFields.vehicleNumber ? detailFields.vehicleNumber.trim() : "Not provided",
      }));

    const rawMaterialData = {
      workOrders: [{ workOrder: selectedWorkOrder }],
      serviceEntries: serviceEntriesPayload,
      createdBy: "system",
      createdDate: new Date().toISOString(),
    };

    console.log("Sending data to backend:", JSON.stringify(rawMaterialData, null, 2));

    const response = await api.post(`${API_BASE_URL}/rawmaterialentry`, rawMaterialData);

    const savedData = response.data;
    console.log("Saved data:", savedData);

    toast.success(
      <div className="entry_success_toast">
        <FaCheck className="entry_success_icon" />
        <span className="entry_success_text">Raw Material Entry saved successfully</span>
      </div>
    );

    setServiceRows([]);
    setShowEntryRows(false);

    if (selectedClient && selectedWorkOrder && selectedPlantLocation) {
      setTimeout(() => {
        handleSearchEntries();
      }, 500);
    }
  } catch (error) {
    console.error("Error saving raw material entry:", error);
    const errorMsg = error.response?.data?.message || error.message || "Unknown error";
    toast.error(`Failed to save: ${errorMsg}`);
  } finally {
    setSaving(false);
  }
};

  const SectionCodeDropdown = ({ rowId, selectedValue, onValueChange }) => {
  const [showDropdown, setShowDropdown] = useState(false)
  const [searchValue, setSearchValue] = useState("")
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 })
  const triggerRef = useRef(null)
  const dropdownRef = useRef(null)
  const searchInputRef = useRef(null)

  const filteredServiceCodeOptions = useMemo(() => {
    if (!searchValue.trim()) return serviceCodeOptions

    const searchTerm = searchValue.toLowerCase().trim()
    const exact = []
    const startsWith = []
    const contains = []

    serviceCodeOptions.forEach((option) => {
      const codeLower = option.code.toLowerCase()
      const nameLower = option.name.toLowerCase()
      const full = `${option.code} ${option.name}`.toLowerCase()

      if (full === searchTerm) {
        exact.push(option)
      } else if (full.startsWith(searchTerm)) {
        startsWith.push(option)
      } else if (full.includes(searchTerm)) {
        contains.push(option)
      }
    })

    return [...exact, ...startsWith, ...contains]
  }, [serviceCodeOptions, searchValue])

  const highlightText = (text, highlight) => {
    if (!highlight.trim()) return text
    const parts = text.split(new RegExp(`(${highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'))
    return parts.map((part, i) => 
      part.toLowerCase() === highlight.toLowerCase() 
        ? <span key={i} className="entry_highlight">{part}</span> 
        : part
    )
  }

  const updateDropdownPosition = () => {
    if (!triggerRef.current) return
    const rect = triggerRef.current.getBoundingClientRect()
    setDropdownPosition({
      top: rect.bottom + window.pageYOffset + 5,
      left: rect.left + window.pageXOffset,
      width: rect.width,
    })
  }

  useEffect(() => {
    if (showDropdown) {
      updateDropdownPosition()
      searchInputRef.current?.focus()
      const onScroll = () => updateDropdownPosition()
      const onResize = () => updateDropdownPosition()
      window.addEventListener("scroll", onScroll)
      window.addEventListener("resize", onResize)
      return () => {
        window.removeEventListener("scroll", onScroll)
        window.removeEventListener("resize", onResize)
      }
    }
  }, [showDropdown])

  useEffect(() => {
    if (!showDropdown) {
      setSearchValue("")
    }
  }, [showDropdown])

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (
        triggerRef.current && !triggerRef.current.contains(e.target) &&
        dropdownRef.current && !dropdownRef.current.contains(e.target)
      ) {
        setShowDropdown(false)
      }
    }
    if (showDropdown) {
      document.addEventListener("mousedown", handleOutsideClick)
      return () => document.removeEventListener("mousedown", handleOutsideClick)
    }
  }, [showDropdown])

  const selectedOption = serviceCodeOptions.find(o => o.value === selectedValue)

  const dropdownContent = showDropdown && (
    <div
      ref={dropdownRef}
      className="entry_section_code_dropdown_portal"
      style={{
        position: "absolute",
        top: `${dropdownPosition.top}px`,
        left: `${dropdownPosition.left}px`,
        width: `${Math.max(dropdownPosition.width, 320)}px`,
        maxHeight: "400px",
        overflowY: "auto",
        background: "white",
        border: "1px solid #ccc",
        borderRadius: "6px",
        boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
        zIndex: 2147483647, // Maximum z-index to ensure it's on top
      }}
    >
      <div style={{ padding: "10px", borderBottom: "1px solid #eee", display: "flex", alignItems: "center", background: "#f9f9f9" }}>
        <input
          ref={searchInputRef}
          type="text"
          placeholder="Search section code or name..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          style={{
            flex: 1,
            padding: "8px 12px",
            border: "1px solid #ddd",
            borderRadius: "4px 0 0 4px",
            fontSize: "14px",
          }}
          onClick={(e) => e.stopPropagation()}
        />
        <button
          onClick={() => searchInputRef.current?.focus()}
          style={{
            padding: "8px 14px",
            background: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "0 4px 4px 0",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
          }}
        >
          <FaSearch size={16} />
        </button>
      </div>

      <div className="entry_section_code_options">
        {filteredServiceCodeOptions.length > 0 ? (
          filteredServiceCodeOptions.map((option) => (
            <div
              key={option.value}
              className="entry_section_code_option"
              style={{
                padding: "12px 14px",
                cursor: "pointer",
                borderBottom: "1px solid #eee",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#f0f8ff")}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
              onClick={() => {
                onValueChange(rowId, "sectionCode", option.value)
                setShowDropdown(false)
              }}
            >
              <div style={{ fontWeight: "600", fontSize: "14px" }}>
                {highlightText(option.code, searchValue)}
              </div>
              <div style={{ fontSize: "13px", color: "#555" }}>
                {highlightText(option.name, searchValue)}
              </div>
            </div>
          ))
        ) : (
          <div style={{ padding: "20px", textAlign: "center", color: "#999" }}>
            No section codes found
          </div>
        )}
      </div>
    </div>
  )

  return (
    <>
      <div className="entry_section_code_dropdown_container" style={{ position: "relative" }}>
        <div
          ref={triggerRef}
          className="entry_section_code_trigger"
          onClick={() => setShowDropdown(!showDropdown)}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "8px 12px",
            border: "1px solid #ccc",
            borderRadius: "4px",
            background: "white",
            cursor: "pointer",
            minHeight: "38px",
          }}
          data-row-id={rowId}
          data-field="sectionCode"
        >
          <span>
            {selectedOption ? `${selectedOption.code} - ${selectedOption.name}` : "Select Section Code"}
          </span>
          <FaChevronDown style={{ transition: "transform 0.2s", transform: showDropdown ? "rotate(180deg)" : "rotate(0)" }} />
        </div>
      </div>

      {typeof window !== "undefined" && createPortal(dropdownContent, document.body)}
    </>
  )
}
  const renderDetailFields = () => (
    <div className="entry_detail_fields"></div>
  )

  return (
    <div className="entry_container">
      {renderDetailFields()}
      {isSearchMode && savedServiceRows.length > 0 && (
        <div className="entry_search_results_filters">
          <div className="entry_search_filters_container">
            <h4>Search Results Details:</h4>
            <div className="entry_search_filters_grid">
              {searchResultsDetailFields.transferredTo && (
                <div className="entry_search_filter_item">
                  <span className="entry_search_filter_label">Transferred To:</span>
                  <span className="entry_search_filter_value">{searchResultsDetailFields.transferredTo}</span>
                </div>
              )}
              {searchResultsDetailFields.vehicleNumber && (
                <div className="entry_search_filter_item">
                  <span className="entry_search_filter_label">Vehicle Number:</span>
                  <span className="entry_search_filter_value">{searchResultsDetailFields.vehicleNumber}</span>
                </div>
              )}
              {searchResultsDetailFields.documentNo && (
                <div className="entry_search_filter_item">
                  <span className="entry_search_filter_label">Document No:</span>
                  <span className="entry_search_filter_value">{searchResultsDetailFields.documentNo}</span>
                </div>
              )}
              {searchResultsDetailFields.documentDate && (
                <div className="entry_search_filter_item">
                  <span className="entry_search_filter_label">Document Date:</span>
                  <span className="entry_search_filter_value">{searchResultsDetailFields.documentDate}</span>
                </div>
              )}
              {searchResultsDetailFields.receivedDate && (
                <div className="entry_search_filter_item">
                  <span className="entry_search_filter_label">Received Date:</span>
                  <span className="entry_search_filter_value">{searchResultsDetailFields.receivedDate}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {(showEntryRows || savedServiceRows.length > 0) && (
        <div className="entry_table_section">
          <div className="entry_table_wrapper">
            <table className="entry_table">
              <thead>
                <tr>
                 <th>Material Code</th>
                  <th>Section Code</th>
                  <th>Section Name</th>
                  <th>UOM</th>
                  
                  <th>Qty</th>
                  <th>Remarks</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {serviceRows.map((row, index) => (
                  <tr key={row.id} className="entry_new_row">
                   <td>
                      <input
                        ref={(el) => (inputRefs.current[`${row.id}_materialCode`] = el)}
                        type="text"
                        value={row.materialCode}
                        onChange={(e) => handleServiceInputChange(row.id, "materialCode", e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "-" || e.key === "e") e.preventDefault()
                          handleKeyDown(e, row.id, "materialCode", index)
                        }}
                        className="entry_input"
                        placeholder="Material Code"
                        data-row-id={row.id}
                        data-field="materialCode"
                      />
                    </td>
                    <td>
                      <SectionCodeDropdown
                        rowId={row.id}
                        selectedValue={row.sectionCode}
                        onValueChange={handleServiceInputChange}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        value={row.section}
                        onChange={(e) => handleServiceInputChange(row.id, "section", e.target.value)}
                        className="entry_input entry_readonly"
                        placeholder="Auto-populated"
                        readOnly
                      />
                    </td>
                    <td>
                      <select
                        ref={(el) => (uomSelectRefs.current[row.id] = el)}
                        value={row.uom}
                        onChange={(e) => handleServiceInputChange(row.id, "uom", e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, row.id, "uom", index)}
                        className="entry_select"
                        data-row-id={row.id}
                        data-field="uom"
                      >
                        {uomOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    
                    <td>
                      <input
                        ref={(el) => (inputRefs.current[`${row.id}_qty`] = el)}
                        type="number"
                        step="0.01"
                        value={row.qty}
                        onChange={(e) => handleServiceInputChange(row.id, "qty", e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "-" || e.key === "e") e.preventDefault()
                          handleKeyDown(e, row.id, "qty", index)
                        }}
                        className="entry_input"
                        placeholder="Qty"
                        data-row-id={row.id}
                        data-field="qty"
                      />
                    </td>
                    <td>
                      <input
                        ref={(el) => (inputRefs.current[`${row.id}_remarks`] = el)}
                        type="text"
                        value={row.remarks}
                        onChange={(e) => handleServiceInputChange(row.id, "remarks", e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, row.id, "remarks", index)}
                        className="entry_input"
                        placeholder="Enter remarks"
                        data-row-id={row.id}
                        data-field="remarks"
                      />
                    </td>
                    <td>
                      <button
                        onClick={() => showDeleteConfirmation(row.id, true)}
                        className="entry_delete_button"
                        title="Delete"
                      >
                        <MdDelete />
                      </button>
                    </td>
                  </tr>
                ))}
                {savedServiceRows.map((row) => (
                  <tr key={`saved_${row.id}`} className="entry_saved_row">
                   <td>
                      {editingRowId === row.id ? (
                        <input
                          type="number"
                          value={row.materialCode || ""}
                          onChange={(e) => handleSavedRowInputChange(row.id, "materialCode", e.target.value)}
                          className="entry_input"
                        />
                      ) : (
                        row.materialCode || "-"
                      )}
                    </td>
                    <td>
                      {editingRowId === row.id ? (
                        <SectionCodeDropdown
                          rowId={row.id}
                          selectedValue={row.sectionCode || ""}
                          onValueChange={handleSavedRowInputChange}
                        />
                      ) : (
                        row.sectionCode || "-"
                      )}
                    </td>
                    <td>
                      {editingRowId === row.id ? (
                        <input
                          type="text"
                          value={row.section || ""}
                          onChange={(e) => handleSavedRowInputChange(row.id, "section", e.target.value)}
                          className="entry_input entry_readonly"
                          readOnly
                        />
                      ) : (
                        row.section || "-"
                      )}
                    </td>
                    <td>
                      {editingRowId === row.id ? (
                        <select
                          value={row.uom || "KG"}
                          onChange={(e) => handleSavedRowInputChange(row.id, "uom", e.target.value)}
                          className="entry_select"
                        >
                          {uomOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        row.uom || "-"
                      )}
                    </td>
                    
                    <td>
                      {editingRowId === row.id ? (
                        <input
                          type="number"
                          step="0.01"
                          value={row.qty || ""}
                          onChange={(e) => handleSavedRowInputChange(row.id, "qty", e.target.value)}
                          className="entry_input"
                        />
                      ) : (
                        row.qty || "-"
                      )}
                    </td>
                    <td>
                      {editingRowId === row.id ? (
                        <input
                          type="text"
                          value={row.remarks || ""}
                          onChange={(e) => handleSavedRowInputChange(row.id, "remarks", e.target.value)}
                          className="entry_input"
                        />
                      ) : (
                        row.remarks || "-"
                      )}
                    </td>
                    <td>
                      <div className="entry_action_buttons">
                        {editingRowId === row.id ? (
                          <>
                            <button onClick={() => handleSaveEdit(row.id)} className="entry_save_button" title="Save">
                              <FaCheck />
                            </button>
                            <button onClick={handleCancelEdit} className="entry_cancel_button" title="Cancel">
                              ✕
                            </button>
                          </>
                        ) : (
                          <>
                          <RestrictedRoles> 
                            <button onClick={() => handleEdit(row.id)} className="entry_edit_button" title="Edit">
                              <MdEdit />
                            </button>
                            </RestrictedRoles>
                            <RestrictedRoles>
                            <button
                              onClick={() => showDeleteConfirmation(row.id, false)}
                              className="entry_delete_button"
                              title="Delete"
                            >
                              <MdDelete />
                            </button>
                            </RestrictedRoles>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {savedServiceRows.length === 0 && serviceRows.length === 0 && (
                  <tr className="entry_empty_row">
                    <td colSpan={7}>
                      <div className="entry_empty_state">
                        <div className="entry_empty_message">
                          No service entries found. Select Client, Work Order and Building Name, then click Search to
                          view entries or Add to create new ones.
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {deletePopup.show && (
        <div className="entry_delete_popup_overlay">
          <div className="entry_delete_popup">
            <div className="entry_delete_popup_header">
              <h3>Confirm Delete</h3>
            </div>
            <div className="entry_delete_popup_content">
              <div className="entry_delete_popup_icon">
                <MdDelete />
              </div>
              <div className="entry_delete_popup_text">
                <p>Are you sure you want to delete this entry?</p>
                <p className="entry_delete_popup_warning">Once deleted, this action cannot be undone.</p>
              </div>
            </div>
            <div className="entry_delete_popup_actions">
              <button onClick={handleDeleteCancel} className="entry_delete_cancel_button">
                Cancel
              </button>
              <button onClick={handleDeleteConfirm} className="entry_delete_confirm_button">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
      <ToastContainer />
    </div>
  )
}

export default RawMaterialEntry;