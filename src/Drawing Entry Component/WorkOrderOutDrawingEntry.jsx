 

import { useState, useEffect, useCallback, useMemo, useRef } from "react"
import { IoMdOpen } from "react-icons/io"
import { AiOutlineLoading3Quarters } from "react-icons/ai"
import { MdSave } from "react-icons/md"
import { FaCheck, FaChevronUp, FaChevronDown, FaSearch, FaArrowLeft } from "react-icons/fa"
import { toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import DeleteConfirm from "../DeleteComponent/DeleteConfirm"
import "../DeleteComponent/DeleteDesign.css"
import "../Drawingentrydesign/DrawingEntry.css"
import "../Drawingentrydesign/datamodule.css"
import API_NATURAL from "../config/api"
 

const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`;

const WorkOrderOutDrawingEntry = ({ initialData, filterData, onBackToSearch, onSaveSuccess, isEditMode }) => {
  const [drawingEntryData, setDrawingEntryData] = useState({
    id: "work_order_out_drawing_entry_1",
    workOrder: "",
    orderId: null,
    clientName: "",
    subAgencyName: "",
    subAgencyWorkOrderName: "",
    plantLocation: "",
    department: "",
    workLocation: "",
    lineNumber: "",
    lineNumberDisplay: "",
    drawingNo: "",
    markWeight: "",
    totalMarkWeight: "",
    drawingReceivedDate: "",
    targetDate: "",
    markNo: "",
    markQty: "",
    // NEW: Additional fields for service description, UOM, and data module
    serviceDescription: "",
    uom: "",
    dataModule: "",
  })

  // BOM Entry State (Multiple Rows)
  const [bomEntryRows, setBomEntryRows] = useState([])
  const [loading, setLoading] = useState(false)

  // Delete confirmation modal states
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [itemToDelete, setItemToDelete] = useState(null)

  // API Data State
  const [sectionCodeOptions, setSectionCodeOptions] = useState([])
  const [lineNumberOptions, setLineNumberOptions] = useState([])
  const [searchTerms, setSearchTerms] = useState({})
  const [filteredSectionCodes, setFilteredSectionCodes] = useState({})
  const [showDropdowns, setShowDropdowns] = useState({})
  const [dropdownPositions, setDropdownPositions] = useState({})

  // Refs for dropdown positioning and navigation
  const dropdownRefs = useRef({})
  const fieldRefs = useRef({})
  const inputRefs = useRef({})

  // Field order for navigation
  const fieldOrder = ["itemNo", "sectionCode", "sectionName", "width", "length", "secWeight", "itemWeight", "itemQty"]

  // Initialize state based on filterData
  useEffect(() => {
    if (filterData) {
      setDrawingEntryData((prev) => ({
        ...prev,
        workOrder: filterData.workOrderNumber || "",
        clientName: filterData.clientName || "",
        // NEW: Initialize additional fields from filterData
        serviceDescription: filterData.serviceDescription || "",
        uom: filterData.uom || "",
        dataModule: filterData.dataModule || "",
        // Set initial placeholder values
        subAgencyName: "Loading...",
        subAgencyWorkOrderName: "Loading...",
      }))
      setBomEntryRows([createNewBomRow()]) // Start with one empty BOM row

      // Fetch sub agency details when work order is available
      if (filterData.workOrderNumber) {
        fetchWorkOrderOutDetails(filterData.workOrderNumber)
      }
    }
  }, [filterData])

  // Initialize edit mode data
  useEffect(() => {
    if (isEditMode && initialData && Array.isArray(initialData) && initialData.length > 0) {
      const firstEntry = initialData[0]
      setDrawingEntryData({
        id: firstEntry.id || "work_order_out_drawing_entry_1",
        workOrder: firstEntry.workOrder || "",
        orderId: firstEntry.orderId || null,
        clientName: firstEntry.clientName || "",
        subAgencyName: firstEntry.subAgencyName || "",
        subAgencyWorkOrderName: firstEntry.subAgencyWorkOrderName || "",
        plantLocation: firstEntry.plantLocation || "",
        department: firstEntry.department || "",
        workLocation: firstEntry.workLocation || "",
        lineNumber: firstEntry.lineNumber || "",
        lineNumberDisplay: firstEntry.lineNumber || "",
        drawingNo: firstEntry.drawingNo || "",
        markWeight: firstEntry.markWeight || "",
        totalMarkWeight: firstEntry.totalMarkWeight || "",
        drawingReceivedDate: firstEntry.drawingReceivedDate || "",
        targetDate: firstEntry.targetDate || "",
        markNo: firstEntry.markNo || "",
        markQty: firstEntry.markQty || "",
        // NEW: Initialize additional fields from existing data
        serviceDescription: firstEntry.serviceDescription || "",
        uom: firstEntry.uom || "",
        dataModule: firstEntry.dataModule || "",
      })

      // Convert initial data to BOM rows format
      const bomRows = initialData.map((item, index) => ({
        id: `row_${item.id || index}_${Date.now()}`,
        itemNo: item.itemNo || "",
        sectionCode: item.sectionCode || "",
        sectionName: item.sectionName || "",
        secWeight: item.secWeight || "",
        width: item.width || "",
        length: item.length || "",
        itemQty: item.itemQty || "",
        itemWeight: item.itemWeight || "",
        totalItemWeight: item.totalItemWeight || "",
      }))
      setBomEntryRows(bomRows.length > 0 ? bomRows : [createNewBomRow()])
    }
  }, [isEditMode, initialData])

  // Fetch section codes, line numbers on component mount
  useEffect(() => {
    fetchSectionCodes()
    fetchLineNumbers()
    if (!initialData) {
      setBomEntryRows([createNewBomRow()]) // Only add a new row if it's a fresh entry form
    }
  }, [])

  // Use handleSaveAll for Ctrl+S
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.key === "s") {
        e.preventDefault()
        handleSaveAll()
      }
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [bomEntryRows, drawingEntryData])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".drAOenhancedDropdownContainer") && !event.target.closest(".dataKiwiModuleyy")) {
        setShowDropdowns({})
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Handle scroll events to update dropdown positions
  useEffect(() => {
    const handleScroll = () => {
      Object.keys(showDropdowns).forEach((key) => {
        if (showDropdowns[key] && fieldRefs.current[key]) {
          updateDropdownPosition(key)
        }
      })
    }
    window.addEventListener("scroll", handleScroll, true)
    return () => window.removeEventListener("scroll", handleScroll, true)
  }, [showDropdowns])

  // Calculate total item weight from all BOM rows
  const totalItemWeight = useMemo(() => {
    return bomEntryRows.reduce((sum, row) => {
      const totalWeight = Number.parseFloat(row.totalItemWeight) || 0
      return sum + totalWeight
    }, 0)
  }, [bomEntryRows])

  // Calculate total of all item weights
  const totalOfItemWeights = useMemo(() => {
    return bomEntryRows.reduce((sum, row) => {
      const itemWeight = Number.parseFloat(row.itemWeight) || 0
      return sum + itemWeight
    }, 0)
  }, [bomEntryRows])

  // Update Mark Weight when totalItemWeight changes
  const updateMarkWeight = useCallback(() => {
    if (totalItemWeight > 0) {
      const markQty = Number.parseFloat(drawingEntryData.markQty) || 0
      const totalMarkWeight = totalItemWeight * markQty
      setDrawingEntryData((prev) => ({
        ...prev,
        markWeight: totalItemWeight.toFixed(3),
        totalMarkWeight: totalMarkWeight.toFixed(3),
      }))
    } else {
      setDrawingEntryData((prev) => ({
        ...prev,
        markWeight: "",
        totalMarkWeight: "",
      }))
    }
  }, [totalItemWeight, drawingEntryData.markQty])

  useEffect(() => {
    updateMarkWeight()
  }, [totalItemWeight, drawingEntryData.markQty, updateMarkWeight])

  // Enhanced dropdown positioning function
  const updateDropdownPosition = (fieldId) => {
    const fieldElement = fieldRefs.current[fieldId]
    if (!fieldElement) return
    const rect = fieldElement.getBoundingClientRect()
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop
    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft
    const position = {
      top: rect.bottom + scrollTop + 2,
      left: rect.left + scrollLeft,
      width: Math.max(rect.width, 250),
      maxWidth: 350,
    }
    setDropdownPositions((prev) => ({
      ...prev,
      [fieldId]: position,
    }))
  }

  // Navigation helper functions
  const focusField = (rowId, fieldName) => {
    const fieldKey = `${rowId}_${fieldName}`
    const inputElement = inputRefs.current[fieldKey]
    if (inputElement) {
      setTimeout(() => {
        inputElement.focus()
        inputElement.select()
      }, 10)
    }
  }

  const getNextField = (currentField) => {
    const currentIndex = fieldOrder.indexOf(currentField)
    return currentIndex < fieldOrder.length - 1 ? fieldOrder[currentIndex + 1] : null
  }

  const getPreviousField = (currentField) => {
    const currentIndex = fieldOrder.indexOf(currentField)
    return currentIndex > 0 ? fieldOrder[currentIndex - 1] : null
  }

  const findRowIndex = (rowId) => {
    return bomEntryRows.findIndex((row) => String(row.id) === String(rowId))
  }

  const addNewRowIfNeeded = () => {
    const lastRow = bomEntryRows[bomEntryRows.length - 1]
    const isEmpty = !lastRow.itemNo && !lastRow.sectionCode && !lastRow.width && !lastRow.length && !lastRow.itemQty
    if (!isEmpty) {
      const newRow = createNewBomRow()
      setBomEntryRows((prev) => [...prev, newRow])
      return newRow.id
    }
    return lastRow.id
  }

  // Enhanced keyboard navigation handler
  const handleKeyDown = (e, rowId, fieldName) => {
    const rowIndex = findRowIndex(rowId)
    switch (e.key) {
      case "Enter":
        e.preventDefault()
        if (fieldName === "itemQty") {
          const nextRowId = addNewRowIfNeeded()
          setTimeout(() => focusField(nextRowId, "itemNo"), 5)
        } else {
          const nextField = getNextField(fieldName)
          if (nextField) {
            setTimeout(() => focusField(rowId, nextField), 5)
          } else {
            const nextRowId = addNewRowIfNeeded()
            setTimeout(() => focusField(nextRowId, "itemNo"), 5)
          }
        }
        break
      case "Tab":
        e.preventDefault()
        const nextFieldTab = getNextField(fieldName)
        if (nextFieldTab) {
          focusField(rowId, nextFieldTab)
        } else {
          const nextRowId = addNewRowIfNeeded()
          focusField(nextRowId, "itemNo")
        }
        break
      case "ArrowRight":
        e.preventDefault()
        const rightField = getNextField(fieldName)
        if (rightField) {
          focusField(rowId, rightField)
        } else {
          const nextRowId = addNewRowIfNeeded()
          focusField(nextRowId, "itemNo")
        }
        break
      case "ArrowLeft":
        e.preventDefault()
        const leftField = getPreviousField(fieldName)
        if (leftField) {
          focusField(rowId, leftField)
        } else if (rowIndex > 0) {
          const prevRowId = bomEntryRows[rowIndex - 1].id
          focusField(prevRowId, fieldOrder[fieldOrder.length - 1])
        }
        break
      case "ArrowDown":
        e.preventDefault()
        if (rowIndex < bomEntryRows.length - 1) {
          const nextRowId = bomEntryRows[rowIndex + 1].id
          focusField(nextRowId, fieldName)
        } else {
          const nextRowId = addNewRowIfNeeded()
          focusField(nextRowId, fieldName)
        }
        break
      case "ArrowUp":
        e.preventDefault()
        if (rowIndex > 0) {
          const prevRowId = bomEntryRows[rowIndex - 1].id
          focusField(prevRowId, fieldName)
        }
        break
      default:
        break
    }
  }

  // Fetch section codes from API
  const fetchSectionCodes = async () => {
    try {
      const response = await fetch(`${API_NATURAL.API_DRAWING_ENTRY_URL}/service_code_entry/codes`)
      if (response.ok) {
        const data = await response.json()
        if (Array.isArray(data) && data.length > 0) {
          const formattedOptions = data.map((code) => ({
            value: code,
            label: code,
          }))
          setSectionCodeOptions(formattedOptions)
        } else {
          setSectionCodeOptions([])
          toast.warning("No section codes found in database")
        }
      } else {
        setSectionCodeOptions([])
        toast.error("Failed to fetch section codes from server")
      }
    } catch (error) {
      console.error("Error fetching section codes:", error)
      setSectionCodeOptions([])
      toast.error(`Error fetching section codes: ${error.message}`)
    }
  }

  // Fetch line numbers from bits_po_entry_lines table
  const fetchLineNumbers = async () => {
    try {
      const response = await fetch(`${API_NATURAL.API_DRAWING_ENTRY_URL}/getAllBitsLines/details`)
      if (response.ok) {
        const data = await response.json()
        if (Array.isArray(data) && data.length > 0) {
          const formattedOptions = data.map((line) => ({
            value: line.lineId,
            label: line.lineNumber ? line.lineNumber.toString() : `${line.lineId}`,
            lineData: line,
          }))
          setLineNumberOptions(formattedOptions)
        } else {
          setLineNumberOptions([])
          toast.warning("No line numbers found in database")
        }
      } else {
        setLineNumberOptions([])
        toast.error("Failed to fetch line numbers from server")
      }
    } catch (error) {
      console.error("Error fetching line numbers:", error)
      setLineNumberOptions([])
      toast.error(`Error fetching line numbers: ${error.message}`)
    }
  }

  // Fetch section code details when a section code is selected
  const fetchSectionCodeDetails = async (sectionCode, rowId) => {
    try {
      const response = await fetch(`${API_NATURAL.API_DRAWING_ENTRY_URL}/service_code_entry/code/${sectionCode}`)
      if (response.ok) {
        const data = await response.json()
        setBomEntryRows((prev) =>
          prev.map((row) => {
            if (String(row.id) === String(rowId)) {
              const updatedRow = {
                ...row,
                sectionName: data.name || "",
                secWeight: data.wgt || 0,
              }
              if (updatedRow.width || updatedRow.length) {
                const width = Number.parseFloat(updatedRow.width) || 1000
                const length = Number.parseFloat(updatedRow.length) || 0
                const secWeight = Number.parseFloat(data.wgt) || 0
                const itemQty = Number.parseFloat(updatedRow.itemQty) || 0
                updatedRow.itemWeight = ((width / 1000) * (length / 1000) * secWeight).toFixed(3)
                updatedRow.totalItemWeight = (Number.parseFloat(updatedRow.itemWeight) * itemQty).toFixed(3)
              }
              return updatedRow
            }
            return row
          }),
        )
      } else {
        toast.error(`Failed to fetch details for section code ${sectionCode}`)
      }
    } catch (error) {
      console.error("Error fetching section code details:", error)
      toast.error(`Error fetching section code details: ${error.message}`)
    }
  }

  // Handle search input for section codes
  const handleSectionCodeSearch = (rowId, term) => {
    setSearchTerms((prev) => ({ ...prev, [rowId]: term }))
    if (!term) {
      setFilteredSectionCodes((prev) => ({ ...prev, [rowId]: sectionCodeOptions }))
    } else {
      const filtered = sectionCodeOptions.filter((option) => option.value.toLowerCase().includes(term.toLowerCase()))
      setFilteredSectionCodes((prev) => ({ ...prev, [rowId]: filtered }))
    }
  }

  // Handle section code selection
  const handleSectionCodeSelect = (rowId, sectionCode) => {
    setBomEntryRows((prev) =>
      prev.map((row) => {
        if (String(row.id) === String(rowId)) {
          return { ...row, sectionCode: sectionCode }
        }
        return row
      }),
    )
    setSearchTerms((prev) => ({ ...prev, [rowId]: "" }))
    setShowDropdowns((prev) => ({ ...prev, [rowId]: false }))
    if (sectionCode) {
      fetchSectionCodeDetails(sectionCode, rowId)
    }
    setTimeout(() => focusField(rowId, "width"), 100)
  }

  // Enhanced dropdown toggle with positioning
  const toggleDropdown = (fieldId) => {
    setShowDropdowns((prev) => {
      const newState = { ...prev, [fieldId]: !prev[fieldId] }
      if (newState[fieldId]) {
        setTimeout(() => updateDropdownPosition(fieldId), 10)
      }
      return newState
    })
  }

  // Generate unique ID for new rows
  const generateUniqueId = () => {
    return `row_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  const createNewBomRow = () => {
    const newId = generateUniqueId()
    setSearchTerms((prev) => ({ ...prev, [newId]: "" }))
    setFilteredSectionCodes((prev) => ({ ...prev, [newId]: sectionCodeOptions }))
    setShowDropdowns((prev) => ({ ...prev, [newId]: false }))
    return {
      id: newId,
      itemNo: "",
      sectionCode: "",
      sectionName: "",
      secWeight: "",
      width: "",
      length: "",
      itemQty: "",
      itemWeight: "",
      totalItemWeight: "",
    }
  }

  const handleDrawingEntryInputChange = (e) => {
    const { name, value } = e.target
    setDrawingEntryData((prev) => {
      const updatedData = { ...prev, [name]: value }
      if (name === "lineNumber") {
        const selectedLine = lineNumberOptions.find((option) => String(option.value) === value)
        if (selectedLine) {
          updatedData.lineNumberDisplay = selectedLine.label
        } else {
          updatedData.lineNumberDisplay = ""
        }
      }
      if (name === "markQty") {
        const markWeight = Number.parseFloat(updatedData.markWeight) || 0
        const markQty = Number.parseFloat(value) || 0
        updatedData.totalMarkWeight = (markWeight * markQty).toFixed(3)
      }
      return updatedData
    })
  }

  const handleBomInputChange = (rowId, e) => {
    const { name, value } = e.target
    setBomEntryRows((prev) =>
      prev.map((row) => {
        if (String(row.id) === String(rowId)) {
          const updatedRow = { ...row, [name]: value }
          if (name === "width" || name === "length" || name === "itemQty" || name === "secWeight") {
            const width = Number.parseFloat(name === "width" ? value : updatedRow.width) || 1000
            const length = Number.parseFloat(name === "length" ? value : updatedRow.length) || 0
            const itemQty = Number.parseFloat(name === "itemQty" ? value : updatedRow.itemQty) || 0
            const secWeight = Number.parseFloat(name === "secWeight" ? value : updatedRow.secWeight) || 0
            updatedRow.itemWeight = ((width / 1000) * (length / 1000) * secWeight).toFixed(3)
            updatedRow.totalItemWeight = (Number.parseFloat(updatedRow.itemWeight) * itemQty).toFixed(3)
          }
          return updatedRow
        }
        return row
      }),
    )
  }

  const showSuccessToast = (message) => {
    toast.success(
      <div className="drAOsuccessToastgi">
        <FaCheck className="drAOtoastIcongi" />
        <span className="drAOtoastTextgi">{message}</span>
      </div>,
      {
        position: "top-center",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        className: "drAOcustomToastgi",
      },
    )
  }

  // Enhanced save function with additional fields
  const handleSaveAll = async () => {
    try {
      setLoading(true)
      if (!drawingEntryData.drawingNo || !drawingEntryData.markNo || !drawingEntryData.markQty) {
        toast.error(`Please fill in Drawing No, Mark No, and Mark Qty`)
        setLoading(false)
        return
      }
      const markQty = Number.parseInt(drawingEntryData.markQty, 10)
      if (isNaN(markQty) || markQty <= 0) {
        toast.error(`Mark Qty must be a positive number. Current value: ${drawingEntryData.markQty}`)
        setLoading(false)
        return
      }
      const validBomRows = bomEntryRows.filter(
        (row) => row.itemNo || row.sectionCode || row.width || row.length || row.itemQty,
      )
      if (validBomRows.length === 0) {
        toast.error("Please add at least one BOM entry with some data")
        setLoading(false)
        return
      }

      // Enhanced request data with additional fields
      const requestData = {
        drawingEntry: {
          workOrder: drawingEntryData.workOrder,
          clientName: drawingEntryData.clientName,
          subAgencyName: drawingEntryData.subAgencyName,
          subAgencyWorkOrderName: drawingEntryData.subAgencyWorkOrderName,
          plantLocation: drawingEntryData.plantLocation,
          department: drawingEntryData.department,
          workLocation: drawingEntryData.workLocation,
          lineNumber: drawingEntryData.lineNumber,
          drawingNo: drawingEntryData.drawingNo,
          drawingReceivedDate: drawingEntryData.drawingReceivedDate,
          targetDate: drawingEntryData.targetDate,
          markNo: drawingEntryData.markNo,
          markWeight: drawingEntryData.markWeight,
          markQty: drawingEntryData.markQty,
          totalMarkWeight: drawingEntryData.totalMarkWeight,
          // NEW: Include additional fields in the request
          serviceDescription: drawingEntryData.serviceDescription,
          uom: drawingEntryData.uom,
          dataModule: drawingEntryData.dataModule,
        },
        bomEntries: validBomRows.map((row) => ({
          itemNo: row.itemNo,
          sectionCode: row.sectionCode,
          sectionName: row.sectionName,
          width: row.width,
          length: row.length,
          secWeight: row.secWeight,
          itemWeight: row.itemWeight,
          itemQty: row.itemQty,
          totalItemWeight: row.totalItemWeight,
        })),
      }

      console.log("Saving work order out drawing entries with enhanced data:", requestData)

      // Call the enhanced endpoint
      const response = await fetch(`${API_BASE_URL}/createBulkWorkOrderOutDrawingEntries/details`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData),
      })

      if (response.ok) {
        const result = await response.json()
        console.log("Save successful:", result)

        // Clear data after successful save but retain filter values
        setDrawingEntryData({
          id: "work_order_out_drawing_entry_1",
          workOrder: drawingEntryData.workOrder,
          orderId: drawingEntryData.orderId,
          clientName: drawingEntryData.clientName,
          subAgencyName: drawingEntryData.subAgencyName,
          subAgencyWorkOrderName: drawingEntryData.subAgencyWorkOrderName,
          plantLocation: drawingEntryData.plantLocation,
          department: drawingEntryData.department,
          workLocation: drawingEntryData.workLocation,
          lineNumber: "",
          lineNumberDisplay: "",
          drawingNo: "",
          markWeight: "",
          totalMarkWeight: "",
          drawingReceivedDate: "",
          targetDate: "",
          markNo: "",
          markQty: "",
          // NEW: Retain filter values after save
          serviceDescription: drawingEntryData.serviceDescription,
          uom: drawingEntryData.uom,
          dataModule: drawingEntryData.dataModule,
        })
        setBomEntryRows([createNewBomRow()])

        showSuccessToast(
          `Work Order Out entry saved successfully! ${result.createdCount || 0} entries created with service details.`,
        )

        if (onSaveSuccess) {
          onSaveSuccess(drawingEntryData.workOrder, drawingEntryData.plantLocation)
        }

        setTimeout(() => {
          if (onBackToSearch) {
            onBackToSearch()
          }
        }, 2000)
      } else {
        const errorText = await response.text()
        console.error("Save failed:", errorText)
        toast.error(`Failed to save data: ${errorText}`)
      }
    } catch (error) {
      console.error("Error in handleSaveAll:", error)
      toast.error("Failed to save data: " + error.message)
    } finally {
      setLoading(false)
    }
  }

  // Enhanced delete handler - shows confirmation modal
  const handleRemoveBomRowClick = (rowId) => {
    if (bomEntryRows.length <= 1) {
      toast.warning("At least one BOM entry is required")
      return
    }
    setItemToDelete(rowId)
    setShowDeleteModal(true)
    document.body.classList.add("modal-open")
  }

  // Handle delete confirmation
  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return

    setBomEntryRows((prev) => prev.filter((row) => String(row.id) !== String(itemToDelete)))
    setSearchTerms((prev) => {
      const newState = { ...prev }
      delete newState[itemToDelete]
      return newState
    })
    setFilteredSectionCodes((prev) => {
      const newState = { ...prev }
      delete newState[itemToDelete]
      return newState
    })
    setShowDropdowns((prev) => {
      const newState = { ...prev }
      delete newState[itemToDelete]
      return newState
    })
    setShowDeleteModal(false)
    setItemToDelete(null)
    document.body.classList.remove("modal-open")
    toast.success("BOM entry removed successfully")
  }

  // Handle delete cancellation
  const handleDeleteCancel = () => {
    setShowDeleteModal(false)
    setItemToDelete(null)
    document.body.classList.remove("modal-open")
  }

  // Fetch Work Order Out details and auto-populate sub agency fields
  const fetchWorkOrderOutDetails = async (workOrder) => {
    try {
      // Use the existing work_order_out_entry data to get sub agency details
      const response = await fetch(`${API_BASE_URL}/workOrderOut/getUniqueWorkOrders`)
      if (response.ok) {
        const data = await response.json()
        // Find the entry that matches our selected work order
        const workOrderEntry = data.find((item) => item.referenceWorkOrder === workOrder)
        if (workOrderEntry) {
          setDrawingEntryData((prev) => ({
            ...prev,
            subAgencyName: workOrderEntry.subAgencyName || "Not available",
            subAgencyWorkOrderName: workOrderEntry.subAgencyWorkOrderName || "Not available",
          }))
          toast.success(`Loaded sub agency details for: ${workOrder}`)
        } else {
          // If not found, set placeholder values
          setDrawingEntryData((prev) => ({
            ...prev,
            subAgencyName: "Not found in work order out",
            subAgencyWorkOrderName: "Not found in work order out",
          }))
          toast.warning(`No sub agency details found for work order: ${workOrder}`)
        }
      } else {
        toast.warning(`Could not fetch sub agency details for: ${workOrder}`)
      }
    } catch (error) {
      console.error("Error fetching work order out details:", error)
      toast.error(`Error fetching sub agency details: ${error.message}`)
    }
  }

  // Enhanced Dropdown Component
  const EnhancedDropdown = ({
    fieldId,
    value,
    placeholder,
    options,
    filteredOptions,
    onSelect,
    onSearch,
    searchPlaceholder,
  }) => {
    const position = dropdownPositions[fieldId] || {}
    return (
      <div className="drAOenhancedDropdownContainer">
        <div
          ref={(el) => (fieldRefs.current[fieldId] = el)}
          className="drAOenhancedDropdownField"
          onClick={() => toggleDropdown(fieldId)}
        >
          <input
            type="text"
            value={value || placeholder}
            readOnly
            className="drAOenhancedDropdownInput"
            style={{ cursor: "pointer" }}
          />
          <button
            type="button"
            className="drAOenhancedDropdownArrow"
            onClick={(e) => {
              e.stopPropagation()
              toggleDropdown(fieldId)
            }}
          >
            {showDropdowns[fieldId] ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
          </button>
        </div>
        {showDropdowns[fieldId] && (
          <div
            className="drAOenhancedDropdownPanel"
            style={{
              position: "fixed",
              top: position.top,
              left: position.left,
              width: position.width,
              maxWidth: position.maxWidth,
              zIndex: 999999,
            }}
          >
            <div className="drAOenhancedDropdownSearch">
              <FaSearch className="drAOenhancedDropdownSearchIcon" />
              <input
                type="text"
                placeholder={searchPlaceholder}
                value={searchTerms[fieldId] || ""}
                onChange={(e) => onSearch(e.target.value)}
                className="drAOenhancedDropdownSearchInput"
                autoFocus
              />
            </div>
            <div className="drAOenhancedDropdownOptions">
              {(filteredOptions || options).map((option, index) => (
                <div
                  key={`${fieldId}_${option.value}_${index}`}
                  className="drAOenhancedDropdownOption"
                  onClick={() => onSelect(option.value)}
                >
                  {option.label}
                </div>
              ))}
              {(filteredOptions || options).length === 0 && (
                <div className="drAOenhancedDropdownEmpty">Search your section in the above search field</div>
              )}
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="drAOelephantgi">
      {/* Enhanced Selected Filters Display */}
      <div className="selectedConfigContainer">
        <div className="selectedConfigHeader">SELECTED FILTERS:</div>
        <div className="selectedConfigItems">
          <div className="configItem">
            <span className="configLabel">WORK ORDER:</span>
            <span className="configValue">{drawingEntryData.workOrder || "N/A"}</span>
          </div>
          <div className="configItem">
            <span className="configLabel">CLIENT:</span>
            <span className="configValue">{drawingEntryData.clientName || "N/A"}</span>
          </div>
          <div className="configItem">
            <span className="configLabel">SERVICE DESC:</span>
            <span className="configValue">{drawingEntryData.serviceDescription || "N/A"}</span>
          </div>
          <div className="configItem">
            <span className="configLabel">UOM:</span>
            <span className="configValue">{drawingEntryData.uom || "N/A"}</span>
          </div>
          <div className="configItem">
            <span className="configLabel">DATA MODULE:</span>
            <span className="configValue">{drawingEntryData.dataModule || "N/A"}</span>
          </div>
        </div>
        <button className="backToDrawingEntryButton" onClick={onBackToSearch} title="Back to Wrapper">
          <FaArrowLeft className="backToDrawingEntryIcon" />
          Back to Wrapper
        </button>
      </div>

      {/* Header */}
      <div className="drAOliongi">
        <div className="drAOtigergi">
          <h3>Work Order Out Drawing Entry</h3>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button className="drAOgiraffeги drAOsaveBtngi" onClick={handleSaveAll} disabled={loading}>
            {loading ? (
              <>
                <AiOutlineLoading3Quarters className="drAOspinIcongi" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <MdSave className="drAOrefreshIcongi" />
                <span>Save</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Drawing Entry Table */}
      <div className="drAOzebragi">
        <div className="drAOhippogi">
          <div className="drAOrhinogi">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
              <h4 style={{ margin: 0, fontSize: "18px", fontWeight: "600", color: "black" }}>DRAWING ENTRY</h4>
            </div>
          </div>
        </div>
      </div>
      <div className="drAOleopardgi">
        {loading && (
          <div className="drAOpanthergi">
            <div className="drAOjaguargi">
              <AiOutlineLoading3Quarters />
            </div>
            <div className="drAOcougargi">Saving data...</div>
          </div>
        )}
        <div className="drAOtableWrappergi">
          <table className="drAOlynxgi">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Sub Agency Name</th>
                <th>Sub Agency Work Order Number</th>
                <th>Building Name</th>
                <th>Drawing No</th>
                <th>Drawing Received Date</th>
                <th>Target Date</th>
                <th>Mark No</th>
                <th>Mark Wgt</th>
                <th>Mark Qty</th>
                <th>Total Mark Weight</th>
              </tr>
            </thead>
            <tbody>
              {/* Single Drawing Entry Row */}
              <tr className="drAObeargi">
                <td>
                  <div className="drAOwolfgi">
                    <IoMdOpen />
                  </div>
                </td>
                <td>
                  <input
                    type="text"
                    name="subAgencyName"
                    value={drawingEntryData.subAgencyName}
                    className="drAOfoxgi readonly"
                    placeholder="Sub Agency Name"
                    readOnly
                    style={{ backgroundColor: "#f7fafc", cursor: "not-allowed" }}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    name="subAgencyWorkOrderName"
                    value={drawingEntryData.subAgencyWorkOrderName}
                    className="drAOfoxgi readonly"
                    placeholder="Sub Agency Work Order Name"
                    readOnly
                    style={{ backgroundColor: "#f7fafc", cursor: "not-allowed" }}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    name="plantLocation"
                    value={drawingEntryData.plantLocation}
                    onChange={handleDrawingEntryInputChange}
                    className="drAOfoxgi"
                    placeholder="Enter your building name"
                  />
                </td>
                <td>
                  <input
                    type="text"
                    name="drawingNo"
                    value={drawingEntryData.drawingNo}
                    onChange={handleDrawingEntryInputChange}
                    className="drAOfoxgi"
                    placeholder="Drawing No"
                    required
                  />
                </td>
                <td>
                  <input
                    type="date"
                    name="drawingReceivedDate"
                    value={drawingEntryData.drawingReceivedDate || ""}
                    onChange={handleDrawingEntryInputChange}
                    className="drAOfoxgi"
                    placeholder="Received Date"
                  />
                </td>
                <td>
                  <input
                    type="date"
                    name="targetDate"
                    value={drawingEntryData.targetDate || ""}
                    onChange={handleDrawingEntryInputChange}
                    className="drAOfoxgi"
                    placeholder="Target Date"
                  />
                </td>
                <td>
                  <input
                    type="text"
                    name="markNo"
                    value={drawingEntryData.markNo}
                    onChange={handleDrawingEntryInputChange}
                    className="drAOfoxgi"
                    placeholder="Mark No"
                    required
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="0.001"
                    name="markWeight"
                    value={drawingEntryData.markWeight || ""}
                    className="drAOfoxgi readonly"
                    placeholder="Mark Weight"
                    readOnly
                  />
                </td>
                <td>
                  <input
                    type="number"
                    name="markQty"
                    value={drawingEntryData.markQty}
                    onChange={handleDrawingEntryInputChange}
                    className="drAOfoxgi"
                    placeholder="Mark Qty"
                    min="1"
                    max="1000"
                    required
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="0.001"
                    name="totalMarkWeight"
                    value={drawingEntryData.totalMarkWeight || ""}
                    className="drAOfoxgi readonly"
                    placeholder="Total Mark Weight"
                    readOnly
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* BOM Entry Table */}
      <div className="drAOzebragi drAOserviceSectiongi">
        <div className="drAOhippogi">
          <div className="drAOrhinogi">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
              <h4 style={{ margin: 0, fontSize: "18px", fontWeight: "600", color: "black" }}>B.O.M ENTRY</h4>
            </div>
          </div>
        </div>
      </div>
      <div className="drAOleopardgi">
        <div className="drAOtableWrappergi">
          <table className="drAOlynxgi drAOserviceTablegi">
            <thead>
              <tr>
                <th>Service #</th>
                <th>Item No</th>
                <th>Section Code</th>
                <th>Section Name</th>
                <th>Width (Default: 1000)</th>
                <th>Length</th>
                <th>Section Weight</th>
                <th>Item Weight</th>
                <th>Item Qty</th>
                <th>Total Item Weight</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bomEntryRows.map((formData) => (
                <tr key={formData.id} className="drAObeargi">
                  <td>
                    <div className="drAOwolfgi">
                      <IoMdOpen />
                    </div>
                  </td>
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${formData.id}_itemNo`] = el)}
                      type="text"
                      name="itemNo"
                      value={formData.itemNo}
                      onChange={(e) => handleBomInputChange(formData.id, e)}
                      onKeyDown={(e) => handleKeyDown(e, formData.id, "itemNo")}
                      className="drAOfoxgi drAOserviceInputgi"
                      placeholder="Item No"
                    />
                  </td>
                  <td className="drAOdropdownCellgi">
                    <EnhancedDropdown
                      fieldId={formData.id}
                      value={formData.sectionCode}
                      placeholder="Select Section Code..."
                      options={sectionCodeOptions}
                      filteredOptions={filteredSectionCodes[formData.id]}
                      onSelect={(value) => handleSectionCodeSelect(formData.id, value)}
                      onSearch={(term) => handleSectionCodeSearch(formData.id, term)}
                      searchPlaceholder="Search section codes..."
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      name="sectionName"
                      value={formData.sectionName}
                      onChange={(e) => handleBomInputChange(formData.id, e)}
                      className="drAOfoxgi drAOserviceInputgi readonly"
                      placeholder="Section Name"
                      readOnly
                    />
                  </td>
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${formData.id}_width`] = el)}
                      type="number"
                      step="0.01"
                      name="width"
                      value={formData.width}
                      onChange={(e) => handleBomInputChange(formData.id, e)}
                      onKeyDown={(e) => handleKeyDown(e, formData.id, "width")}
                      className="drAOfoxgi drAOserviceInputgi"
                      placeholder="Width(Default:1000)"
                    />
                  </td>
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${formData.id}_length`] = el)}
                      type="number"
                      step="0.01"
                      name="length"
                      value={formData.length}
                      onChange={(e) => handleBomInputChange(formData.id, e)}
                      onKeyDown={(e) => handleKeyDown(e, formData.id, "length")}
                      className="drAOfoxgi drAOserviceInputgi"
                      placeholder="Length"
                    />
                  </td>
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${formData.id}_secWeight`] = el)}
                      type="number"
                      step="0.01"
                      name="secWeight"
                      value={formData.secWeight}
                      onChange={(e) => handleBomInputChange(formData.id, e)}
                      onKeyDown={(e) => handleKeyDown(e, formData.id, "secWeight")}
                      className="drAOfoxgi drAOserviceInputgi readonly"
                      placeholder="Sec. Weight"
                      readOnly
                    />
                  </td>
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${formData.id}_itemWeight`] = el)}
                      type="number"
                      step="0.001"
                      name="itemWeight"
                      value={formData.itemWeight}
                      onKeyDown={(e) => handleKeyDown(e, formData.id, "itemWeight")}
                      className="drAOfoxgi drAOserviceInputgi readonly"
                      placeholder="Item Weight"
                      readOnly
                    />
                  </td>
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${formData.id}_itemQty`] = el)}
                      type="number"
                      name="itemQty"
                      value={formData.itemQty}
                      onChange={(e) => handleBomInputChange(formData.id, e)}
                      onKeyDown={(e) => handleKeyDown(e, formData.id, "itemQty")}
                      className="drAOfoxgi drAOserviceInputgi"
                      placeholder="Item Qty"
                      min="1"
                      max="1000"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      step="0.001"
                      name="totalItemWeight"
                      value={formData.totalItemWeight}
                      className="drAOfoxgi drAOserviceInputgi readonly"
                      placeholder="Total Item Weight"
                      readOnly
                    />
                  </td>
                  <td>
                    <button onClick={() => handleRemoveBomRowClick(formData.id)} className="drAOremoveBtngi">
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
              {/* Total Row */}
              <tr className="drAOtotalRowgi">
                <td colSpan="7" className="drAOtotalLabelgi">
                  <strong>Total</strong>
                </td>
                <td className="drAOtotalValuegi">
                  <strong>{totalOfItemWeights.toFixed(3)}</strong>
                </td>
                <td className="drAOtotalValuegi">
                  <strong>-</strong>
                </td>
                <td className="drAOtotalValuegi">
                  <strong>{totalItemWeight.toFixed(3)}</strong>
                </td>
                <td></td>
              </tr>
              {bomEntryRows.length === 0 && (
                <tr className="drAOyakgi">
                  <td colSpan="11">
                    <div className="drAOcamelgi">
                      <div className="drAOllamagi">No BOM records found.</div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirm
        isOpen={showDeleteModal}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        title="Confirm BOM Entry Removal"
        message="Are you sure you want to remove this BOM entry? This action cannot be undone."
      />
    </div>
  )
}

export default WorkOrderOutDrawingEntry;
