import { useMemo } from "react"
import { toast } from "react-toastify"
import { FABRICATION_STAGES, calculateItemWeight, savePersistedData, STORAGE_KEYS } from "../zdeletedcodescomponent/usefabricatedapi"

const FabricationMoving = ({filteredData, setFilteredData, setTableData, fabricationStages, setFabricationStages, 
remarksValues, setRemarksValues, selectedFiltersDisplay, setSelectedFiltersDisplay, editingMarkQty, 
setEditingMarkQty, editMarkQtyValue, setEditMarkQtyValue, savingMarkQty, setSavingMarkQty, baselineMarkQty, 
selectAllStages, setSelectAllStages, serviceCodes, filteredServiceCodes, setFilteredServiceCodes, 
showSectionCodeDropdown, setShowSectionCodeDropdown, editingRow, setEditingRow, editFormData, setEditFormData, 
sectionCodeSearch, setSectionCodeSearch, selectedWorkOrder, selectedPlantLocation, selectedDrawingNo, 
selectedMarkNo, loading, handleDeleteClick, inputRefs

}) => {
  const isQtyInvalid = useMemo(() => {
    if (!editingMarkQty) return false
    const cur = Number.parseFloat(editMarkQtyValue) || 0
    const base = baselineMarkQty != null ? Number.parseFloat(baselineMarkQty) : null
    if (isNaN(cur) || base == null) return false
    return cur > base
  }, [editingMarkQty, editMarkQtyValue, baselineMarkQty])

  const calculateLiveMarkWgt = () => {
    let total = 0
    filteredData.forEach((row) => {
      if (editingRow === row.lineId && editFormData.totalItemWeight) {
        total += Number.parseFloat(editFormData.totalItemWeight) || 0
      } else {
        total += Number.parseFloat(row.totalItemWeight) || 0
      }
    })
    return total
  }

  const updateLiveCalculations = () => {
    const markWgt = calculateLiveMarkWgt()
    const markQty = selectedFiltersDisplay.markQty || 0
    setSelectedFiltersDisplay((prev) => ({ ...prev, markWgt, totalMarkWeight: markWgt * markQty }))
  }

  const handleInputChange = (lineId, field, value) => {
    setTableData((prev) => prev.map((row) => (row.lineId === lineId ? { ...row, [field]: value } : row)))
    setFilteredData((prev) => prev.map((row) => (row.lineId === lineId ? { ...row, [field]: value } : row)))
    if (["width", "length", "sessionWeight", "itemQty"].includes(field)) {
      const row = filteredData.find((r) => r.lineId === lineId)
      if (row) {
        const calculations = calculateItemWeight(
          field === "width" ? value : row.width,
          field === "length" ? value : row.length,
          field === "sessionWeight" ? value : row.sessionWeight,
          field === "itemQty" ? value : row.itemQty,
        )
        setTableData((prev) => prev.map((r) => (r.lineId === lineId ? { ...r, ...calculations } : r)))
        setFilteredData((prev) => prev.map((r) => (r.lineId === lineId ? { ...r, ...calculations } : r)))
      }
    }
    setTimeout(updateLiveCalculations, 100)
  }

  const handleEditMarkQty = () => {
    setEditingMarkQty(true)
    setEditMarkQtyValue(String(selectedFiltersDisplay.markQty || ""))
  }

  const handleSaveMarkQty = async () => {
    if (isQtyInvalid) return
    if (!editMarkQtyValue || editMarkQtyValue.trim() === "") {
      toast.warning("Please enter a valid Mark Qty value")
      return
    }
    const newMarkQty = Number.parseFloat(editMarkQtyValue)
    if (isNaN(newMarkQty) || newMarkQty <= 0) {
      toast.warning("Please enter a valid positive number for Mark Qty")
      return
    }
    try {
      setSavingMarkQty(true)
      const updatedMarkWgt = calculateLiveMarkWgt()
      const newTotalMarkWeight = updatedMarkWgt * newMarkQty
      setSelectedFiltersDisplay((prev) => ({
        ...prev,
        markQty: newMarkQty,
        markWgt: updatedMarkWgt,
        totalMarkWeight: newTotalMarkWeight,
        remainingQty: newMarkQty,
      }))
      setFilteredData((prev) =>
        prev.map((row) => ({ ...row, markedQty: newMarkQty, totalMarkedWgt: newTotalMarkWeight })),
      )
      setTableData((prev) => prev.map((row) => ({ ...row, markedQty: newMarkQty, totalMarkedWgt: newTotalMarkWeight })))
      setEditingMarkQty(false)
      setEditMarkQtyValue("")
      toast.success("Mark Qty updated locally! Click 'Submit' to save to database.")
    } catch (e) {
      toast.error("Error updating Mark Qty: " + e.message)
    } finally {
      setSavingMarkQty(false)
    }
  }

  const handleCancelEditMarkQty = () => {
    setEditingMarkQty(false)
    setEditMarkQtyValue("")
  }

  const handleStageChange = (lineId, stage, checked) => {
    setFabricationStages((prev) => {
      const current = prev[lineId] || { cutting: false, fitUp: false, welding: false, finishing: false }
      const idx = FABRICATION_STAGES.indexOf(stage)
      const next = { ...current }
      if (checked) {
        for (let i = 0; i <= idx; i++) next[FABRICATION_STAGES[i]] = true
      } else {
        for (let i = idx; i < FABRICATION_STAGES.length; i++) next[FABRICATION_STAGES[i]] = false
      }
      const updated = { ...prev, [lineId]: next }
      savePersistedData(
        STORAGE_KEYS.FABRICATION_STAGES,
        updated,
        selectedWorkOrder,
        selectedPlantLocation,
        selectedDrawingNo,
        selectedMarkNo,
      )
      return updated
    })
  }

  const handleHeaderStageChange = (stage, checked) => {
    const idx = FABRICATION_STAGES.indexOf(stage)
    const nextAll = { ...selectAllStages }
    nextAll[stage] = checked
    if (checked) for (let i = 0; i <= idx; i++) nextAll[FABRICATION_STAGES[i]] = true
    else for (let i = idx; i < FABRICATION_STAGES.length; i++) nextAll[FABRICATION_STAGES[i]] = false
    setSelectAllStages(nextAll)
    setFabricationStages((prev) => {
      const updated = { ...prev }
      filteredData.forEach((row) => {
        const current = updated[row.lineId] || { cutting: false, fitUp: false, welding: false, finishing: false }
        const rowNext = { ...current }
        if (checked) for (let i = 0; i <= idx; i++) rowNext[FABRICATION_STAGES[i]] = true
        else for (let i = idx; i < FABRICATION_STAGES.length; i++) rowNext[FABRICATION_STAGES[i]] = false
        updated[row.lineId] = rowNext
      })
      savePersistedData(
        STORAGE_KEYS.FABRICATION_STAGES,
        updated,
        selectedWorkOrder,
        selectedPlantLocation,
        selectedDrawingNo,
        selectedMarkNo,
      )
      return updated
    })
  }

  const updateRemarks = (lineId, remarks) => {
    const newRemarks = { ...remarksValues, [lineId]: remarks }
    setRemarksValues(newRemarks)
    savePersistedData(
      STORAGE_KEYS.REMARKS,
      newRemarks,
      selectedWorkOrder,
      selectedPlantLocation,
      selectedDrawingNo,
      selectedMarkNo,
    )
  }

  const handleSectionCodeSearch = (searchTerm) => {
    setSectionCodeSearch(searchTerm)
    if (!searchTerm) setFilteredServiceCodes(serviceCodes)
    else {
      const filtered = serviceCodes.filter(
        (s) =>
          s.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.name?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
      setFilteredServiceCodes(filtered)
    }
  }

  const handleSectionCodeSelectForRow = (selectedService, lineId) => {
    const row = filteredData.find((r) => r.lineId === lineId)
    if (!row) return
    const previousSectionName = row.sessionName || ""
    const updated = {
      sessionCode: selectedService.code,
      sessionName: selectedService.name,
      sessionWeight: selectedService.wgt || 0,
    }
    const width = Number.parseFloat(row.width) || 1000
    const length = Number.parseFloat(row.length) || 0
    const sectionWeight = Number.parseFloat(selectedService.wgt) || 0
    const itemQty = Number.parseFloat(row.itemQty) || 0
    if (width > 0 && length > 0 && sectionWeight > 0) {
      const itemWeight = (width / 1000) * (length / 1000) * sectionWeight
      const totalItemWeight = itemWeight * itemQty
      updated.itemWeight = itemWeight.toFixed(3)
      updated.totalItemWeight = totalItemWeight.toFixed(3)
    }
    setTableData((prev) => prev.map((r) => (r.lineId === lineId ? { ...r, ...updated } : r)))
    setFilteredData((prev) => prev.map((r) => (r.lineId === lineId ? { ...r, ...updated } : r)))
    if (previousSectionName && previousSectionName !== selectedService.name) {
      const newRemarks = { ...remarksValues, [lineId]: previousSectionName }
      setRemarksValues(newRemarks)
      savePersistedData(
        "fabrication_remarks",
        newRemarks,
        selectedWorkOrder,
        selectedPlantLocation,
        selectedDrawingNo,
        selectedMarkNo,
      )
    }
    setShowSectionCodeDropdown(false)
    setSectionCodeSearch("")
    setTimeout(updateLiveCalculations, 100)
  }

  const handleKeyDown = (e, rowIndex, colIndex) => {
    const totalRows = filteredData.length
    const totalCols = 9 // EDITABLE_COLUMNS.length
    const focusCell = (rowIdx, colIdx) => {
      const cellKey = `${rowIdx}_${colIdx}`
      const inputRef = inputRefs.current[cellKey]
      if (inputRef) inputRef.focus()
    }
    switch (e.key) {
      case "ArrowRight":
      case "Tab":
        e.preventDefault()
        {
          const nextCol = colIndex < totalCols - 1 ? colIndex + 1 : 0
          const nextRow = nextCol === 0 ? (rowIndex < totalRows - 1 ? rowIndex + 1 : 0) : rowIndex
          focusCell(nextRow, colIndex)
        }
        break
      case "ArrowLeft":
        e.preventDefault()
        {
          const prevCol = colIndex > 0 ? colIndex - 1 : totalCols - 1
          const prevRow = prevCol === totalCols - 1 ? (rowIndex > 0 ? rowIndex - 1 : totalRows - 1) : rowIndex
          focusCell(prevRow, colIndex)
        }
        break
      case "ArrowUp":
        e.preventDefault()
        {
          const upRow = rowIndex > 0 ? rowIndex - 1 : totalRows - 1
          focusCell(upRow, colIndex)
        }
        break
      case "ArrowDown":
        e.preventDefault()
        {
          const downRow = rowIndex < totalRows - 1 ? rowIndex + 1 : 0
          focusCell(downRow, colIndex)
        }
        break
      case "Enter":
        e.preventDefault()
        {
          const enterNextRow = rowIndex < totalRows - 1 ? rowIndex + 1 : 0
          focusCell(enterNextRow, colIndex)
        }
        break
    }
  }

  return {
    isQtyInvalid,
    calculateLiveMarkWgt,
    updateLiveCalculations,
    handleInputChange,
    handleEditMarkQty,
    handleSaveMarkQty,
    handleCancelEditMarkQty,
    handleStageChange,
    handleHeaderStageChange,
    updateRemarks,
    handleSectionCodeSearch,
    handleSectionCodeSelectForRow,
    handleKeyDown,
  }
}

export default FabricationMoving;













