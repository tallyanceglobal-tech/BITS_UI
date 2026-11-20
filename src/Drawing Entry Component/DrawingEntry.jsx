import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { IoMdOpen } from "react-icons/io";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { MdSave } from "react-icons/md";
import { FaCheck, FaChevronUp, FaChevronDown, FaSearch, FaArrowLeft, FaTrash, FaPaperclip } from "react-icons/fa";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import DeleteConfirm from "../DeleteComponent/DeleteConfirm";
import "../DeleteComponent/DeleteDesign.css";
import "../Drawingentrydesign/DrawingEntry.css";
import "../Drawingentrydesign/datamodule.css";
import RefMarkNo from "../Drawing Entry Component/refmarkno";
import DuplicateMarkNo from "../Drawing Entry Component/Duplicatemarkno";
import ImportExcel from "../Drawing Entry Component/importexcelfilepopup";
import Attachmentdrawingfileimport from "../Drawing Entry Component/attachmentdrawingentryfile";
import API_NATURAL from "../config/api";
import { CiImport } from "react-icons/ci";
import { BiExport } from "react-icons/bi";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import api from "../config/apiinstance";

const DrawingEntry = ({ initialData, filterData, onBackToSearch, onSaveSuccess, isEditMode }) => {
  const [drawingEntryData, setDrawingEntryData] = useState({
    id: "drawing_entry_1",
    workOrder: "",
    orderId: null,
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
    attachedFileName: "",  
    attachedFileDate: "",  
  })
  const [bomEntryRows, setBomEntryRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [itemToDelete, setItemToDelete] = useState(null)
  const [workOrderOptions, setWorkOrderOptions] = useState([])
  const [clientOptions, setClientOptions] = useState([])
  const [sectionCodeOptions, setSectionCodeOptions] = useState([])
  const [lineNumberOptions, setLineNumberOptions] = useState([])
  const [searchTerms, setSearchTerms] = useState({})
  const [filteredSectionCodes, setFilteredSectionCodes] = useState({})
  const [showDropdowns, setShowDropdowns] = useState({})
  const [filteredWorkOrders, setFilteredWorkOrders] = useState([])
  const [dropdownPositions, setDropdownPositions] = useState({})
  const [showDuplicateMarkNoPopup, setShowDuplicateMarkNoPopup] = useState(false)
  const [duplicateMarkNoData, setDuplicateMarkNoData] = useState(null)
  const [showImportModal, setShowImportModal] = useState(false)
  const [hasUnsavedImportedData, setHasUnsavedImportedData] = useState(false)
  const [isImportedData, setIsImportedData] = useState(false)
  const [showRefMarkNoModal, setShowRefMarkNoModal] = useState(false)
  const [showAttachmentModal, setShowAttachmentModal] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [serviceDesc, setServiceDesc] = useState("N/A")
const [dataModule, setDataModule] = useState("Fabrication")

  const dropdownRefs = useRef({})
  const fieldRefs = useRef({})
  const inputRefs = useRef({})
  const fieldOrder = ["itemNo", "sectionCode", "width", "length", "itemQty"]


  const resetFormAfterSave = () => {
  setDrawingEntryData({
    id: "drawing_entry_1",
    workOrder: drawingEntryData.workOrder,
    orderId: drawingEntryData.orderId,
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
    attachedFileName: "",
    attachedFileDate: "",
  });
  setBomEntryRows([createNewBomRow()]);
  setSelectedFile(null);
  setIsImportedData(false);
  setHasUnsavedImportedData(false);
  onSaveSuccess();
};


  const handleExport = async () => {
    const wb = new ExcelJS.Workbook()
    wb.creator = "YourApp"
    const ws = wb.addWorksheet("ImportTemplate", {
      views: [{ state: "frozen", ySplit: 1 }],
      properties: { defaultColWidth: 15 },
    })

    const headers = [
      "Building Name",
      "Drawing No",
      "Drawing Received Date",
      "Target Date",
      "Mark No",
      "Mark Wgt",
      "Mark Qty",
      "Total Mark Weight",
      "Item No",
      "Section Code",
      "Section Name",
      "Width (Default: 1000)",
      "Length",
      "Section Weight",
      "Item Weight",
      "Item Qty",
      "Total Item Weight",
    ]

    ws.columns = headers.map((header, index) => ({
      header: header,
      key: `c${index + 1}`,
      width: 20,
    }))

    const headerRow = ws.getRow(1)
    headerRow.values = headers
    headerRow.font = { bold: true }
    headerRow.alignment = { vertical: "middle", horizontal: "center" }
    headerRow.height = 22

    const formulaCols = new Set([6, 8, 15, 17])
    const pinkFill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFFFC0CB" },
    }

    const totalRows = 1000
    for (let r = 2; r <= totalRows + 1; r++) {
      const row = ws.getRow(r)
      for (let c = 1; c <= headers.length; c++) {
        const cell = row.getCell(c)
        cell.value = null
        if (formulaCols.has(c)) {
          cell.protection = { locked: true }
          cell.fill = pinkFill
        } else {
          cell.protection = { locked: false }
        }
      }
      const formulaO = `IF(AND(ISNUMBER(M${r}),ISNUMBER(N${r})),(IF(L${r}="",1000,L${r})/1000)*(M${r}/1000)*N${r},"")`
      row.getCell(15).value = { formula: formulaO, result: null }
      const formulaQ = `IF(AND(ISNUMBER(O${r}),ISNUMBER(P${r})),O${r}*P${r},"")`
      row.getCell(17).value = { formula: formulaQ, result: null }
     
      const formulaF = `IF(ISNUMBER(Q${r}),SUM(Q${r}:Q${r}),"")`
      row.getCell(6).value = { formula: formulaF, result: null }
      const formulaH = `IF(AND(ISNUMBER(F${r}),ISNUMBER(G${r})),F${r}*G${r},"")`
      row.getCell(8).value = { formula: formulaH, result: null }
      row.commit()
    }

    await ws.protect("", {
      selectLockedCells: true,
      selectUnlockedCells: true,
      formatCells: false,
      formatColumns: true,
      formatRows: false,
      insertRows: false,
      deleteRows: false,
      sort: false,
      autoFilter: false,
    })

    const buffer = await wb.xlsx.writeBuffer()
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    })
    saveAs(blob, "Drawing_Entry_Data.xlsx")
    toast.success("Excel template downloaded! Empty width cells will be treated as 1000 in calculations.")
  }

  const handleAttachFile = (file) => {
    setSelectedFile(file)
    const currentDate = new Date().toISOString().split("T")[0]
    setDrawingEntryData((prev) => ({
      ...prev,
      attachedFileName: file.name,
      attachedFileDate: currentDate,
    }))
    toast.success(`✅ File "${file.name}" attached successfully!`)
  }

  const handleImportData = (importedData) => {
    try {
      console.log("Imported data:", importedData)
      setIsImportedData(true)
      setHasUnsavedImportedData(true)
      if (importedData.drawingEntry) {
        setDrawingEntryData((prev) => ({
          ...prev,
          plantLocation: importedData.drawingEntry.plantLocation || "",
          drawingNo: importedData.drawingEntry.drawingNo || "",
          drawingReceivedDate: importedData.drawingEntry.drawingReceivedDate || "",
          targetDate: importedData.drawingEntry.targetDate || "",
          markNo: importedData.drawingEntry.markNo || "",
          markWeight: importedData.drawingEntry.markWeight || "",
          markQty: importedData.drawingEntry.markQty || "",
          totalMarkWeight: importedData.drawingEntry.totalMarkWeight || "",
        }))
      }
      if (importedData.bomEntries && importedData.bomEntries.length > 0) {
        const processedBomEntries = importedData.bomEntries.map((bomEntry) => {
          const newId = generateUniqueId()
          setSearchTerms((prev) => ({ ...prev, [newId]: "" }))
          setFilteredSectionCodes((prev) => ({ ...prev, [newId]: sectionCodeOptions }))
          setShowDropdowns((prev) => ({ ...prev, [newId]: false }))
          return {
            id: newId,
            itemNo: bomEntry.itemNo || "",
            sectionCode: bomEntry.sectionCode || "",
            sectionName: bomEntry.sectionName || "",
            width: bomEntry.width || "1000",
            length: bomEntry.length || "",
            secWeight: bomEntry.secWeight || "",
            itemWeight: bomEntry.itemWeight || "",
            itemQty: bomEntry.itemQty || "",
            totalItemWeight: bomEntry.totalItemWeight || "",
          }
        })
        setBomEntryRows(processedBomEntries)
      }
      toast.success(
        `📋 Data imported successfully: 1 Drawing Entry and ${importedData.bomEntries.length} BOM Entries loaded into form. Click SAVE to store in database.`,
        {
          position: "top-center",
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        },
      )
    } catch (error) {
      console.error("Error handling imported data:", error)
      toast.error("Failed to process imported data: " + error.message)
    }
  }

  const handleRefMarkNoConfirm = ({ drawingEntryData, bomEntries }) => {
    setDrawingEntryData((prev) => ({
      ...prev,
      ...drawingEntryData,
    }))
    const processedBomEntries = bomEntries.map((entry) => {
      const newId = generateUniqueId()
      setSearchTerms((prev) => ({ ...prev, [newId]: "" }))
      setFilteredSectionCodes((prev) => ({ ...prev, [newId]: sectionCodeOptions }))
      setShowDropdowns((prev) => ({ ...prev, [newId]: false }))
      return {
        ...entry,
        id: newId,
      }
    })
    setBomEntryRows(processedBomEntries)
    setShowRefMarkNoModal(false)
    setIsImportedData(true)
    setHasUnsavedImportedData(true)
  }

  useEffect(() => {
  if (initialData && initialData.length > 0) {
    const firstEntry = initialData[0]
    setDrawingEntryData({
      ...drawingEntryData,
      workOrder: firstEntry.attribute1V || "",
      orderId: firstEntry.orderId || null,
      plantLocation: firstEntry.attribute2V || "",
      department: firstEntry.attribute3V || "",
      workLocation: firstEntry.attribute4V || "",
      lineNumber: firstEntry.poLineReferenceId ? String(firstEntry.poLineReferenceId) : "",
      lineNumberDisplay: firstEntry.attribute5V || "",
      drawingNo: firstEntry.drawingNo || "",
      markNo: firstEntry.markNo || "",
      markWeight: firstEntry.markWeight ? firstEntry.markWeight.toFixed(3) : "",
      markQty: firstEntry.markedQty ? String(firstEntry.markedQty) : "",
      totalMarkWeight: firstEntry.totalMarkedWgt ? firstEntry.totalMarkedWgt.toFixed(3) : "",
      drawingReceivedDate: firstEntry.drawingReceivedDate || "",
      targetDate: firstEntry.targetDate || "",
      attachedFileName: firstEntry.fileName || "",
      attachedFileDate: firstEntry.fileUploadDate || "",
    })

    // NEW: Set Service Description and Data Module from DB values
    setServiceDesc(firstEntry.serviceDescAssigned || "N/A")
    setDataModule(firstEntry.dataModuleAssigned || "Fabrication")

    const bomRows = initialData.map((entry) => ({
      id: entry.lineId || generateUniqueId(),
      itemNo: entry.attribute1N ? String(entry.attribute1N) : "",
      sectionCode: entry.sessionCode || "",
      sectionName: entry.sessionName || "",
      secWeight: entry.sessionWeight ? entry.sessionWeight.toFixed(3) : "",
      width: entry.width ? entry.width.toFixed(2) : "",
      length: entry.length ? entry.length.toFixed(2) : "",
      itemQty: entry.itemQty ? String(entry.itemQty) : "",
      itemWeight: entry.itemWeight ? entry.itemWeight.toFixed(3) : "",
      totalItemWeight: entry.totalItemWeight ? entry.totalItemWeight.toFixed(3) : "",
    }))
    setBomEntryRows(bomRows)
    setIsImportedData(false)
    setHasUnsavedImportedData(false)
  } else if (filterData) {
    setDrawingEntryData((prev) => ({
      ...prev,
      workOrder: filterData.workOrderNumber || "",
    }))
    // Reset to defaults when creating new entry
    setServiceDesc(filterData?.serviceDescription || "N/A")
    setDataModule(filterData?.dataModule || "Fabrication")
    setBomEntryRows([createNewBomRow()])
    if (filterData.workOrderNumber) {
      fetchWorkOrderDetails(filterData.workOrderNumber)
    }
    setIsImportedData(false)
    setHasUnsavedImportedData(false)
  }
}, [initialData, filterData])

  useEffect(() => {
    fetchSectionCodes()
    fetchLineNumbers()
    fetchWorkOrders()
    fetchClients()
    if (!initialData) {
      setBomEntryRows([createNewBomRow()])
    }
  }, [])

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

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".drAOenhancedDropdownContainer") && !event.target.closest(".dataKiwiModuleyy")) {
        setShowDropdowns({})
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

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

  useEffect(() => {
    const plantLocationInput = document.querySelector('input[name="plantLocation"]')
    if (plantLocationInput) {
      plantLocationInput.focus()
    }
  }, [])

  const totalItemWeight = useMemo(() => {
    return bomEntryRows.reduce((sum, row) => {
      const totalWeight = Number.parseFloat(row.totalItemWeight) || 0
      return sum + totalWeight
    }, 0)
  }, [bomEntryRows])

  const updateMarkWeight = useCallback(() => {
    if (totalItemWeight > 0) {
      const markQty = Number.parseFloat(drawingEntryData.markQty) || 0
      const markWeight = totalItemWeight.toFixed(3)
      const totalMarkWeight = (totalItemWeight * markQty).toFixed(3)
      setDrawingEntryData((prev) => ({
        ...prev,
        markWeight: markWeight,
        totalMarkWeight: totalMarkWeight,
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

  const drawingFieldOrder = ["plantLocation", "drawingNo", "drawingReceivedDate", "targetDate", "markNo", "markQty"]

  const handleKeyDownDrawingEntry = (e, fieldName) => {
    const currentIndex = drawingFieldOrder.indexOf(fieldName)
    if (e.key === "Tab" || e.key === "ArrowRight") {
      e.preventDefault()
      const nextField = drawingFieldOrder[currentIndex + 1]
      if (nextField) {
        const nextInput = document.querySelector(`input[name="${nextField}"]`)
        if (nextInput) {
          nextInput.focus()
          nextInput.select()
        }
      } else {
        const firstBomRow = bomEntryRows[0]
        if (firstBomRow) {
          focusField(firstBomRow.id, "itemNo")
        }
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault()
      const prevField = drawingFieldOrder[currentIndex - 1]
      if (prevField) {
        const prevInput = document.querySelector(`input[name="${prevField}"]`)
        if (prevInput) {
          prevInput.focus()
          prevInput.select()
        }
      }
    }
  }

  const handleKeyDownWithAutoOpen = (e, rowId, fieldName) => {
    const rowIndex = findRowIndex(rowId)
    switch (e.key) {
      case "Enter":
      case "Tab":
      case "ArrowRight":
        e.preventDefault()
        const nextField = getNextField(fieldName)
        if (nextField) {
          if (nextField === "sectionCode") {
            setShowDropdowns((prev) => ({ ...prev, [rowId]: true }))
            setTimeout(() => updateDropdownPosition(rowId), 10)
            const dropdownInput = document.querySelector(`#dropdown-search-${rowId}`)
            if (dropdownInput) {
              dropdownInput.focus()
            }
          } else {
            focusField(rowId, nextField)
          }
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
        } else {
          const lastDrawingField = drawingFieldOrder[drawingFieldOrder.length - 1]
          const lastInput = document.querySelector(`input[name="${lastDrawingField}"]`)
          if (lastInput) {
            lastInput.focus()
            lastInput.select()
          }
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
        } else {
          const lastDrawingField = drawingFieldOrder[drawingFieldOrder.length - 1]
          const lastInput = document.querySelector(`input[name="${lastDrawingField}"]`)
          if (lastInput) {
            lastInput.focus()
            lastInput.select()
          }
        }
        break
      default:
        break
    }
  }

  const fetchWorkOrders = async () => {
    try {
      const response = await api.get(`${API_NATURAL.API_DRAWING_ENTRY_URL}/getworkorder/number`)
      if (response) {
        const data = response.data
        if (Array.isArray(data) && data.length > 0) {
          const formattedOptions = data.map((workOrder) => ({
            value: workOrder,
            label: workOrder,
          }))
          setWorkOrderOptions(formattedOptions)
          setFilteredWorkOrders(formattedOptions)
        } else {
          setWorkOrderOptions([])
          setFilteredWorkOrders([])
          toast.warning("No work orders found in database.")
        }
      } else {
        const errorText = await response.text()
        toast.error(`Failed to search work orders: ${response.status} - ${errorText}`)
      }
    } catch (error) {
      setWorkOrderOptions([])
      setFilteredWorkOrders([])
      toast.error(`Error fetching work orders: ${error.message}`)
    }
  }

  const fetchClients = async () => {
    try {
      const response = await api.get(`${API_NATURAL.API_DRAWING_ENTRY_URL2}api/ledgers`)
      if (response) {
        const data = response.data
        if (Array.isArray(data) && data.length > 0) {
          const formattedOptions = data.map((ledger) => ({
            value: ledger.ledgerName || ledger.name || `Client_${ledger.id}`,
            label: ledger.ledgerName || ledger.name || `Client ${ledger.id}`,
            clientData: ledger,
          }))
          setClientOptions(formattedOptions)
        } else {
          setClientOptions([])
          toast.warning("No clients found in database.")
        }
      } else {
        const errorText = await response.text()
        // toast.error(`Failed to search clients: ${response.status} - ${errorText}`)
      }
    } catch (error) {
      setClientOptions([])
       
    }
  }

  const fetchSectionCodes = async () => {
    try {
      const response = await api.get(`${API_NATURAL.API_DRAWING_ENTRY_URL}/service_code_entry/codes`)
      if (response) {
        const data = response.data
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
        toast.error("Failed to search section codes from server")
      }
    } catch (error) {
      setSectionCodeOptions([])
      toast.error(`Error fetching section codes: ${error.message}`)
    }
  }

  const fetchLineNumbers = async () => {
    try {
      const response = await api.get(`${API_NATURAL.API_DRAWING_ENTRY_URL}/getAllBitsLines/details`)
      if (response) {
        const data = response.data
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
        toast.error("Failed to search line numbers from server")
      }
    } catch (error) {
      setLineNumberOptions([])
      toast.error(`Error fetching line numbers: ${error.message}`)
    }
  }

 const checkMarkNoDuplicate = async (markNoToCheck) => {
  if (!markNoToCheck?.trim()) return false;

  try {
    const response = await api.get(
      `${API_NATURAL.API_DRAWING_ENTRY_URL}/searchBitsDrawingEntriesByMarkNo/details?markNo=${encodeURIComponent(markNoToCheck.trim())}`
    );

    const data = response.data || [];
    if (data.length === 0) return false;

    
    if (isEditMode && initialData?.length > 0) {
      const currentMarkIds = initialData.map(item => item.lineId || item.id).filter(Boolean);
      const foundInCurrent = data.some(existing => currentMarkIds.includes(existing.lineId || existing.id));
      if (foundInCurrent) return false; // same record → allowed
    }

    
    const existing = data[0];
    setDuplicateMarkNoData({
      drawingNo: existing.drawingNo || "N/A",
      buildingName: existing.attribute2V || "N/A",
      markWeight: existing.markWeight || "N/A",
      markQty: existing.markedQty || "N/A",
      createdDate: existing.createdDate || new Date().toLocaleDateString(),
    });

    return true;
  } catch (err) {
    console.error("Duplicate check failed:", err);
    toast.error("Failed to check duplicate Mark No");
    return false;
  }
};

  const fetchWorkOrderDetails = async (workOrder) => {
  try {
    const base64WorkOrder = btoa(workOrder)
    const response = await api.get(`${API_NATURAL.API_DRAWING_ENTRY_URL}/getworkorder/base64/${base64WorkOrder}`)
    await processWorkOrderData(response.data, workOrder)
    return
  } catch (error) {}

  try {
    const response = await api.post(`${API_NATURAL.API_DRAWING_ENTRY_URL}/getworkorder/number`, { workOrder })
    await processWorkOrderData(response.data, workOrder)
    return
  } catch (error) {}

  try {
    const encodedWorkOrder = encodeURIComponent(workOrder)
    const response = await api.get(`${API_NATURAL.API_DRAWING_ENTRY_URL}/getworkorder/number/${encodedWorkOrder}`)
    await processWorkOrderData(response.data, workOrder)
    return
  } catch (error) {}

  try {
    const searchTerm = workOrder.replace(/\//g, "_SLASH_").replace(/\\/g, "_BACKSLASH_")
    const response = await api.get(`${API_NATURAL.API_DRAWING_ENTRY_URL}/getworkorder/search/${searchTerm}`)
    await processWorkOrderData(response.data, workOrder)
    return
  } catch (error) {}

  toast.error(`Unable to auto-search details for work order: ${workOrder}. Please enter details manually.`)
  setDrawingEntryData((prev) => ({
    ...prev,
    workOrder: workOrder,
  }))
}

  const processWorkOrderData = async (data, workOrder) => {
    const orderId = data.orderId || data.order_id || data.id || null
    setDrawingEntryData((prev) => ({
      ...prev,
      orderId: orderId,
      department: data.department || "",
      workLocation: data.workLocation || data.work_location || "",
    }))
    if (orderId) {
      // toast.success(`Loaded details for work order ${workOrder} (Order ID: ${orderId})`);
    } else {
      toast.warning(`Work order ${workOrder} loaded but no Order ID found`)
    }
  }

  const fetchSectionCodeDetailsWithFormatting = async (sectionCode, rowId) => {
    try {
      const response = await api.get(`${API_NATURAL.API_DRAWING_ENTRY_URL}/service_code_entry/code/${sectionCode}`)
      if (response) {
        const data = response.data
        setBomEntryRows((prev) => 
          prev.map((row) => {
            if (String(row.id) === String(rowId)) {
              const updatedRow = {
                ...row,
                sectionName: data.name || "",
                secWeight: data.wgt ? Number.parseFloat(data.wgt).toFixed(3) : "",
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
        toast.error(`Failed to search details for section code ${sectionCode}`)
      }
    } catch (error) {
      toast.error(`Error fetching section code details: ${error.message}`)
    }
  }

  const handleSectionCodeSearch = (rowId, term) => {
    setSearchTerms((prev) => ({ ...prev, [rowId]: term }))
    if (!term) {
      setFilteredSectionCodes((prev) => ({ ...prev, [rowId]: sectionCodeOptions }))
    } else {
      const filtered = sectionCodeOptions.filter((option) => option.value.toLowerCase().includes(term.toLowerCase()))
      setFilteredSectionCodes((prev) => ({ ...prev, [rowId]: filtered }))
    }
  }

  const handleSectionCodeSelectWithFormatting = (rowId, sectionCode) => {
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
      fetchSectionCodeDetailsWithFormatting(sectionCode, rowId)
    }
    setTimeout(() => focusField(rowId, "width"), 100)
  }

  const handleWorkOrderSearch = (term) => {
    setSearchTerms((prev) => ({ ...prev, workOrder: term }))
    if (!term) {
      setFilteredWorkOrders(workOrderOptions)
    } else {
      const filtered = workOrderOptions.filter((option) => option.value.toLowerCase().includes(term.toLowerCase()))
      setFilteredWorkOrders(filtered)
    }
  }

  const handleWorkOrderSelect = (workOrder) => {
    handleDrawingEntryInputChange({ target: { name: "workOrder", value: workOrder } })
    setShowDropdowns((prev) => ({ ...prev, workOrder: false }))
    setSearchTerms((prev) => ({ ...prev, workOrder: "" }))
  }

  const toggleDropdown = (fieldId) => {
  setShowDropdowns((prev) => {
    const newState = { ...prev, [fieldId]: !prev[fieldId] }
    if (newState[fieldId]) {
      setTimeout(() => updateDropdownPosition(fieldId), 10)
      setFilteredSectionCodes((prev) => ({ ...prev, [fieldId]: sectionCodeOptions }))
      setSearchTerms((prev) => ({ ...prev, [fieldId]: "" }))
    }
    return newState
  })
}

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

     if (name === "markNo") {
    
    if (/^[a-zA-Z0-9\-\/._\s]*$/.test(value)) {
      setDrawingEntryData((prev) => ({ ...prev, [name]: value.toUpperCase() }));  
    }
   
    return;
  }
  
    setDrawingEntryData((prev) => {
      const updatedData = { ...prev, [name]: value }
      if (name === "workOrder" && value) {
        fetchWorkOrderDetails(value)
      }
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
          if (name === "width" || name === "length" || name === "itemQty") {
            const width = Number.parseFloat(name === "width" ? value : updatedRow.width) || 1000
            const length = Number.parseFloat(name === "length" ? value : updatedRow.length) || 0
            const itemQty = Number.parseFloat(name === "itemQty" ? value : updatedRow.itemQty) || 0
            const secWeight = Number.parseFloat(updatedRow.secWeight) || 0
            updatedRow.itemWeight = ((width / 1000) * (length / 1000) * secWeight).toFixed(3)
            updatedRow.totalItemWeight = (Number.parseFloat(updatedRow.itemWeight) * itemQty).toFixed(3)
          }
          return updatedRow
        }
        return row
      }),
    )
  }

  const handleAddBomRow = () => {
    setBomEntryRows((prev) => [...prev, createNewBomRow()])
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

 const uploadFileToBackend = async (file) => {
  try {
    const formData = new FormData()
    formData.append("file", file)

    const response = await api.post(`${API_NATURAL.API_DRAWING_ENTRY_URL}/uploadDrawingFile/details`, formData)

    // toast.success(`✅ File uploaded successfully: ${response.data.originalFileName}`)
    return response.data
  } catch (error) {
    toast.error(`Error uploading file: ${error.response?.data?.message || error.message}`)
    return null
  }
}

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
  const isDuplicate = await checkMarkNoDuplicate(drawingEntryData.markNo);
    if (isDuplicate) {
      setShowDuplicateMarkNoPopup(true);
      setLoading(false);  
      return;  
    }
    const isEditingExisting = initialData && initialData.length > 0
    if (isEditingExisting) {
     
      await proceedWithSaving(validBomRows)
      return
    }

    // === search parentLineId ===
    let parentLineId = null;
    if (drawingEntryData.orderId) {
      try {
        const allLinesResponse = await api.get(
          `${API_NATURAL.API_DRAWING_ENTRY_URL}/getAllBitsLines/details`
        );

        if (!allLinesResponse) {
          throw new Error(`Failed to search all PO lines: ${allLinesResponse.status}`);
        }

        const allLinesData = allLinesResponse.data;
        let allLines = Array.isArray(allLinesData) ? allLinesData : [];

        const orderIdStr = String(drawingEntryData.orderId).trim();
        let filteredLines = allLines.filter(line => 
          String(line.orderId).trim() === orderIdStr
        );

        if (filteredLines.length === 0) {
          toast.warn(`No PO lines found for orderId: ${orderIdStr}`);
        } else {
          const selectedServiceDesc = (filterData?.serviceDescription || "").trim().toUpperCase();

          const fabricationLines = filteredLines.filter(line => 
            (line.dataModule || "").trim().toUpperCase() === "FABRICATION"
          );

          if (fabricationLines.length === 0) {
            toast.warn(
              `Found ${filteredLines.length} PO lines for orderId ${orderIdStr}, but none are Fabrication!`
            );
          } else {
            let matchedLine = null;
            if (selectedServiceDesc) {
              matchedLine = fabricationLines.find(line => 
                (line.serviceDesc || "").trim().toUpperCase() === selectedServiceDesc
              );
            }

            if (!matchedLine) {
              matchedLine = fabricationLines[0];
               
            }

            if (matchedLine && matchedLine.lineId) {
              parentLineId = matchedLine.lineId;
            }
          }
        }

      } catch (err) {
        console.error("Error fetching parentLineId:", err);
        toast.error("Could not search PO lines: " + err.message);
      }
    } else {
      toast.info("No orderId → parentLineId remains null");
    }

    // Upload file if selected and get all file details
    let fileDetails = null;
    let fileUploadDate = drawingEntryData.attachedFileDate;
    if (selectedFile) {
      fileDetails = await uploadFileToBackend(selectedFile);
      if (fileDetails) {
        fileUploadDate = new Date().toISOString().split("T")[0];
      } else {
        throw new Error("File upload failed");
      }
    }

    // Build list of DTOs to save (one per BOM row)
    const entriesToSave = validBomRows.map((bomRow) => ({
  drawingNo: drawingEntryData.drawingNo || "",
  markNo: drawingEntryData.markNo || "",
  markedQty: markQty,
  totalMarkedWgt: Number.parseFloat(drawingEntryData.totalMarkWeight) || 0,
  sessionCode: bomRow?.sectionCode || "",
  sessionName: bomRow?.sectionName || "",
  sessionWeight: Number.parseFloat(bomRow?.secWeight) || 0,
  width: Number.parseFloat(bomRow?.width) || 1000,
  length: Number.parseFloat(bomRow?.length) || 0,
  itemQty: Number.parseFloat(bomRow?.itemQty) || 0,
  itemWeight: Number.parseFloat(bomRow?.itemWeight) || 0,
  totalItemWeight: Number.parseFloat(bomRow?.totalItemWeight) || 0,
  orderId: drawingEntryData.orderId,
  tenantId: "",
  createdBy: "",
  lastUpdatedBy: "",
  poLineReferenceId: drawingEntryData.lineNumber ? Number.parseInt(drawingEntryData.lineNumber, 10) : null,
  attribute1V: drawingEntryData.workOrder || "",
  attribute2V: drawingEntryData.plantLocation || "",
  attribute3V: drawingEntryData.department || "",
  attribute4V: drawingEntryData.workLocation || "",
  attribute5V: drawingEntryData.lineNumberDisplay || "",
  attribute1N: Number.parseFloat(bomRow?.itemNo) || null,
  drawingWeight: null,
  markWeight: Number.parseFloat(drawingEntryData.markWeight) || null,
  drawingReceivedDate: drawingEntryData.drawingReceivedDate || null,
  targetDate: drawingEntryData.targetDate || null,
  cuttingStage: "N",
  fitUpStage: "N",
  weldingStage: "N",
  finishingStage: "N",
  serviceDescAssigned: filterData?.serviceDescription || null,
  dataModuleAssigned: filterData?.dataModule || null,
  parentLineId: parentLineId,
  fileName: fileDetails ? fileDetails.fileName : drawingEntryData.attachedFileName || "",
  fileType: fileDetails ? fileDetails.fileType : "",
  attachedFileName: fileDetails ? fileDetails.originalFileName : "",
  attachedFilePath: fileDetails ? fileDetails.fullFilePath : "",
  fileUrl: fileDetails ? `${API_NATURAL.API_DRAWING_ENTRY_URL}/files/${fileDetails.fileName}` : "",
  fileUploadDate: fileUploadDate,  
}));

const response = await api.post(`${API_NATURAL.API_DRAWING_ENTRY_URL}/createBulkBitsDrawingEntries/details`, entriesToSave);

toast.success(`${entriesToSave.length} entries saved successfully!`);

setDrawingEntryData((prev) => ({
  ...prev,
  drawingNo: "",
  markNo: "",
  markQty: "",
  markWeight: "",
  totalMarkWeight: "",
  attachedFileName: "",
  attachedFileDate: "",
}));
setBomEntryRows([createNewBomRow()]);
setSelectedFile(null);
setIsImportedData(false);
setHasUnsavedImportedData(false);
onSaveSuccess();

  } catch (error) {
    console.error("Save error:", error)
    toast.error("Failed to save: " + error.message)
  } finally {
    setLoading(false)
  }
}

 const saveToBitsDrawingEntry = async (bomRow) => {
  try {
    const lineId = bomRow.id;
    let fileDetailsUpdate = {};
    if (selectedFile) {
      const newFileDetails = await uploadFileToBackend(selectedFile);
      if (!newFileDetails) throw new Error("File upload failed in edit");
      fileDetailsUpdate = {
        fileName: newFileDetails.fileName,
        fileType: newFileDetails.fileType,
        attachedFileName: newFileDetails.originalFileName,
        attachedFilePath: newFileDetails.fullFilePath,
        fileUrl: `${API_NATURAL.API_DRAWING_ENTRY_URL}/files/${newFileDetails.fileName}`,
      };
    } else {
      const existingEntry = initialData.find(e => e.lineId === lineId) || {};
      fileDetailsUpdate = {
        fileName: existingEntry.fileName,
        fileType: existingEntry.fileType,
        attachedFileName: existingEntry.attachedFileName,
        attachedFilePath: existingEntry.attachedFilePath,
        fileUrl: existingEntry.fileUrl,
      };
    }

    const dto = {
      drawingNo: drawingEntryData.drawingNo,
      markNo: drawingEntryData.markNo,
      markedQty: Number(drawingEntryData.markQty),
      totalMarkedWgt: Number(drawingEntryData.totalMarkWeight),
      sessionCode: bomRow.sectionCode,
      sessionName: bomRow.sectionName,
      sessionWeight: Number(bomRow.secWeight),
      width: Number(bomRow.width),
      length: Number(bomRow.length),
      itemQty: Number(bomRow.itemQty),
      itemWeight: Number(bomRow.itemWeight),
      totalItemWeight: Number(bomRow.totalItemWeight),
      orderId: drawingEntryData.orderId,
      poLineReferenceId: drawingEntryData.lineNumber ? Number(drawingEntryData.lineNumber) : null,
      attribute1V: drawingEntryData.workOrder,
      attribute2V: drawingEntryData.plantLocation,
      attribute3V: drawingEntryData.department,
      attribute4V: drawingEntryData.workLocation,
      attribute5V: drawingEntryData.lineNumberDisplay,
      attribute1N: Number(bomRow.itemNo),
      markWeight: Number(drawingEntryData.markWeight),
      drawingReceivedDate: drawingEntryData.drawingReceivedDate || null,
      targetDate: drawingEntryData.targetDate || null,
      serviceDescAssigned: serviceDesc,
      dataModuleAssigned: dataModule,
      parentLineId: initialData[0].parentLineId,   
      ...fileDetailsUpdate
    };

    const response = await api.put(`${API_NATURAL.API_DRAWING_ENTRY_URL}/updateBitsDrawingEntry/details?lineId=${lineId}`, dto);

    return response.data;
  } catch (error) {
    throw error;
  }
};

  const proceedWithSaving = async (validBomRows) => {
    let totalSavedEntries = 0
    for (const bomRow of validBomRows) {
      try {
        const savedEntries = await saveToBitsDrawingEntry(bomRow)
        const entriesCount = Array.isArray(savedEntries) ? savedEntries.length : 1
        totalSavedEntries += entriesCount
      } catch (error) {
        toast.error(`Failed to save BOM entry: ${error.message}`)
        return
      }
    }
    setDrawingEntryData({
      id: "drawing_entry_1",
      workOrder: drawingEntryData.workOrder,
      orderId: drawingEntryData.orderId,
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
      attachedFileName: "",  
      attachedFileDate: "",  
    })
    setBomEntryRows([createNewBomRow()])
    setSelectedFile(null) // Reset selected file
    setIsImportedData(false)
    setHasUnsavedImportedData(false)
    if (totalSavedEntries > 0) {
      showSuccessToast(
        `✅ ${totalSavedEntries} database record(s) successfully saved! Form has been cleared for next entry.`,
      )
      onSaveSuccess()
    }
  }




const handleDuplicateConfirm = async () => {
  setShowDuplicateMarkNoPopup(false);
  setDuplicateMarkNoData(null);
  setLoading(true);

  try {
    const currentWorkOrder = drawingEntryData.workOrder?.trim().toUpperCase();
    const markNoToCheck = drawingEntryData.markNo?.trim();

    if (!markNoToCheck || !currentWorkOrder) {
      toast.error("Mark No or Work Order missing");
      return;
    }

    const response = await api.get(
      `${API_NATURAL.API_DRAWING_ENTRY_URL}/searchBitsDrawingEntriesByMarkNo/details?markNo=${encodeURIComponent(markNoToCheck)}`
    );

    let existing = (response.data || []).filter(
      item => item.attribute1V?.trim().toUpperCase() === currentWorkOrder
    );

    if (existing.length === 0) {
      toast.info("No existing records found to update");
      resetFormAfterSave();
      return;
    }

    // Use values from first existing row (all should be same for qty/weight)
    const oldMarkedQty = Number(existing[0].markedQty || 0);
    const oldTotalMarkedWgt = Number(existing[0].totalMarkedWgt || 0);

    // New values being added
    const newMarkedQty = Number(drawingEntryData.markQty) || 0;
    const newMarkWeight = Number(drawingEntryData.markWeight) || 0;
    const newTotalMarkedWgt = newMarkWeight * newMarkedQty;

    // Grand totals after summing
    const grandMarkedQty = oldMarkedQty + newMarkedQty;
    const grandTotalMarkedWgt = oldTotalMarkedWgt + newTotalMarkedWgt;

    // Pick the newest record as base for other fields (drawingNo, dates, etc.)
    const sorted = [...existing].sort((a, b) =>
      new Date(b.creationDate || 0) - new Date(a.creationDate || 0)
    );
    const base = sorted[0];

    // Update EVERY existing row with the new grand totals
    for (const row of existing) {
      const updatedDto = {
        lineId: row.lineId,
        drawingNo: drawingEntryData.drawingNo || row.drawingNo || base.drawingNo || "",
        markNo: drawingEntryData.markNo || row.markNo || "",
        markedQty: grandMarkedQty,
        totalMarkedWgt: Number(grandTotalMarkedWgt.toFixed(4)),
        // Keep per-row specific fields unchanged
        sessionCode: row.sessionCode || "",
        sessionName: row.sessionName || "",
        sessionWeight: Number(row.sessionWeight || 0),
        width: Number(row.width || 1000),
        length: Number(row.length || 0),
        itemQty: Number(row.itemQty || 0),
        itemWeight: Number(row.itemWeight || 0),
        totalItemWeight: Number(row.totalItemWeight || 0),
        orderId: drawingEntryData.orderId || row.orderId,
        attribute1V: drawingEntryData.workOrder || row.attribute1V || "",
        attribute2V: drawingEntryData.plantLocation || row.attribute2V || "",
        attribute3V: drawingEntryData.department || row.attribute3V || "",
        attribute4V: drawingEntryData.workLocation || row.attribute4V || "",
        attribute5V: drawingEntryData.lineNumberDisplay || row.attribute5V || "",
        drawingReceivedDate: drawingEntryData.drawingReceivedDate || row.drawingReceivedDate || null,
        targetDate: drawingEntryData.targetDate || row.targetDate || null,
        poLineReferenceId: drawingEntryData.lineNumber ? Number(drawingEntryData.lineNumber) : row.poLineReferenceId || null,
        parentLineId: row.parentLineId,
        serviceDescAssigned: serviceDesc || row.serviceDescAssigned || null,
        dataModuleAssigned: dataModule || row.dataModuleAssigned || null,
        tenantId: row.tenantId || "DEFAULT",
        lastUpdatedBy: "system_merge",
      };

      // Handle file override if user attached a new file
      if (selectedFile) {
        const fileDetails = await uploadFileToBackend(selectedFile);
        if (fileDetails) {
          updatedDto.fileName = fileDetails.fileName;
          updatedDto.fileType = fileDetails.fileType;
          updatedDto.attachedFileName = fileDetails.originalFileName;
          updatedDto.attachedFilePath = fileDetails.fullFilePath;
          updatedDto.fileUrl = `${API_NATURAL.API_DRAWING_ENTRY_URL}/files/${fileDetails.fileName}`;
        }
      } else {
        // Keep existing file info
        updatedDto.fileName = row.fileName;
        updatedDto.fileType = row.fileType;
        updatedDto.attachedFileName = row.attachedFileName;
        updatedDto.attachedFilePath = row.attachedFilePath;
        updatedDto.fileUrl = row.fileUrl;
      }

      // Send update request
      await api.put(
        `${API_NATURAL.API_DRAWING_ENTRY_URL}/updateBitsDrawingEntry/details?lineId=${row.lineId}`,
        updatedDto
      );
    }

    // Success message
    toast.success(`Updated ${existing.length} existing entries with summed quantities (no new rows created)`);

    // Reset form cleanly
    resetFormAfterSave();

  } catch (error) {
    console.error("Merge failed:", error);
    toast.error("Failed to update: " + (error.response?.data?.message || error.message || "Unknown error"));
  } finally {
    setLoading(false);
  }
};



 const handleDuplicateCancel = () => {
  setShowDuplicateMarkNoPopup(false);
  setDuplicateMarkNoData(null);
  setLoading(false);  
};

  const handleRemoveBomRowClick = (rowId) => {
    if (bomEntryRows.length <= 1 && !initialData) {
      toast.warning("At least one BOM entry is required for new entries")
      return
    }
    setItemToDelete(rowId)
    setShowDeleteModal(true)
    document.body.classList.add("modal-open")
  }

  const handleDeleteConfirm = async () => {
  if (!itemToDelete) return
  if (typeof itemToDelete === "number") {
    try {
      await api.delete(
        `${API_NATURAL.API_DRAWING_ENTRY_URL}/deleteBitsDrawingEntry/details?lineId=${itemToDelete}`
      )
      toast.success("Record deleted from database successfully")
    } catch (error) {
      toast.error("Failed to delete record from database: " + (error.response?.data?.message || error.message))
      setShowDeleteModal(false)
      setItemToDelete(null)
      document.body.classList.remove("modal-open")
      return
    }
  }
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

  const handleDeleteCancel = () => {
    setShowDeleteModal(false)
    setItemToDelete(null)
    document.body.classList.remove("modal-open")
  }

  const EnhancedDropdownWithAutoOpen = ({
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
    const [highlightedIndex, setHighlightedIndex] = useState(-1)
    const optionsRef = useRef(null)

    useEffect(() => {
      if (showDropdowns[fieldId] && optionsRef.current) {
        const highlightedOption = optionsRef.current.querySelector(
          `.drAOenhancedDropdownOption:nth-child(${highlightedIndex + 1})`,
        )
        if (highlightedOption) {
          highlightedOption.scrollIntoView({ block: "nearest" })
        }
      }
    }, [highlightedIndex, showDropdowns, fieldId])

    const handleKeyDownDropdown = (e) => {
      if (!showDropdowns[fieldId]) return
      const availableOptions = filteredOptions || options
      if (e.key === "ArrowDown") {
        e.preventDefault()
        setHighlightedIndex((prev) => (prev < availableOptions.length - 1 ? prev + 1 : prev))
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setHighlightedIndex((prev) => (prev > -1 ? prev - 1 : -1))
      } else if (e.key === "Enter" && highlightedIndex >= 0) {
        e.preventDefault()
        onSelect(availableOptions[highlightedIndex].value)
      } else if (e.key === "Tab" || e.key === "ArrowRight") {
        if (highlightedIndex >= 0) {
          e.preventDefault()
          onSelect(availableOptions[highlightedIndex].value)
        } else {
          setShowDropdowns((prev) => ({ ...prev, [fieldId]: false }))
        }
      }
    }



     

    return (
      <div className="drAOenhancedDropdownContainer" onKeyDown={handleKeyDownDropdown}>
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
                id={`dropdown-search-${fieldId}`}
              />
            </div>
            <div className="drAOenhancedDropdownOptions" ref={optionsRef}>
              {(filteredOptions || options).map((option, index) => (
                <div
                  key={`${fieldId}_${option.value}_${index}`}
                  className={`drAOenhancedDropdownOption ${index === highlightedIndex ? "highlighted" : ""}`}
                  onClick={() => onSelect(option.value)}
                >
                  {option.label}
                </div>
              ))}
              
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="drAOelephantgi">
      <div className="selectedConfigContainer">
        <div className="selectedConfigHeader">SELECTED FILTERS:</div>
        <div className="selectedConfigItems">
          <div className="configItem">
            <span className="configLabel">WORK ORDER:</span>
            <span className="configValue">{drawingEntryData.workOrder || "N/A"}</span>
          </div>
          <div className="configItem">
            <span className="configLabel">DEPARTMENT:</span>
            <span className="configValue">{drawingEntryData.department || "N/A"}</span>
          </div>
          <div className="configItem">
            <span className="configLabel">WORK LOCATION:</span>
            <span className="configValue">{drawingEntryData.workLocation || "N/A"}</span>
          </div>

          <div className="configItem">
  <span className="configLabel">SERVICE DESC:</span>
  <span className="configValue">
    {serviceDesc}
  </span>
</div>

<div className="configItem">
  <span className="configLabel">DATA MODULE:</span>
  <span className="configValue" style={{ 
    fontWeight: "600", 
    color: dataModule !== "Fabrication" ? "#1e40af" : "#1e40af",
    backgroundColor: dataModule !== "Fabrication" ? "#dbeafe" : "#fee2e2",
    padding: "2px 8px",
    borderRadius: "4px"
  }}>
    {dataModule}
  </span>
</div>
          {hasUnsavedImportedData && (
            <div
              className="configItem"
              style={{
                backgroundColor: "#fff3cd",
                border: "1px solid #ffeaa7",
                borderRadius: "4px",
                padding: "4px 8px",
              }}
            >
              <span className="configLabel" style={{ color: "#856404", fontWeight: "bold" }}>
                STATUS:
              </span>
              <span className="configValue" style={{ color: "#856404", fontWeight: "bold" }}>
                📋 Imported Data (Click Save to Store)
              </span>
            </div>
          )}
        </div>
        <button
          className="backToDrawingEntryButton"
          onClick={onBackToSearch}
          title={isEditMode ? "Back to Search Results" : "Back to Filter Options"}
        >
          <FaArrowLeft className="backToDrawingEntryIcon" />
          {isEditMode ? "Back to Search" : "Back to Wrapper"}
        </button>
      </div>
      <div className="drAOliongi">
        <div className="drAOtigergi">
          <h3>New Drawing Entry</h3>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            className="drAOgiraffeги drAOsaveBtngi"
            onClick={() => setShowImportModal(true)}
            onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-2px)")}
            onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
          >
            <CiImport className="drAOrefreshIcongi" />
            <span>Import</span>
          </button>

          <button
            className="drAOgiraffeги drAOsaveBtngi"
            onClick={() => setShowAttachmentModal(true)}
            onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-2px)")}
            onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
            title="Attach PDF file to drawing"
          >
            <FaPaperclip className="drAOrefreshIcongi" />
            <span>Attach</span>
          </button>

          {/* Show attached file status */}
         {selectedFile && (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: "10px",
      padding: "8px 14px",
      backgroundColor: "#d4edda",
      border: "1px solid #c3e6cb",
      borderRadius: "8px",
      fontSize: "14px",
      color: "#155724",
      position: "relative",
      boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    }}
  >
    <FaPaperclip size={16} />
    <span style={{ fontWeight: "500" }}>{selectedFile.name}</span>

    {/* Cancel Button */}
    <button
      type="button"
      onClick={() => {
        setSelectedFile(null)
        setDrawingEntryData((prev) => ({
          ...prev,
          attachedFileName: "",
          attachedFileDate: "",
        }))
        toast.info(`File "${selectedFile.name}" removed`)
      }}
      style={{
        marginLeft: "10px",
        background: "transparent",
        border: "none",
        color: "#dc3545",
        fontSize: "18px",
        fontWeight: "bold",
        cursor: "pointer",
        width: "24px",
        height: "24px",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transition: "all 0.2s",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#f8d7da")}
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
      title="Remove attached file"
    >
      ×
    </button>
  </div>
)}

          <button
            className="drAOgiraffeги drAOsaveBtngi"
            onClick={handleExport}
          >
            <BiExport className="drAOrefreshIcongi" />
            Export
          </button>

          <button
            className={`drAOgiraffeги drAOsaveBtngi ${hasUnsavedImportedData ? "pulse-animation" : ""}`}
            onClick={handleSaveAll}
            disabled={loading}
            style={{
              backgroundColor: hasUnsavedImportedData ? "#28a745" : "",
              boxShadow: hasUnsavedImportedData ? "0 0 15px rgba(40, 167, 69, 0.6)" : "",
              border: hasUnsavedImportedData ? "2px solid #28a745" : "",
            }}
          >
            {loading ? (
              <>
                <AiOutlineLoading3Quarters className="drAOspinIcongi" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <MdSave className="drAOrefreshIcongi" />
                <span>{hasUnsavedImportedData ? "Save" : "Save"}</span>
              </>
            )}
          </button>
          <button
            className="drAOrefMarkNoBtngi" onClick={() => setShowRefMarkNoModal(true)} disabled={loading}>
            <span>Ref Mark No</span>
          </button>
        </div>
      </div>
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
            <div className="drAOcougargi">Saving data to database...</div>
          </div>
        )}
        <div className="drAOtableWrappergi">
          <table className="drAOlynxgi">
            <thead>
              <tr>
                <th>Order #</th>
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
              <tr className="drAObeargi">
                <td>
                  <div className="drAOwolfgi">
                    <IoMdOpen />
                  </div>
                </td>
                <td>
  <input
    type="text"
    name="plantLocation"
    value={drawingEntryData.plantLocation}
    onChange={(e) => handleDrawingEntryInputChange(e)}
    onKeyDown={(e) => handleKeyDownDrawingEntry(e, "plantLocation")}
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
                    onKeyDown={(e) => handleKeyDownDrawingEntry(e, "drawingNo")}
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
                    onKeyDown={(e) => handleKeyDownDrawingEntry(e, "drawingReceivedDate")}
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
                    onKeyDown={(e) => handleKeyDownDrawingEntry(e, "targetDate")}
                    className="drAOfoxgi"
                    placeholder="Target Date"
                  />
                </td>
               <td>
  <input
    type="text"
    name="markNo"
    value={drawingEntryData.markNo || ""}
    onChange={handleDrawingEntryInputChange}
    onKeyDown={(e) => handleKeyDownDrawingEntry(e, "markNo")}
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
                    onKeyDown={(e) => {
                      if (e.key === "-" || e.key === "e") e.preventDefault()
                      handleKeyDownDrawingEntry(e, "markQty")
                    }}
                    className="drAOfoxgi"
                    placeholder="Mark Qty"
                    required
                    onKeyPress={(e) => {
                      if (e.key === "-" || e.key === "e") e.preventDefault()
                    }}
                    min="0"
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

      <div className="drAOzebragi">
        <div className="drAOhippogi">
          <div className="drAOrhinogi">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
              <h4 style={{ margin: 0, fontSize: "18px", fontWeight: "600", color: "black" }}>BOM ENTRY</h4>
            </div>
          </div>
        </div>
      </div>

      <div className="drAOtableWrappergi">
        <table className="drAOlynxgi">
          <thead>
            <tr>
              <th style={{ width: "10%" }}>Item No</th>
              <th style={{ width: "15%" }}>Section Code</th>
              <th style={{ width: "15%" }}>Section Name</th>
              <th style={{ width: "10%" }}>Width</th>
              <th style={{ width: "10%" }}>Length</th>
              <th style={{ width: "10%" }}>Section Weight</th>
              <th style={{ width: "10%" }}>Item Weight</th>
              <th style={{ width: "10%" }}>Item Qty</th>
              <th style={{ width: "10%" }}>Total Item Weight</th>
              <th style={{ width: "10%" }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {bomEntryRows.map((row) => (
              <tr key={row.id} className="drAObeargi">
                <td>
                  <input
                    type="text"
                    name="itemNo"
                    value={row.itemNo}
                    onChange={(e) => {
                      if (/^[0-9]*$/.test(e.target.value)) {
                        handleBomInputChange(row.id, e)
                      }
                    }}
                    onKeyDown={(e) => handleKeyDownWithAutoOpen(e, row.id, "itemNo")}
                    className="drAOfoxgi"
                    placeholder="Item No"
                    ref={(el) => (inputRefs.current[`${row.id}_itemNo`] = el)}
                  />
                </td>
                <td>
                  <EnhancedDropdownWithAutoOpen
                    fieldId={row.id}
                    value={row.sectionCode}
                    placeholder="Select Section Code"
                    options={sectionCodeOptions}
                    filteredOptions={filteredSectionCodes[row.id] || sectionCodeOptions}
                    onSelect={(value) => handleSectionCodeSelectWithFormatting(row.id, value)}
                    onSearch={(term) => handleSectionCodeSearch(row.id, term)}
                    searchPlaceholder="Search section code..."
                  />
                </td>
                <td>
                  <input
                    type="text"
                    name="sectionName"
                    value={row.sectionName}
                    className="drAOfoxgi readonly"
                    placeholder="Section Name"
                    readOnly
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="0.01"
                    name="width"
                    value={row.width}
                    onChange={(e) => {
                      if (e.target.value === "" || Number(e.target.value) >= 0) {
                        handleBomInputChange(row.id, e)
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "-" || e.key === "e") e.preventDefault()
                      handleKeyDownWithAutoOpen(e, row.id, "width")
                    }}
                    className="drAOfoxgi"
                    placeholder="Width"
                    ref={(el) => (inputRefs.current[`${row.id}_width`] = el)}
                    min="0"
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="0.01"
                    name="length"
                    value={row.length}
                    onChange={(e) => {
                      if (e.target.value === "" || Number(e.target.value) >= 0) {
                        handleBomInputChange(row.id, e)
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "-" || e.key === "e") e.preventDefault()
                      handleKeyDownWithAutoOpen(e, row.id, "length")
                    }}
                    className="drAOfoxgi"
                    placeholder="Length"
                    ref={(el) => (inputRefs.current[`${row.id}_length`] = el)}
                    min="0"
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="0.001"
                    name="secWeight"
                    value={row.secWeight}
                    className="drAOfoxgi readonly"
                    placeholder="Section Weight"
                    readOnly
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="0.001"
                    name="itemWeight"
                    value={row.itemWeight}
                    className="drAOfoxgi readonly"
                    placeholder="Item Weight"
                    readOnly
                  />
                </td>
                <td>
                  <input
                    type="number"
                    name="itemQty"
                    value={row.itemQty}
                    onChange={(e) => {
                      if (e.target.value === "" || Number(e.target.value) >= 0) {
                        handleBomInputChange(row.id, e)
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "-" || e.key === "e") e.preventDefault()
                      handleKeyDownWithAutoOpen(e, row.id, "itemQty")
                    }}
                    className="drAOfoxgi"
                    placeholder="Item Qty"
                    ref={(el) => (inputRefs.current[`${row.id}_itemQty`] = el)}
                    min="0"
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="0.001"
                    name="totalItemWeight"
                    value={row.totalItemWeight}
                    className="drAOfoxgi readonly"
                    placeholder="Total Item Weight"
                    readOnly
                  />
                </td>
                <td>
                  <button
                    className="drAOdeleteRowBtngi"
                    onClick={() => handleRemoveBomRowClick(row.id)}
                    title="Delete BOM Entry"
                    disabled={loading}
                  >
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showDeleteModal && (
        <DeleteConfirm
          isOpen={showDeleteModal}
          onClose={handleDeleteCancel}
          onConfirm={handleDeleteConfirm}
          message="Are you sure you want to delete this BOM entry?"
        />
      )}

     {showDuplicateMarkNoPopup && duplicateMarkNoData && (
  <DuplicateMarkNo
    isOpen={showDuplicateMarkNoPopup}
    onCancel={handleDuplicateCancel}         
    onConfirm={handleDuplicateConfirm}       
    markNo={drawingEntryData.markNo}         
    existingData={duplicateMarkNoData}       
  />
)}
      {showImportModal && (
        <ImportExcel isOpen={showImportModal} onClose={() => setShowImportModal(false)} onImport={handleImportData} />
      )}

      {showAttachmentModal && (
        <Attachmentdrawingfileimport
          isOpen={showAttachmentModal}
          onClose={() => setShowAttachmentModal(false)}
          onAttach={handleAttachFile}
        />
      )}

      {showRefMarkNoModal && (
        <RefMarkNo
          isOpen={showRefMarkNoModal}
          onClose={() => setShowRefMarkNoModal(false)}
          onConfirm={handleRefMarkNoConfirm}
        />
      )}
    </div>
  )
}

export default DrawingEntry;