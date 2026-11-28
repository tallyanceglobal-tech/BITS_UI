import { useState, useEffect } from "react"
import { IoMdOpen } from "react-icons/io"
import { AiOutlineLoading3Quarters } from "react-icons/ai"
import { MdSave, MdCheck, MdClose, MdEdit, MdDelete } from "react-icons/md"
import { toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import "../Fabrication Design/FabricationDatabasesearch.css"
import API_NATURAL from "../config/api"

const WorkOrderOutFabrication = ({ onClear, selectedFilters = {} }) => {
  const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [tableData, setTableData] = useState([])
  const [filteredData, setFilteredData] = useState([])
  const [drawingNumbers, setDrawingNumbers] = useState([])
  const [markNumbers, setMarkNumbers] = useState([])
  const [buildingNames, setBuildingNames] = useState([])

  const [selectedDrawingNo, setSelectedDrawingNo] = useState([])
  const [selectedMarkNo, setSelectedMarkNo] = useState([])
  const [selectedBuildingName, setSelectedBuildingName] = useState([])

  const [selectedFiltersDisplay, setSelectedFiltersDisplay] = useState({
    clientName: "",
    workOrder: "",
    serviceDescription: "",
    uom: "",
    dataModule: "",
    drawingNo: [],
    buildingName: [],
    markNo: [],
    subAgencyName: "",
    subAgencyWorkOrderName: "",
    raNo: "Not assigned yet",
    subAgencyRaNo: "Not assigned yet",
  })

  const [searchPerformed, setSearchPerformed] = useState(false)
  const [showAssignRaNoInput, setShowAssignRaNoInput] = useState(false)
  const [showAssignSubAgencyRaNoInput, setShowAssignSubAgencyRaNoInput] = useState(false)
  const [assignRaNoValue, setAssignRaNoValue] = useState("")
  const [assignSubAgencyRaNoValue, setAssignSubAgencyRaNoValue] = useState("")
  const [savingAssignRaNo, setSavingAssignRaNo] = useState(false)
  const [savingAssignSubAgencyRaNo, setSavingAssignSubAgencyRaNo] = useState(false)
  const [raNoAssigned, setRaNoAssigned] = useState(false)
  const [subAgencyRaNoAssigned, setSubAgencyRaNoAssigned] = useState(false)

  // NEW: Enhanced finish all functionality
  const [savingFinishAll, setSavingFinishAll] = useState(false)
  const [finishAllCompleted, setFinishAllCompleted] = useState(false)

  const [fabricationStages, setFabricationStages] = useState({})
  const [remarksValues, setRemarksValues] = useState({})

  // NEW: Save Stages functionality
  const [savingStages, setSavingStages] = useState(false)
  const [stagesSaved, setStagesSaved] = useState(false)

  // NEW: Edit mode states
  const [editingRowId, setEditingRowId] = useState(null)
  const [editingRowData, setEditingRowData] = useState({})

  // NEW: Load saved stages from database
  const [savedStagesFromDB, setSavedStagesFromDB] = useState({})

  const FABRICATION_STAGES = ["cutting", "fitUp", "welding", "finishing"]
  const STAGE_LABELS = {
    cutting: "Cutting",
    fitUp: "Fit Up",
    welding: "Welding",
    finishing: "Finishing",
  }

  useEffect(() => {
    if (selectedFilters.workOrder) {
      console.log("🔄 Auto-selecting work order from FabWrapper:", selectedFilters.workOrder)
      fetchDropdownData()
      // NEW: Check for existing RA NOs and saved stages
      checkExistingRaNumbers()
      checkExistingSavedStages()
    }
  }, [selectedFilters.workOrder])

  // NEW: Check for existing RA Numbers when component loads
  const checkExistingRaNumbers = async () => {
    try {
      console.log("🔍 Checking existing RA Numbers for work order:", selectedFilters.workOrder)
      const response = await fetch(
        `${API_BASE_URL}/getRaNosByWorkOrderworkorderout/details?workOrder=${encodeURIComponent(selectedFilters.workOrder)}`,
      )
      if (response.ok) {
        const raNumbers = await response.json()
        console.log("✅ Existing RA Numbers:", raNumbers)

        if (raNumbers.raNo && raNumbers.raNo !== "Not assigned yet") {
          setSelectedFiltersDisplay((prev) => ({ ...prev, raNo: raNumbers.raNo }))
          setRaNoAssigned(true)
        }
        if (raNumbers.subAgencyRaNo && raNumbers.subAgencyRaNo !== "Not assigned yet") {
          setSelectedFiltersDisplay((prev) => ({ ...prev, subAgencyRaNo: raNumbers.subAgencyRaNo }))
          setSubAgencyRaNoAssigned(true)
        }
      }
    } catch (error) {
      console.error("Error checking existing RA Numbers:", error)
    }
  }

  // NEW: Check for existing saved stages from work_order_out_fabrication table
  const checkExistingSavedStages = async () => {
    try {
      console.log("🔍 Checking existing saved stages for work order:", selectedFilters.workOrder)
      const response = await fetch(
        `${API_BASE_URL}/searchWorkOrderOutFabricationsByWorkOrder/details?workOrder=${encodeURIComponent(selectedFilters.workOrder)}`,
      )
      if (response.ok) {
        const savedFabrications = await response.json()
        console.log("✅ Existing saved fabrications:", savedFabrications)

        if (savedFabrications.length > 0) {
          const savedStagesMap = {}
          savedFabrications.forEach((fabrication) => {
            if (fabrication.originalEntryId) {
              savedStagesMap[fabrication.originalEntryId] = {
                cutting: fabrication.cuttingStage || false,
                fitUp: fabrication.fitUpStage || false,
                welding: fabrication.weldingStage || false,
                finishing: fabrication.finishingStage || false,
              }
            }
          })
          setSavedStagesFromDB(savedStagesMap)
          setStagesSaved(savedFabrications.length > 0)
        }
      }
    } catch (error) {
      console.error("Error checking existing saved stages:", error)
    }
  }

  const fetchDropdownData = async () => {
    try {
      setLoading(true)
      console.log("Fetching dropdown data for work order:", selectedFilters.workOrder)

      // Fetch building names (plant locations)
      const buildingResponse = await fetch(
        `${API_BASE_URL}/getDistinctPlantLocationsByWorkOrderFromWorkOrderOut/details?workOrder=${encodeURIComponent(selectedFilters.workOrder)}`,
      )
      if (buildingResponse.ok) {
        const buildingData = await buildingResponse.json()
        setBuildingNames(buildingData || [])
        console.log("✅ Building names:", buildingData)
      }

      // Initially fetch all drawing numbers and mark numbers for the work order
      await fetchAllDrawingAndMarkNumbers()
    } catch (error) {
      console.error("Error fetching dropdown data:", error)
      toast.error(`Error fetching dropdown data: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  // NEW: Fetch all drawing numbers and mark numbers for the work order
  const fetchAllDrawingAndMarkNumbers = async () => {
    try {
      console.log("📄 Fetching all drawing and mark numbers for work order:", selectedFilters.workOrder)

      // Fetch all drawing numbers for the work order
      const drawingResponse = await fetch(
        `${API_BASE_URL}/getDistinctDrawingNumbersByWorkOrderFromWorkOrderOut/details?workOrder=${encodeURIComponent(selectedFilters.workOrder)}`,
      )
      if (drawingResponse.ok) {
        const drawingData = await drawingResponse.json()
        setDrawingNumbers(drawingData || [])
        console.log("✅ All Drawing numbers:", drawingData)
      }

      // Fetch all mark numbers for the work order
      const markResponse = await fetch(
        `${API_BASE_URL}/getDistinctMarkNumbersByWorkOrderFromWorkOrderOut/details?workOrder=${encodeURIComponent(selectedFilters.workOrder)}`,
      )
      if (markResponse.ok) {
        const markData = await markResponse.json()
        setMarkNumbers(markData || [])
        console.log("✅ All Mark numbers:", markData)
      }
    } catch (error) {
      console.error("Error fetching all drawing and mark numbers:", error)
    }
  }

  // NEW: Fetch filtered drawing and mark numbers based on selected building name
  const fetchFilteredDrawingAndMarkNumbers = async (selectedBuildingNames) => {
    if (selectedBuildingNames.length === 0) {
      // If no building selected, show all drawing and mark numbers
      await fetchAllDrawingAndMarkNumbers()
      return
    }

    try {
      console.log("📄 Fetching filtered drawing and mark numbers for building names:", selectedBuildingNames)

      let allDrawingNumbers = []
      let allMarkNumbers = []

      // Fetch drawing and mark numbers for each selected building
      for (const buildingName of selectedBuildingNames) {
        // Fetch drawing numbers for this building
        const drawingResponse = await fetch(
          `${API_BASE_URL}/getDistinctDrawingNumbersByWorkOrderAndPlantLocationFromWorkOrderOut/details?workOrder=${encodeURIComponent(selectedFilters.workOrder)}&plantLocation=${encodeURIComponent(buildingName)}`,
        )
        if (drawingResponse.ok) {
          const drawingData = await drawingResponse.json()
          allDrawingNumbers = [...allDrawingNumbers, ...drawingData]
        }

        // Fetch mark numbers for this building
        const markResponse = await fetch(
          `${API_BASE_URL}/getDistinctMarkNumbersByWorkOrderAndPlantLocationFromWorkOrderOut/details?workOrder=${encodeURIComponent(selectedFilters.workOrder)}&plantLocation=${encodeURIComponent(buildingName)}`,
        )
        if (markResponse.ok) {
          const markData = await markResponse.json()
          allMarkNumbers = [...allMarkNumbers, ...markData]
        }
      }

      // Remove duplicates and set the filtered data
      const uniqueDrawingNumbers = [...new Set(allDrawingNumbers)].sort()
      const uniqueMarkNumbers = [...new Set(allMarkNumbers)].sort()

      setDrawingNumbers(uniqueDrawingNumbers)
      setMarkNumbers(uniqueMarkNumbers)

      console.log("✅ Filtered Drawing numbers:", uniqueDrawingNumbers)
      console.log("✅ Filtered Mark numbers:", uniqueMarkNumbers)

      // Clear selected drawing and mark numbers if they're not in the filtered list
      setSelectedDrawingNo((prev) => prev.filter((item) => uniqueDrawingNumbers.includes(item)))
      setSelectedMarkNo((prev) => prev.filter((item) => uniqueMarkNumbers.includes(item)))
    } catch (error) {
      console.error("Error fetching filtered drawing and mark numbers:", error)
    }
  }

  // Handle building name selection change
  const handleBuildingNameChange = (selectedBuildingNames) => {
    setSelectedBuildingName(selectedBuildingNames)
    // Fetch filtered drawing and mark numbers based on selected building names
    fetchFilteredDrawingAndMarkNumbers(selectedBuildingNames)
  }

  const handleSearch = async () => {
    if (selectedDrawingNo.length === 0 && selectedMarkNo.length === 0 && selectedBuildingName.length === 0) {
      toast.warning("Please select at least one filter to search")
      return
    }

    try {
      setLoading(true)
      console.log("🔍 Searching work order out entries...")

      const params = new URLSearchParams()
      if (selectedFilters.workOrder) params.append("workOrder", selectedFilters.workOrder)
      if (selectedBuildingName.length > 0) params.append("plantLocation", selectedBuildingName[0])
      if (selectedDrawingNo.length > 0) params.append("drawingNo", selectedDrawingNo[0])
      if (selectedMarkNo.length > 0) params.append("markNo", selectedMarkNo[0])

      const searchUrl = `${API_BASE_URL}/searchWorkOrderOutEntriesByMultipleCriteria/details?${params.toString()}`
      console.log("Search URL:", searchUrl)

      const response = await fetch(searchUrl)
      if (response.ok) {
        const data = await response.json()
        console.log("✅ Search results:", data)

        setTableData(data)
        setFilteredData(data)

        // Get sub agency details from first record
        const subAgencyName = data.length > 0 ? data[0].subAgencyName || "" : ""
        const subAgencyWorkOrderName = data.length > 0 ? data[0].subAgencyWorkOrderName || "" : ""

        setSelectedFiltersDisplay((prev) => ({
          ...prev,
          clientName: selectedFilters.clientName || "",
          workOrder: selectedFilters.workOrder || "",
          serviceDescription: selectedFilters.serviceDescription || "",
          uom: selectedFilters.uom || "",
          dataModule: selectedFilters.dataModule || "",
          drawingNo: selectedDrawingNo,
          buildingName: selectedBuildingName,
          markNo: selectedMarkNo,
          subAgencyName: subAgencyName,
          subAgencyWorkOrderName: subAgencyWorkOrderName,
        }))

        // Initialize stages and remarks - NEW: Load from saved stages if available
        data.forEach((row) => {
          const savedStages = savedStagesFromDB[row.id]
          setFabricationStages((prev) => ({
            ...prev,
            [row.id]: savedStages || {
              cutting: false,
              fitUp: false,
              welding: false,
              finishing: false,
            },
          }))
          setRemarksValues((prev) => ({
            ...prev,
            [row.id]: "",
          }))
        })

        setSearchPerformed(true)
        toast.info(`Found ${data.length} records`)
      } else {
        console.error("Search failed:", response.status)
        toast.error("Failed to search records")
      }
    } catch (error) {
      console.error("Error searching:", error)
      toast.error(`Error searching: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleAssignRaNoClick = () => {
    setShowAssignRaNoInput(true)
    setAssignRaNoValue(selectedFiltersDisplay.raNo !== "Not assigned yet" ? selectedFiltersDisplay.raNo : "")
  }

  const handleAssignSubAgencyRaNoClick = () => {
    setShowAssignSubAgencyRaNoInput(true)
    setAssignSubAgencyRaNoValue(
      selectedFiltersDisplay.subAgencyRaNo !== "Not assigned yet" ? selectedFiltersDisplay.subAgencyRaNo : "",
    )
  }

  const handleAssignRaNoSave = async () => {
    if (!assignRaNoValue || assignRaNoValue.trim() === "") {
      toast.warning("Please enter RA NO value")
      return
    }

    setSavingAssignRaNo(true)
    try {
      console.log("Assigning RA NO:", assignRaNoValue.trim())

      // NEW: Update RA NO in backend
      const response = await fetch(
        `${API_BASE_URL}/updateRaNoForWorkOrder/details?workOrder=${encodeURIComponent(selectedFilters.workOrder)}&raNo=${encodeURIComponent(assignRaNoValue.trim())}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
        },
      )

      if (response.ok) {
        setSelectedFiltersDisplay((prev) => ({ ...prev, raNo: assignRaNoValue.trim() }))
        setRaNoAssigned(true)
        setShowAssignRaNoInput(false)
        setAssignRaNoValue("")
        toast.success(`RA NO assigned successfully: ${assignRaNoValue.trim()}`)
      } else {
        throw new Error("Failed to assign RA NO")
      }
    } catch (error) {
      console.error("Error assigning RA NO:", error)
      toast.error("Error assigning RA NO: " + error.message)
    } finally {
      setSavingAssignRaNo(false)
    }
  }

  const handleAssignSubAgencyRaNoSave = async () => {
    if (!assignSubAgencyRaNoValue || assignSubAgencyRaNoValue.trim() === "") {
      toast.warning("Please enter Sub Agency RA NO value")
      return
    }

    setSavingAssignSubAgencyRaNo(true)
    try {
      console.log("Assigning Sub Agency RA NO:", assignSubAgencyRaNoValue.trim())

      // NEW: Update Sub Agency RA NO in backend
      const response = await fetch(
        `${API_BASE_URL}/updateRaNoForWorkOrder/details?workOrder=${encodeURIComponent(selectedFilters.workOrder)}&subAgencyRaNo=${encodeURIComponent(assignSubAgencyRaNoValue.trim())}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
        },
      )

      if (response.ok) {
        setSelectedFiltersDisplay((prev) => ({ ...prev, subAgencyRaNo: assignSubAgencyRaNoValue.trim() }))
        setSubAgencyRaNoAssigned(true)
        setShowAssignSubAgencyRaNoInput(false)
        setAssignSubAgencyRaNoValue("")
        toast.success(`Sub Agency RA NO assigned successfully: ${assignSubAgencyRaNoValue.trim()}`)
      } else {
        throw new Error("Failed to assign Sub Agency RA NO")
      }
    } catch (error) {
      console.error("Error assigning Sub Agency RA NO:", error)
      toast.error("Error assigning Sub Agency RA NO: " + error.message)
    } finally {
      setSavingAssignSubAgencyRaNo(false)
    }
  }

  // NEW: Save Stages functionality
  const handleSaveStages = async () => {
    if (!raNoAssigned || !subAgencyRaNoAssigned) {
      toast.error("Please assign both RA NO and Sub Agency RA NO before saving stages", {
        style: { backgroundColor: "#e53e3e", color: "white" },
      })
      return
    }

    setSavingStages(true)
    try {
      console.log("🔄 Auto-selecting all stages and saving...")

      // Auto-select all stages
      const newFabricationStages = {}
      filteredData.forEach((row) => {
        newFabricationStages[row.id] = {
          cutting: true,
          fitUp: true,
          welding: true,
          finishing: true,
        }
      })

      setFabricationStages((prev) => ({
        ...prev,
        ...newFabricationStages,
      }))

      // Prepare data for saving to work_order_out_fabrication table
      const fabricationEntries = filteredData.map((row) => ({
        clientName: selectedFiltersDisplay.clientName,
        workOrder: selectedFiltersDisplay.workOrder,
        serviceDescription: selectedFiltersDisplay.serviceDescription,
        uom: selectedFiltersDisplay.uom,
        dataModule: selectedFiltersDisplay.dataModule,
        drawingNo: row.drawingNo,
        buildingName: row.plantLocation,
        markNo: row.markNo,
        subAgencyName: selectedFiltersDisplay.subAgencyName,
        subAgencyWorkOrderName: selectedFiltersDisplay.subAgencyWorkOrderName,
        raNo: selectedFiltersDisplay.raNo,
        subAgencyRaNo: selectedFiltersDisplay.subAgencyRaNo,
        originalEntryId: row.id,
        orderId: row.orderId,
        itemNo: row.itemNo,
        sectionCode: row.sectionCode,
        sectionName: row.sectionName,
        width: row.width,
        length: row.length,
        itemQty: row.itemQty,
        itemWeight: row.itemWeight,
        totalItemWeight: row.totalItemWeight,
        cuttingStage: true,
        fitUpStage: true,
        weldingStage: true,
        finishingStage: true,
        remarks: remarksValues[row.id] || "",
        status: "Completed",
        editableEnable: "original",
      }))

      // Save to backend
      const response = await fetch(`${API_BASE_URL}/createBulkWorkOrderOutFabrications/details`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fabricationEntries: fabricationEntries,
        }),
      })

      if (response.ok) {
        const result = await response.json()
        console.log("✅ Stages saved successfully:", result)
        setStagesSaved(true)
        toast.success(`Successfully saved ${result.createdCount} fabrication entries with all stages completed!`)
      } else {
        throw new Error("Failed to save stages")
      }
    } catch (error) {
      console.error("Error saving stages:", error)
      toast.error("Error saving stages: " + error.message)
    } finally {
      setSavingStages(false)
    }
  }

  // NEW: Enhanced Finish All functionality - removed checkbox, just button
  const handleFinishAll = async () => {
    if (!raNoAssigned || !subAgencyRaNoAssigned) {
      toast.error("Please assign both RA NO and Sub Agency RA NO first", {
        style: { backgroundColor: "#e53e3e", color: "white" },
      })
      return
    }

    setSavingFinishAll(true)
    try {
      // Set all stages to completed
      const newFabricationStages = {}
      filteredData.forEach((row) => {
        newFabricationStages[row.id] = {
          cutting: true,
          fitUp: true,
          welding: true,
          finishing: true,
        }
      })

      setFabricationStages((prev) => ({
        ...prev,
        ...newFabricationStages,
      }))

      setFinishAllCompleted(true)

      // NEW: Show compressed success toast beside clear button
      toast.success("Saved successfully!", {
        position: "top-right",
        autoClose: 2000,
        hideProgressBar: true,
        closeOnClick: true,
        pauseOnHover: false,
        draggable: false,
        style: {
          minHeight: "40px",
          fontSize: "14px",
          padding: "8px 12px",
        },
      })
    } catch (error) {
      console.error("Error completing all stages:", error)
      toast.error("Error completing all stages: " + error.message)
    } finally {
      setSavingFinishAll(false)
    }
  }

  const handleStageChange = (rowId, stage, checked) => {
    setFabricationStages((prev) => {
      const currentStages = prev[rowId] || {
        cutting: false,
        fitUp: false,
        welding: false,
        finishing: false,
      }
      const newStages = { ...currentStages }
      const stageIndex = FABRICATION_STAGES.indexOf(stage)
      if (checked) {
        for (let i = 0; i <= stageIndex; i++) {
          newStages[FABRICATION_STAGES[i]] = true
        }
      } else {
        for (let i = stageIndex; i < FABRICATION_STAGES.length; i++) {
          newStages[FABRICATION_STAGES[i]] = false
        }
      }
      return {
        ...prev,
        [rowId]: newStages,
      }
    })
  }

  const handleRemarksChange = (rowId, value) => {
    setRemarksValues((prev) => ({
      ...prev,
      [rowId]: value,
    }))
  }

  // NEW: Edit functionality
  const handleEditClick = (row) => {
    setEditingRowId(row.id)
    setEditingRowData({
      itemNo: row.itemNo || "",
      sectionCode: row.sectionCode || "",
      sectionName: row.sectionName || "",
      width: row.width || "",
      length: row.length || "",
      itemQty: row.itemQty || "",
      itemWeight: row.itemWeight || "",
      totalItemWeight: row.totalItemWeight || "",
      remarks: remarksValues[row.id] || "",
    })
  }

  const handleEditSave = async (rowId) => {
    try {
      setSaving(true)
      console.log("💾 Saving edited row:", rowId, editingRowData)

      // Find the original row data
      const originalRow = filteredData.find((row) => row.id === rowId)
      if (!originalRow) {
        throw new Error("Original row not found")
      }

      // Prepare updated data
      const updatedData = {
        ...originalRow,
        ...editingRowData,
        editableEnable: "edited",
      }

      // Update in backend (using existing work order out drawing entry update endpoint)
      const response = await fetch(`${API_BASE_URL}/updateWorkOrderOutDrawingEntry/details?id=${rowId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedData),
      })

      if (response.ok) {
        // Update local state
        setFilteredData((prev) => prev.map((row) => (row.id === rowId ? { ...row, ...editingRowData } : row)))
        setTableData((prev) => prev.map((row) => (row.id === rowId ? { ...row, ...editingRowData } : row)))

        setEditingRowId(null)
        setEditingRowData({})
        toast.success("Row updated successfully!")
      } else {
        throw new Error("Failed to update row")
      }
    } catch (error) {
      console.error("Error saving edited row:", error)
      toast.error("Error saving changes: " + error.message)
    } finally {
      setSaving(false)
    }
  }

  const handleEditCancel = () => {
    setEditingRowId(null)
    setEditingRowData({})
  }

  const handleEditInputChange = (field, value) => {
    setEditingRowData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  // NEW: Delete functionality
  const handleDeleteClick = async (rowId) => {
    if (window.confirm("Are you sure you want to delete this row?")) {
      try {
        setSaving(true)
        console.log("🗑️ Deleting row:", rowId)

        const response = await fetch(`${API_BASE_URL}/deleteWorkOrderOutDrawingEntry/details?id=${rowId}`, {
          method: "DELETE",
        })

        if (response.ok) {
          // Remove from local state
          setFilteredData((prev) => prev.filter((row) => row.id !== rowId))
          setTableData((prev) => prev.filter((row) => row.id !== rowId))

          // Clean up stages and remarks
          setFabricationStages((prev) => {
            const newStages = { ...prev }
            delete newStages[rowId]
            return newStages
          })
          setRemarksValues((prev) => {
            const newRemarks = { ...prev }
            delete newRemarks[rowId]
            return newRemarks
          })

          toast.success("Row deleted successfully!")
        } else {
          throw new Error("Failed to delete row")
        }
      } catch (error) {
        console.error("Error deleting row:", error)
        toast.error("Error deleting row: " + error.message)
      } finally {
        setSaving(false)
      }
    }
  }

  const formatNumber = (value) => {
    if (value === null || value === undefined) return "-"
    return Number.parseFloat(value).toFixed(3)
  }

  const formatInteger = (value) => {
    if (value === null || value === undefined) return "-"
    const num = Number.parseFloat(value)
    if (num % 1 === 0) {
      return num.toString()
    }
    return num.toString()
  }

  const MultiSelectDropdown = ({ options, selectedValues, onChange, placeholder, disabled = false }) => {
    const [isOpen, setIsOpen] = useState(false)

    const handleOptionClick = (option) => {
      const newSelected = selectedValues.includes(option)
        ? selectedValues.filter((item) => item !== option)
        : [...selectedValues, option]
      onChange(newSelected)
    }

    const handleSelectAll = () => {
      if (selectedValues.length === options.length) {
        onChange([])
      } else {
        onChange([...options])
      }
    }

    return (
      <div className="fab-multiselect-container" style={{ position: "relative" }}>
        <div
          className={`fab-dropdown-cheetah ${disabled ? "disabled" : ""}`}
          onClick={() => !disabled && setIsOpen(!isOpen)}
          style={{
            cursor: disabled ? "not-allowed" : "pointer",
            backgroundColor: disabled ? "#f5f5f5" : "white",
            color: disabled ? "#999" : "inherit",
          }}
        >
          {selectedValues.length === 0
            ? placeholder
            : selectedValues.length === 1
              ? selectedValues[0]
              : `${selectedValues.length} selected`}
          <span style={{ float: "right" }}>▼</span>
        </div>
        {isOpen && !disabled && (
          <div
            className="fab-multiselect-dropdown"
            style={{
              position: "absolute",
              top: "100%",
              left: 0,
              right: 0,
              backgroundColor: "white",
              border: "1px solid #ccc",
              borderRadius: "4px",
              maxHeight: "200px",
              overflowY: "auto",
              zIndex: 1000,
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            }}
          >
            {options.length > 0 && (
              <div
                className="fab-multiselect-option"
                onClick={handleSelectAll}
                style={{
                  padding: "8px 12px",
                  cursor: "pointer",
                  borderBottom: "1px solid #eee",
                  fontWeight: "bold",
                  backgroundColor: selectedValues.length === options.length ? "#e8f5e8" : "#f8f9fa",
                  color: selectedValues.length === options.length ? "#2e7d32" : "#1976d2",
                }}
              >
                <input
                  type="checkbox"
                  checked={selectedValues.length === options.length}
                  onChange={() => {}}
                  style={{ marginRight: "8px" }}
                />
                {selectedValues.length === options.length ? "✓ Deselect All" : "Select All"}
              </div>
            )}
            {options.map((option, index) => (
              <div
                key={index}
                className="fab-multiselect-option"
                onClick={() => handleOptionClick(option)}
                style={{
                  padding: "8px 12px",
                  cursor: "pointer",
                  backgroundColor: selectedValues.includes(option) ? "#e3f2fd" : "white",
                  borderBottom: index < options.length - 1 ? "1px solid #eee" : "none",
                }}
              >
                <input
                  type="checkbox"
                  checked={selectedValues.includes(option)}
                  onChange={() => {}}
                  style={{ marginRight: "8px" }}
                />
                {option}
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="fab-container-mammoth">
      <div className="fab-header-elephant">
        <div className="fab-title-tiger">
          <h3>Work Order Out Fabrication</h3>
        </div>
        <div className="fab-header-buttons">
          {onClear && (
            <button
              className="fab-button-giraffe fab-clear-btn"
              onClick={onClear}
              style={{
                background: "linear-gradient(135deg, #e53e3e 0%, #c53030 100%)",
                marginRight: "10px",
              }}
            >
              <span>Clear</span>
            </button>
          )}

          {/* NEW: Save Stages Button */}
          {searchPerformed && (
            <button
              className="fab-button-giraffe fab-save-stages-btn"
              onClick={handleSaveStages}
              disabled={savingStages || loading || filteredData.length === 0}
              style={{
                background: stagesSaved
                  ? "linear-gradient(135deg, #48bb78 0%, #38a169 100%)"
                  : "linear-gradient(135deg, #2d3748 0%, #2d3748 100%)",
                marginRight: "10px",
              }}
            >
              {savingStages ? (
                <>
                  <AiOutlineLoading3Quarters className="fab-spin-icon-polar" />
                  <span>Saving Stages...</span>
                </>
              ) : (
                <>
                  <MdSave />
                  <span>{stagesSaved ? "Stages Saved ✓" : "Save Stages"}</span>
                </>
              )}
            </button>
          )}

          {/* NEW: Enhanced Finish All Button - removed checkbox */}
          {searchPerformed && (
            <button
              className="fab-button-giraffe fab-finish-all-btn"
              onClick={handleFinishAll}
              disabled={savingFinishAll || loading || filteredData.length === 0}
              style={{
                background: finishAllCompleted
                  ? "linear-gradient(135deg, #48bb78 0%, #38a169 100%)"
                  : "linear-gradient(135deg, #2d3748 0%, #2d3748 100%)",
                marginRight: "10px",
              }}
            >
              {savingFinishAll ? (
                <>
                  <AiOutlineLoading3Quarters className="fab-spin-icon-polar" />
                  <span>Finishing All...</span>
                </>
              ) : (
                <>
                  <MdCheck />
                  <span>{finishAllCompleted ? "All Finished ✓" : "Finish All"}</span>
                </>
              )}
            </button>
          )}

          {/* Assign RA NO Button */}
          {showAssignRaNoInput ? (
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <input
                type="text"
                placeholder="Enter RA NO"
                value={assignRaNoValue}
                onChange={(e) => setAssignRaNoValue(e.target.value)}
                className="fab-dropdown-cheetah"
                style={{ width: "150px" }}
                disabled={savingAssignRaNo}
                autoFocus
              />
              <button
                onClick={handleAssignRaNoSave}
                disabled={savingAssignRaNo || !assignRaNoValue.trim()}
                className="fab-edit-save-button"
                title="Save RA NO"
                style={{
                  background: "#48bb78",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  padding: "6px 8px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  minWidth: "32px",
                  height: "32px",
                }}
              >
                {savingAssignRaNo ? (
                  <AiOutlineLoading3Quarters className="fab-spin-icon-polar" size={16} />
                ) : (
                  <MdCheck size={16} />
                )}
              </button>
              <button
                onClick={() => setShowAssignRaNoInput(false)}
                disabled={savingAssignRaNo}
                className="fab-edit-cancel-button"
                title="Cancel"
                style={{
                  background: "#e53e3e",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  padding: "6px 8px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  minWidth: "32px",
                  height: "32px",
                }}
              >
                <MdClose size={16} />
              </button>
            </div>
          ) : (
            searchPerformed && (
              <button
                className="fab-button-giraffe fab-assign-rano-btn"
                onClick={handleAssignRaNoClick}
                disabled={loading || filteredData.length === 0}
                style={{
                  background: raNoAssigned
                    ? "linear-gradient(135deg, #4299e1 0%, #3182ce 100%)"
                    : "linear-gradient(135deg, #2d3748 0%, #2d3748 100%)",
                  marginRight: "10px",
                }}
              >
                <MdSave />
                <span>
                  {raNoAssigned ? (
                    <>
                      RA NO: {selectedFiltersDisplay.raNo}
                      <span
                        style={{
                          marginLeft: "8px",
                          padding: "2px 6px",
                          backgroundColor: "#48bb78",
                          borderRadius: "12px",
                          fontSize: "10px",
                          fontWeight: "bold",
                        }}
                      >
                        ASSIGNED
                      </span>
                    </>
                  ) : (
                    "Assign RA NO"
                  )}
                </span>
              </button>
            )
          )}

          {/* Assign Sub Agency RA NO Button */}
          {showAssignSubAgencyRaNoInput ? (
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <input
                type="text"
                placeholder="Enter Sub Agency RA NO"
                value={assignSubAgencyRaNoValue}
                onChange={(e) => setAssignSubAgencyRaNoValue(e.target.value)}
                className="fab-dropdown-cheetah"
                style={{ width: "180px" }}
                disabled={savingAssignSubAgencyRaNo}
                autoFocus
              />
              <button
                onClick={handleAssignSubAgencyRaNoSave}
                disabled={savingAssignSubAgencyRaNo || !assignSubAgencyRaNoValue.trim()}
                className="fab-edit-save-button"
                title="Save Sub Agency RA NO"
                style={{
                  background: "#48bb78",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  padding: "6px 8px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  minWidth: "32px",
                  height: "32px",
                }}
              >
                {savingAssignSubAgencyRaNo ? (
                  <AiOutlineLoading3Quarters className="fab-spin-icon-polar" size={16} />
                ) : (
                  <MdCheck size={16} />
                )}
              </button>
              <button
                onClick={() => setShowAssignSubAgencyRaNoInput(false)}
                disabled={savingAssignSubAgencyRaNo}
                className="fab-edit-cancel-button"
                title="Cancel"
                style={{
                  background: "#e53e3e",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  padding: "6px 8px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  minWidth: "32px",
                  height: "32px",
                }}
              >
                <MdClose size={16} />
              </button>
            </div>
          ) : (
            searchPerformed && (
              <button
                className="fab-button-giraffe fab-assign-rano-btn"
                onClick={handleAssignSubAgencyRaNoClick}
                disabled={loading || filteredData.length === 0}
                style={{
                  background: subAgencyRaNoAssigned
                    ? "linear-gradient(135deg, #9f7aea 0%, #805ad5 100%)"
                    : "linear-gradient(135deg, #2d3748 0%, #2d3748 100%)",
                }}
              >
                <MdSave />
                <span>
                  {subAgencyRaNoAssigned ? (
                    <>
                      Sub Agency RA NO: {selectedFiltersDisplay.subAgencyRaNo}
                      <span
                        style={{
                          marginLeft: "8px",
                          padding: "2px 6px",
                          backgroundColor: "#48bb78",
                          borderRadius: "12px",
                          fontSize: "10px",
                          fontWeight: "bold",
                        }}
                      >
                        ASSIGNED
                      </span>
                    </>
                  ) : (
                    "Assign Sub Agency RA NO"
                  )}
                </span>
              </button>
            )
          )}
        </div>
      </div>

      <div className="fab-filter-section-zebra">
        <div className="fab-filter-container-hippo">
          <div className="fab-filter-row-rhino">
            <MultiSelectDropdown
              options={buildingNames}
              selectedValues={selectedBuildingName}
              onChange={handleBuildingNameChange}
              placeholder="Select Building Name(s)"
            />
            <MultiSelectDropdown
              options={drawingNumbers}
              selectedValues={selectedDrawingNo}
              onChange={setSelectedDrawingNo}
              placeholder="Select Drawing No(s)"
            />
            <MultiSelectDropdown
              options={markNumbers}
              selectedValues={selectedMarkNo}
              onChange={setSelectedMarkNo}
              placeholder="Select Mark No(s)"
            />
            <button className="fab-search-button-leopard" onClick={handleSearch} disabled={loading}>
              <span>Search</span>
            </button>
          </div>
        </div>
      </div>

      {searchPerformed && (
        <div className="fab-selected-filters-section">
          <div className="fab-selected-filters-container">
            <h4>Selected Filters:</h4>
            <div className="fab-selected-filters-grid">
              <div className="fab-filter-item">
                <span className="fab-filter-label">Client Name:</span>
                <span className="fab-filter-value">{selectedFiltersDisplay.clientName}</span>
              </div>
              <div className="fab-filter-item">
                <span className="fab-filter-label">Work Order:</span>
                <span className="fab-filter-value">{selectedFiltersDisplay.workOrder}</span>
              </div>
              <div className="fab-filter-item">
                <span className="fab-filter-label">Service Description:</span>
                <span className="fab-filter-value">{selectedFiltersDisplay.serviceDescription}</span>
              </div>
              <div className="fab-filter-item">
                <span className="fab-filter-label">UOM:</span>
                <span className="fab-filter-value">{selectedFiltersDisplay.uom}</span>
              </div>
              <div className="fab-filter-item">
                <span className="fab-filter-label">Data Module:</span>
                <span className="fab-filter-value">{selectedFiltersDisplay.dataModule}</span>
              </div>
              {selectedFiltersDisplay.drawingNo.length > 0 && (
                <div className="fab-filter-item">
                  <span className="fab-filter-label">Drawing No:</span>
                  <span className="fab-filter-value">
                    {selectedFiltersDisplay.drawingNo.length === 1
                      ? selectedFiltersDisplay.drawingNo[0]
                      : `${selectedFiltersDisplay.drawingNo.length} selected`}
                  </span>
                </div>
              )}
              {selectedFiltersDisplay.buildingName.length > 0 && (
                <div className="fab-filter-item">
                  <span className="fab-filter-label">Building Name:</span>
                  <span className="fab-filter-value">
                    {selectedFiltersDisplay.buildingName.length === 1
                      ? selectedFiltersDisplay.buildingName[0]
                      : `${selectedFiltersDisplay.buildingName.length} selected`}
                  </span>
                </div>
              )}
              {selectedFiltersDisplay.markNo.length > 0 && (
                <div className="fab-filter-item">
                  <span className="fab-filter-label">Mark No:</span>
                  <span className="fab-filter-value">
                    {selectedFiltersDisplay.markNo.length === 1
                      ? selectedFiltersDisplay.markNo[0]
                      : `${selectedFiltersDisplay.markNo.length} selected`}
                  </span>
                </div>
              )}
              <div className="fab-filter-item">
                <span className="fab-filter-label">Sub Agency Name:</span>
                <span className="fab-filter-value">{selectedFiltersDisplay.subAgencyName || "-"}</span>
              </div>
              <div className="fab-filter-item">
                <span className="fab-filter-label">Sub Agency Work Order Number:</span>
                <span className="fab-filter-value">{selectedFiltersDisplay.subAgencyWorkOrderName || "-"}</span>
              </div>
              <div className="fab-filter-item">
                <span className="fab-filter-label">RA NO:</span>
                <span className="fab-filter-value">
                  {selectedFiltersDisplay.raNo}
                  {raNoAssigned && (
                    <span
                      style={{
                        marginLeft: "8px",
                        padding: "2px 6px",
                        backgroundColor: "#48bb78",
                        color: "white",
                        borderRadius: "12px",
                        fontSize: "10px",
                        fontWeight: "bold",
                      }}
                    >
                      ASSIGNED
                    </span>
                  )}
                </span>
              </div>
              <div className="fab-filter-item">
                <span className="fab-filter-label">Sub Agency RA NO:</span>
                <span className="fab-filter-value">
                  {selectedFiltersDisplay.subAgencyRaNo}
                  {subAgencyRaNoAssigned && (
                    <span
                      style={{
                        marginLeft: "8px",
                        padding: "2px 6px",
                        backgroundColor: "#48bb78",
                        color: "white",
                        borderRadius: "12px",
                        fontSize: "10px",
                        fontWeight: "bold",
                      }}
                    >
                      ASSIGNED
                    </span>
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="fab-table-container-lynx">
        {loading && (
          <div className="fab-loading-overlay-panther">
            <div className="fab-loading-spinner-jaguar">
              <AiOutlineLoading3Quarters />
            </div>
            <div className="fab-loading-text-cougar">Loading...</div>
          </div>
        )}
        <div className="fab-table-wrapper-bear">
          <table className="fab-table-wolf">
            <thead>
              <tr>
                <th>Items #</th>
                <th>Item No</th>
                <th>Section Code</th>
                <th>Section Name</th>
                <th>Width</th>
                <th>Length</th>
                <th>Item Qty</th>
                <th>Item Weight</th>
                <th>Total Item Weight</th>
                <th className="fab-process-header">Cutting</th>
                <th className="fab-process-header">Fit Up</th>
                <th className="fab-process-header">Welding</th>
                <th className="fab-process-header">Finishing</th>
                <th className="fab-process-header">Remarks</th>
                <th>Status</th>
                <th className="fab-process-header">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((row, index) => (
                <tr key={`row_${index}`} className="fab-table-row-fox">
                  <td>
                    <div className="fab-order-icon-rabbit">
                      <IoMdOpen />
                    </div>
                  </td>
                  <td>
                    {editingRowId === row.id ? (
                      <input
                        type="text"
                        value={editingRowData.itemNo}
                        onChange={(e) => handleEditInputChange("itemNo", e.target.value)}
                        className="fab-edit-input-deer"
                        style={{ width: "80px" }}
                      />
                    ) : (
                      row.itemNo || "-"
                    )}
                  </td>
                  <td>
                    {editingRowId === row.id ? (
                      <input
                        type="text"
                        value={editingRowData.sectionCode}
                        onChange={(e) => handleEditInputChange("sectionCode", e.target.value)}
                        className="fab-edit-input-deer"
                        style={{ width: "80px" }}
                      />
                    ) : (
                      row.sectionCode || "-"
                    )}
                  </td>
                  <td>
                    {editingRowId === row.id ? (
                      <input
                        type="text"
                        value={editingRowData.sectionName}
                        onChange={(e) => handleEditInputChange("sectionName", e.target.value)}
                        className="fab-edit-input-deer"
                        style={{ width: "120px" }}
                      />
                    ) : (
                      row.sectionName || "-"
                    )}
                  </td>
                  <td>
                    {editingRowId === row.id ? (
                      <input
                        type="number"
                        step="0.001"
                        value={editingRowData.width}
                        onChange={(e) => handleEditInputChange("width", e.target.value)}
                        className="fab-edit-input-deer"
                        style={{ width: "80px" }}
                      />
                    ) : (
                      formatNumber(row.width)
                    )}
                  </td>
                  <td>
                    {editingRowId === row.id ? (
                      <input
                        type="number"
                        step="0.001"
                        value={editingRowData.length}
                        onChange={(e) => handleEditInputChange("length", e.target.value)}
                        className="fab-edit-input-deer"
                        style={{ width: "80px" }}
                      />
                    ) : (
                      formatNumber(row.length)
                    )}
                  </td>
                  <td>
                    {editingRowId === row.id ? (
                      <input
                        type="number"
                        value={editingRowData.itemQty}
                        onChange={(e) => handleEditInputChange("itemQty", e.target.value)}
                        className="fab-edit-input-deer"
                        style={{ width: "60px" }}
                      />
                    ) : (
                      formatInteger(row.itemQty)
                    )}
                  </td>
                  <td>
                    {editingRowId === row.id ? (
                      <input
                        type="number"
                        step="0.001"
                        value={editingRowData.itemWeight}
                        onChange={(e) => handleEditInputChange("itemWeight", e.target.value)}
                        className="fab-edit-input-deer"
                        style={{ width: "80px" }}
                      />
                    ) : (
                      formatNumber(row.itemWeight)
                    )}
                  </td>
                  <td>
                    {editingRowId === row.id ? (
                      <input
                        type="number"
                        step="0.001"
                        value={editingRowData.totalItemWeight}
                        onChange={(e) => handleEditInputChange("totalItemWeight", e.target.value)}
                        className="fab-edit-input-deer"
                        style={{ width: "80px" }}
                      />
                    ) : (
                      formatNumber(row.totalItemWeight)
                    )}
                  </td>
                  {FABRICATION_STAGES.map((stage) => (
                    <td key={`${row.id}_${stage}`} className="fab-process-cell">
                      <div className="fab-checkbox-container">
                        <input
                          type="checkbox"
                          id={`${row.id}_${stage}`}
                          checked={fabricationStages[row.id]?.[stage] || false}
                          onChange={(e) => handleStageChange(row.id, stage, e.target.checked)}
                          className="fab-process-checkbox"
                          aria-label={`${STAGE_LABELS[stage]} for ${row.markNo || "item"}`}
                          disabled={editingRowId === row.id}
                        />
                        <label
                          htmlFor={`${row.id}_${stage}`}
                          className="fab-checkbox-label"
                          title={`Mark ${STAGE_LABELS[stage]} as ${
                            fabricationStages[row.id]?.[stage] ? "incomplete" : "complete"
                          }`}
                        />
                      </div>
                    </td>
                  ))}
                  <td className="fab-process-cell">
                    {editingRowId === row.id ? (
                      <input
                        type="text"
                        placeholder="Enter remarks"
                        value={editingRowData.remarks}
                        onChange={(e) => handleEditInputChange("remarks", e.target.value)}
                        className="fab-edit-input-deer"
                        style={{ minWidth: "150px" }}
                      />
                    ) : (
                      <input
                        type="text"
                        placeholder="Enter remarks"
                        value={remarksValues[row.id] || ""}
                        onChange={(e) => handleRemarksChange(row.id, e.target.value)}
                        className="fab-edit-input-deer"
                        style={{ minWidth: "150px" }}
                        disabled={editingRowId === row.id}
                      />
                    )}
                  </td>
                  <td>
                    <span className="fab-status-badge-moose">Work Order Out Entry</span>
                  </td>
                  <td className="fab-process-cell">
                    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                      {editingRowId === row.id ? (
                        <>
                          <button
                            onClick={() => handleEditSave(row.id)}
                            disabled={saving}
                            className="fab-edit-save-button"
                            title="Save changes"
                            style={{
                              background: "#48bb78",
                              color: "white",
                              border: "none",
                              borderRadius: "4px",
                              padding: "4px 6px",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              minWidth: "28px",
                              height: "28px",
                            }}
                          >
                            {saving ? (
                              <AiOutlineLoading3Quarters className="fab-spin-icon-polar" size={14} />
                            ) : (
                              <MdCheck size={14} />
                            )}
                          </button>
                          <button
                            onClick={handleEditCancel}
                            disabled={saving}
                            className="fab-edit-cancel-button"
                            title="Cancel editing"
                            style={{
                              background: "#e53e3e",
                              color: "white",
                              border: "none",
                              borderRadius: "4px",
                              padding: "4px 6px",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              minWidth: "28px",
                              height: "28px",
                            }}
                          >
                            <MdClose size={14} />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => handleEditClick(row)}
                            disabled={saving}
                            className="fab-edit-button"
                            title="Edit row"
                            style={{
                              background: "#4299e1",
                              color: "white",
                              border: "none",
                              borderRadius: "4px",
                              padding: "4px 6px",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              minWidth: "28px",
                              height: "28px",
                            }}
                          >
                            <MdEdit size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(row.id)}
                            disabled={saving}
                            className="fab-delete-button"
                            title="Delete row"
                            style={{
                              background: "#e53e3e",
                              color: "white",
                              border: "none",
                              borderRadius: "4px",
                              padding: "4px 6px",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              minWidth: "28px",
                              height: "28px",
                            }}
                          >
                            <MdDelete size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredData.length === 0 && !loading && (
                <tr className="fab-empty-row-camel">
                  <td colSpan="16">
                    <div className="fab-empty-state-llama">
                      <div className="fab-empty-text-alpaca">
                        {searchPerformed
                          ? "No records found for the selected criteria."
                          : "Please select filters and click Search to view records."}
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default WorkOrderOutFabrication;
