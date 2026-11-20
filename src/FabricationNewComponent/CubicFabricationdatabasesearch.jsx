 

import { useState, useEffect } from "react"
import { IoMdOpen } from "react-icons/io"
import { AiOutlineLoading3Quarters } from "react-icons/ai"
import { MdSave, MdEdit, MdDelete, MdCheck, MdClose } from "react-icons/md"
import { toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import "../Fabrication Design/cubicmeterfabrication.css"
import API_NATURAL from "../config/api"

const CubicMeterFabrication = ({ onClear, selectedFilters = {} }) => {
  // State management
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [tableData, setTableData] = useState([])
  const [filteredData, setFilteredData] = useState([])

  // Dropdown data - Using CUBIC_METER_MODULE
  const [workOrders, setWorkOrders] = useState([])
  const [buildingNames, setBuildingNames] = useState([])
  const [drawingNumbers, setDrawingNumbers] = useState([])
  const [markNumbers, setMarkNumbers] = useState([])

  // Filter states
  const [selectedWorkOrder, setSelectedWorkOrder] = useState("")
  const [selectedBuildingName, setSelectedBuildingName] = useState("")
  const [selectedDrawingNo, setSelectedDrawingNo] = useState("")
  const [selectedMarkNo, setSelectedMarkNo] = useState("")

  // Auto-populated fields
  const [markQty, setMarkQty] = useState("")
  const [eachMarkLength, setEachMarkLength] = useState("")
  const [totalMarkLength, setTotalMarkLength] = useState("")

  // Edit Mark Qty states
  const [editingMarkQty, setEditingMarkQty] = useState(false)
  const [editMarkQtyValue, setEditMarkQtyValue] = useState("")
  const [savingMarkQty, setSavingMarkQty] = useState(false)

  // Selected filter values for display
  const [selectedFiltersDisplay, setSelectedFiltersDisplay] = useState({
    workOrder: "",
    buildingName: "",
    drawingNo: "",
    markNo: "",
    markQty: "",
    eachMarkLength: "",
    totalMarkLength: "",
    raNo: "Not assigned yet",
    serviceDescription: "",
    uom: "",
    dataModule: "",
    subAgencyName: "",
    subAgencyWorkOrderName: "",
  })

  // Fabrication process states
  const [fabricationStages, setFabricationStages] = useState({})

  // State to track if search has been performed
  const [searchPerformed, setSearchPerformed] = useState(false)

  // Finish All checkbox state
  const [finishAllChecked, setFinishAllChecked] = useState(false)
  const [savingFinishAll, setSavingFinishAll] = useState(false)

  // Assign RA NO states
  const [showAssignRaNo, setShowAssignRaNo] = useState(false)
  const [assignRaNoValue, setAssignRaNoValue] = useState("")
  const [savingAssignRaNo, setSavingAssignRaNo] = useState(false)

  // Move to Erection popup state
  const [showMoveToErectionPopup, setShowMoveToErectionPopup] = useState(false)
  const [availableMarkNos, setAvailableMarkNos] = useState([])
  const [selectedMarkNos, setSelectedMarkNos] = useState([])
  const [savingMoveToErection, setSavingMoveToErection] = useState(false)

  // Edit states
  const [editingRow, setEditingRow] = useState(null)
  const [editFormData, setEditFormData] = useState({})

  // Delete confirmation modal states
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [itemToDelete, setItemToDelete] = useState(null)

  // Fabrication stages in order
  const FABRICATION_STAGES = ["cutting", "fitUp", "welding", "finishing"]
  const STAGE_LABELS = {
    cutting: "Cutting",
    fitUp: "Fit Up",
    welding: "Welding",
    finishing: "Finishing",
  }

  // Get heading based on UOM
  const getHeading = () => {
    return "Cubic Meter Production"
  }

  // Fetch sub-agency details by reference work order
  const fetchSubAgencyDetails = async (workOrder) => {
    try {
      const response = await fetch(
        `${API_NATURAL.API_CUBIC_METER_FABRIACTION_DATABASESEARCH}/getSubAgencyDetailsByReferenceWorkOrder/details?referenceWorkOrder=${encodeURIComponent(workOrder)}`,
      )
      if (response.ok) {
        const data = await response.json()
        console.log("Sub-agency API response:", data) // Debug log
        return {
          subAgencyName: data.subAgencyName || "-",
          subAgencyWorkOrderName: data.subAgencyWorkOrderName || "-",
        }
      } else {
        console.error("Error fetching sub-agency details:", response.status)
        toast.error("Error fetching sub-agency details")
        return { subAgencyName: "-", subAgencyWorkOrderName: "-" }
      }
    } catch (error) {
      console.error("Error fetching sub-agency details:", error)
      toast.error("Error fetching sub-agency details: " + error.message)
      return { subAgencyName: "-", subAgencyWorkOrderName: "-" }
    }
  }

  // Fetch work orders from cubic_meter_module and auto-populate from selectedFilters
  useEffect(() => {
    if (selectedFilters.workOrder && selectedFilters.workOrderSource?.includes("cubic_meter_module")) {
      setSelectedWorkOrder(selectedFilters.workOrder)
      handleWorkOrderChange(selectedFilters.workOrder, true)
    } else {
      fetchWorkOrders()
    }
  }, [selectedFilters])

  // Fetch work orders from cubic_meter_module
  const fetchWorkOrders = async () => {
    try {
      setLoading(true)
      const response = await fetch(
        `${API_NATURAL.API_CUBIC_METER_FABRIACTION_DATABASESEARCH}/getDistinctWorkOrdersFromCubicMeterModule/details`,
      )
      if (response.ok) {
        const data = await response.json()
        setWorkOrders(data || [])
        if (selectedFilters.workOrder && data.includes(selectedFilters.workOrder)) {
          setSelectedWorkOrder(selectedFilters.workOrder)
          handleWorkOrderChange(selectedFilters.workOrder, true)
        }
      } else {
        console.error("Error fetching work orders:", response.status)
        toast.error("Error fetching work orders")
      }
    } catch (error) {
      console.error("Error fetching work orders:", error)
      toast.error("Error fetching work orders: " + error.message)
    } finally {
      setLoading(false)
    }
  }

  // Handle Work Order selection - now uses cubic_meter_module endpoints
  const handleWorkOrderChange = async (workOrder, isInitialLoad = false) => {
    setSelectedWorkOrder(workOrder)
    setSelectedBuildingName("")
    setSelectedDrawingNo("")
    setSelectedMarkNo("")
    setBuildingNames([])
    setDrawingNumbers([])
    setMarkNumbers([])
    clearAutoPopulatedFields()
    setTableData([])
    setFilteredData([])
    setSearchPerformed(false)

    if (workOrder) {
      try {
        setLoading(true)
        // Fetch building names from cubic_meter_module
        const buildingResponse = await fetch(
          `${API_NATURAL.API_CUBIC_METER_FABRIACTION_DATABASESEARCH}/getDistinctBuildingNamesByWorkOrderFromCubicMeterModule/details?workOrder=${encodeURIComponent(workOrder)}`,
        )
        if (buildingResponse.ok) {
          const data = await buildingResponse.json()
          setBuildingNames(data || [])
          if (isInitialLoad && selectedFilters.buildingName && data.includes(selectedFilters.buildingName)) {
            handleBuildingNameChange(selectedFilters.buildingName, true)
          }
        } else {
          console.error("Error fetching building names:", buildingResponse.status)
          setBuildingNames([])
        }

        // Fetch sub-agency details
        const subAgencyDetails = await fetchSubAgencyDetails(workOrder)
        console.log("Setting sub-agency details in state:", subAgencyDetails) // Debug log

        setSelectedFiltersDisplay((prev) => {
          const newState = {
            ...prev,
            workOrder,
            buildingName: "",
            drawingNo: "",
            markNo: "",
            markQty: "",
            eachMarkLength: "",
            totalMarkLength: "",
            raNo: "Not assigned yet",
            serviceDescription: selectedFilters.serviceDescription || "",
            uom: selectedFilters.uom || "",
            dataModule: selectedFilters.dataModule || "",
            subAgencyName: subAgencyDetails.subAgencyName || "-",
            subAgencyWorkOrderName: subAgencyDetails.subAgencyWorkOrderName || "-",
          }
          console.log("Updated selectedFiltersDisplay:", newState) // Debug log
          return newState
        })
      } catch (error) {
        console.error("Error fetching building names:", error)
        toast.error("Error fetching building names: " + error.message)
        setBuildingNames([])
      } finally {
        setLoading(false)
      }
    }
  }

  // Handle Building Name selection - fetch drawing numbers from cubic_meter_module data
  const handleBuildingNameChange = async (buildingName, isInitialLoad = false) => {
    setSelectedBuildingName(buildingName)
    setSelectedDrawingNo("")
    setSelectedMarkNo("")
    setDrawingNumbers([])
    setMarkNumbers([])
    clearAutoPopulatedFields()
    setTableData([])
    setFilteredData([])
    setSearchPerformed(false)

    if (selectedWorkOrder && buildingName) {
      try {
        setLoading(true)
        // Get all records for this work order and building, then extract unique drawing numbers
        const response = await fetch(
          `${API_NATURAL.API_CUBIC_METER_FABRIACTION_DATABASESEARCH}/getCubicMeterModulesByWorkOrderAndBuildingName/details?workOrder=${encodeURIComponent(selectedWorkOrder)}&buildingName=${encodeURIComponent(buildingName)}`,
        )
        if (response.ok) {
          const data = await response.json()
          // Extract unique drawing numbers
          const uniqueDrawingNumbers = [
            ...new Set(data.map((item) => item.drawingNo).filter((drawingNo) => drawingNo && drawingNo.trim() !== "")),
          ]
          setDrawingNumbers(uniqueDrawingNumbers || [])
          if (isInitialLoad && selectedFilters.drawingNo && uniqueDrawingNumbers.includes(selectedFilters.drawingNo)) {
            handleDrawingNoChange(selectedFilters.drawingNo, true)
          }
        } else {
          console.error("Error fetching drawing numbers:", response.status)
          setDrawingNumbers([])
        }

        setSelectedFiltersDisplay((prev) => ({
          ...prev,
          buildingName,
          drawingNo: "",
          markNo: "",
          markQty: "",
          eachMarkLength: "",
          totalMarkLength: "",
          raNo: "Not assigned yet",
        }))
      } catch (error) {
        console.error("Error fetching drawing numbers:", error)
        toast.error("Error fetching drawing numbers: " + error.message)
        setDrawingNumbers([])
      } finally {
        setLoading(false)
      }
    }
  }

  // Handle Drawing No selection - fetch mark numbers from cubic_meter_module data
  const handleDrawingNoChange = async (drawingNo, isInitialLoad = false) => {
    setSelectedDrawingNo(drawingNo)
    setSelectedMarkNo("")
    setMarkNumbers([])
    clearAutoPopulatedFields()
    setTableData([])
    setFilteredData([])
    setSearchPerformed(false)

    if (selectedWorkOrder && selectedBuildingName && drawingNo) {
      try {
        setLoading(true)
        // Get all records for this work order, building, and drawing, then extract unique mark numbers
        const response = await fetch(
          `${API_NATURAL.API_CUBIC_METER_FABRIACTION_DATABASESEARCH}/getCubicMeterModulesByWorkOrderAndBuildingName/details?workOrder=${encodeURIComponent(selectedWorkOrder)}&buildingName=${encodeURIComponent(selectedBuildingName)}`,
        )
        if (response.ok) {
          const data = await response.json()
          // Filter by drawing number and extract unique mark numbers
          const filteredData = data.filter((item) => item.drawingNo === drawingNo)
          const uniqueMarkNumbers = [
            ...new Set(filteredData.map((item) => item.markNo).filter((markNo) => markNo && markNo.trim() !== "")),
          ]
          setMarkNumbers(uniqueMarkNumbers || [])
          if (isInitialLoad && selectedFilters.markNo && uniqueMarkNumbers.includes(selectedFilters.markNo)) {
            handleMarkNoChange(selectedFilters.markNo, true)
          }
        } else {
          console.error("Error fetching mark numbers:", response.status)
          setMarkNumbers([])
        }

        setSelectedFiltersDisplay((prev) => ({
          ...prev,
          drawingNo,
          markNo: "",
          markQty: "",
          eachMarkLength: "",
          totalMarkLength: "",
          raNo: "Not assigned yet",
        }))
      } catch (error) {
        console.error("Error fetching mark numbers:", error)
        toast.error("Error fetching mark numbers: " + error.message)
        setMarkNumbers([])
      } finally {
        setLoading(false)
      }
    }
  }

  // Handle Mark No selection and auto-populate fields from cubic_meter_module
  const handleMarkNoChange = async (markNo, isInitialLoad = false) => {
    setSelectedMarkNo(markNo)
    clearAutoPopulatedFields()
    setTableData([])
    setFilteredData([])
    setSearchPerformed(false)

    if (selectedWorkOrder && selectedBuildingName && selectedDrawingNo && markNo) {
      try {
        setLoading(true)
        // Fetch the specific record from cubic_meter_module to auto-populate fields
        const response = await fetch(
          `${API_NATURAL.API_CUBIC_METER_FABRIACTION_DATABASESEARCH}/getCubicMeterModulesByWorkOrderAndBuildingName/details?workOrder=${encodeURIComponent(selectedWorkOrder)}&buildingName=${encodeURIComponent(selectedBuildingName)}`,
        )
        if (response.ok) {
          const data = await response.json()
          const matchedData = data.find((item) => item.drawingNo === selectedDrawingNo && item.markNo === markNo)

          if (matchedData) {
            setMarkQty(matchedData.markQty || "")
            setEachMarkLength(matchedData.eachMarkLength || "")
            setTotalMarkLength(matchedData.totalMarkLength || "")

            // Check if there's already an assigned RA NO in cubic_meter_fab_module
            let assignedRaNo = "Not assigned yet"
            try {
              const fabModuleResponse = await fetch(
                `${API_NATURAL.API_CUBIC_METER_FABRIACTION_DATABASESEARCH}/getCubicMeterFabModulesByWorkOrderAndBuildingNameAndDrawingNoAndMarkNo/details?workOrder=${encodeURIComponent(selectedWorkOrder)}&buildingName=${encodeURIComponent(selectedBuildingName)}&drawingNo=${encodeURIComponent(selectedDrawingNo)}&markNo=${encodeURIComponent(markNo)}`,
              )
              if (fabModuleResponse.ok) {
                const fabData = await fabModuleResponse.json()
                if (Array.isArray(fabData) && fabData.length > 0) {
                  const fabRecord = fabData[0]
                  if (fabRecord.raNo && fabRecord.raNo.trim() !== "" && fabRecord.raNo !== "Not assigned yet") {
                    assignedRaNo = fabRecord.raNo
                    console.log("Found existing RA NO:", assignedRaNo)
                  }
                }
              }
            } catch (error) {
              console.log("No existing fab module records found, using default RA NO")
            }

            setSelectedFiltersDisplay((prev) => ({
              ...prev,
              markNo,
              markQty: matchedData.markQty || "",
              eachMarkLength: matchedData.eachMarkLength || "",
              totalMarkLength: matchedData.totalMarkLength || "",
              raNo: assignedRaNo,
            }))
          } else {
            clearAutoPopulatedFields()
          }
        } else {
          console.error("Error fetching mark data:", response.status)
          clearAutoPopulatedFields()
        }
      } catch (error) {
        console.error("Error fetching mark data:", error)
        toast.error("Error fetching mark data: " + error.message)
        clearAutoPopulatedFields()
      } finally {
        setLoading(false)
      }
    }
  }

  // Clear auto-populated fields
  const clearAutoPopulatedFields = () => {
    setMarkQty("")
    setEachMarkLength("")
    setTotalMarkLength("")
  }

  // Calculate total mark length based on each mark length and mark qty
  const calculateTotalMarkLength = (eachLength, qty) => {
    const length = Number.parseFloat(eachLength) || 0
    const quantity = Number.parseFloat(qty) || 0
    return (length * quantity).toFixed(3)
  }

  // Handle edit mark qty
  const handleEditMarkQty = () => {
    setEditingMarkQty(true)
    setEditMarkQtyValue(markQty)
  }

  // Handle save mark qty
  const handleSaveMarkQty = () => {
    if (!editMarkQtyValue || editMarkQtyValue.trim() === "") {
      toast.warning("Please enter a valid Mark Qty")
      return
    }

    setSavingMarkQty(true)
    try {
      // Update mark qty
      setMarkQty(editMarkQtyValue.trim())
      // Calculate and update total mark length
      const newTotalMarkLength = calculateTotalMarkLength(eachMarkLength, editMarkQtyValue.trim())
      setTotalMarkLength(newTotalMarkLength)

      // Update selected filters display
      setSelectedFiltersDisplay((prev) => ({
        ...prev,
        markQty: editMarkQtyValue.trim(),
        totalMarkLength: newTotalMarkLength,
      }))

      setEditingMarkQty(false)
      toast.success("Mark Qty updated successfully!")
    } catch (error) {
      console.error("Error updating mark qty:", error)
      toast.error("Error updating mark qty")
    } finally {
      setSavingMarkQty(false)
    }
  }

  // Handle cancel edit mark qty
  const handleCancelEditMarkQty = () => {
    setEditingMarkQty(false)
    setEditMarkQtyValue("")
  }

  // Initialize fabrication stages for a row
  const initializeFabricationStagesFromData = (id, rowData) => {
    setFabricationStages((prev) => ({
      ...prev,
      [id]: {
        cutting: false, // Always start with false for cubic_meter_module data
        fitUp: false,
        welding: false,
        finishing: false,
      },
    }))
  }

  // Handle fabrication stage checkbox change with sequential logic
  const handleStageChange = (id, stage, checked) => {
    setFabricationStages((prev) => {
      const currentStages = prev[id] || {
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
        [id]: newStages,
      }
    })
  }

  // Handle Assign RA NO button click
  const handleAssignRaNoClick = () => {
    setShowAssignRaNo(true)
  }

  // Handle Assign RA NO confirmation
  const handleAssignRaNoConfirm = async () => {
    if (!assignRaNoValue || assignRaNoValue.trim() === "") {
      toast.warning("Please enter RA NO value")
      return
    }

    setSavingAssignRaNo(true)
    try {
      setSelectedFiltersDisplay((prev) => ({
        ...prev,
        raNo: assignRaNoValue.trim(),
      }))

      setShowAssignRaNo(false)
      toast.success(`RA NO assigned: ${assignRaNoValue.trim()}`)
      setAssignRaNoValue("")
    } catch (error) {
      console.error("Error assigning RA NO:", error)
      toast.error("Error assigning RA NO: " + error.message)
    } finally {
      setSavingAssignRaNo(false)
    }
  }

  // Handle Assign RA NO cancellation
  const handleAssignRaNoCancel = () => {
    setShowAssignRaNo(false)
    setAssignRaNoValue("")
  }

  // Handle Finish All button click
  const handleFinishAllClick = async () => {
    if (filteredData.length === 0) {
      toast.warning("No data to finish")
      return
    }

    if (selectedFiltersDisplay.raNo === "Not assigned yet") {
      toast.warning("Please assign RA NO before finishing all")
      return
    }

    setSavingFinishAll(true)
    try {
      // First: Select all stages for all rows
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

      // Save fabrication entries to backend
      const fabricationEntries = filteredData.map((row) => ({
        orderId: selectedFilters.orderId || null,
        clientName: selectedFilters.clientName || "",
        workOrder: selectedFiltersDisplay.workOrder,
        buildingName: selectedFiltersDisplay.buildingName,
        drawingNo: selectedFiltersDisplay.drawingNo,
        markNo: selectedFiltersDisplay.markNo,
        markQty: Number.parseInt(selectedFiltersDisplay.markQty) || 0,
        eachMarkLength: Number.parseFloat(selectedFiltersDisplay.eachMarkLength) || 0.0,
        totalMarkLength: Number.parseFloat(selectedFiltersDisplay.totalMarkLength) || 0.0,
        raNo: selectedFiltersDisplay.raNo,
        itemNo: row.itemNo,
        section: row.section,
        lengthMm: Number.parseFloat(row.lengthMm) || 0.0,
        widthMm: Number.parseFloat(row.widthMm) || 0.0,
        heightMm: Number.parseFloat(row.heightMm) || 0.0,
        itemQty: Number.parseInt(row.itemQty) || 0,
        totalVolume: Number.parseFloat(row.totalVolume) || 0.0,
        remarks: row.remarks,
        cuttingStage: "Y",
        fitUpStage: "Y",
        weldingStage: "Y",
        finishingStage: "Y",
        serviceDescription: selectedFiltersDisplay.serviceDescription,
        uom: selectedFiltersDisplay.uom,
        dataModule: selectedFiltersDisplay.dataModule,
        createdBy: "system",
        lastUpdatedBy: "system",
        status: "ACTIVE",
      }))

      const response = await fetch(
        `${API_NATURAL.API_CUBIC_METER_FABRIACTION_DATABASESEARCH}/createCubicMeterFabModuleEntries/details`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(fabricationEntries),
        },
      )

      if (response.ok) {
        const result = await response.json()
        if (result.success) {
          // Fetch available mark nos from cubic_meter_fab_module for the popup
          await fetchAvailableMarkNos()
          setShowMoveToErectionPopup(true)
          toast.success("Fabrication data saved successfully!")
        } else {
          toast.error(result.message || "Failed to save fabrication data")
        }
      } else {
        const errorText = await response.text()
        toast.error(`Failed to save fabrication data: ${response.status} - ${errorText}`)
      }
    } catch (error) {
      console.error("Error in finish all:", error)
      toast.error("Error in finish all: " + error.message)
    } finally {
      setSavingFinishAll(false)
    }
  }

  // Fetch available mark nos from cubic_meter_fab_module
  const fetchAvailableMarkNos = async () => {
    try {
      const response = await fetch(
        `${API_NATURAL.API_CUBIC_METER_FABRIACTION_DATABASESEARCH}/getCubicMeterFabModulesByWorkOrderAndBuildingName/details?workOrder=${encodeURIComponent(selectedFiltersDisplay.workOrder)}&buildingName=${encodeURIComponent(selectedFiltersDisplay.buildingName)}`,
      )
      if (response.ok) {
        const data = await response.json()
        // Extract unique mark numbers
        const uniqueMarkNos = [
          ...new Set(data.map((item) => item.markNo).filter((markNo) => markNo && markNo.trim() !== "")),
        ]
        setAvailableMarkNos(uniqueMarkNos)
        // Pre-select current mark no
        setSelectedMarkNos([selectedFiltersDisplay.markNo])
      } else {
        console.error("Error fetching available mark nos:", response.status)
        setAvailableMarkNos([])
      }
    } catch (error) {
      console.error("Error fetching available mark nos:", error)
      setAvailableMarkNos([])
    }
  }

  // Handle Move to Erection confirmation
  const handleMoveToErectionConfirm = async () => {
    if (selectedMarkNos.length === 0) {
      toast.warning("Please select at least one Mark No")
      return
    }

    setSavingMoveToErection(true)
    try {
      // Fetch data for selected mark nos from cubic_meter_fab_module
      const fabricationData = []
      for (const markNo of selectedMarkNos) {
        const response = await fetch(
          `${API_NATURAL.API_CUBIC_METER_FABRIACTION_DATABASESEARCH}/getCubicMeterFabModulesByWorkOrderAndBuildingNameAndDrawingNoAndMarkNo/details?workOrder=${encodeURIComponent(selectedFiltersDisplay.workOrder)}&buildingName=${encodeURIComponent(selectedFiltersDisplay.buildingName)}&drawingNo=${encodeURIComponent(selectedFiltersDisplay.drawingNo)}&markNo=${encodeURIComponent(markNo)}`,
        )
        if (response.ok) {
          const data = await response.json()
          fabricationData.push(...data)
        }
      }

      // Transform data for erection module (remove fabrication stages)
      const erectionEntries = fabricationData.map((item) => ({
        orderId: item.orderId,
        clientName: item.clientName,
        workOrder: item.workOrder,
        buildingName: item.buildingName,
        drawingNo: item.drawingNo,
        markNo: item.markNo,
        markQty: item.markQty,
        eachMarkLength: item.eachMarkLength,
        totalMarkLength: item.totalMarkLength,
        raNo: item.raNo,
        itemNo: item.itemNo,
        section: item.section,
        lengthMm: item.lengthMm,
        widthMm: item.widthMm,
        heightMm: item.heightMm,
        itemQty: item.itemQty,
        totalVolume: item.totalVolume,
        remarks: item.remarks,
        serviceDescription: item.serviceDescription,
        uom: item.uom,
        dataModule: item.dataModule,
        createdBy: "system",
        lastUpdatedBy: "system",
        status: "ACTIVE",
      }))

      // Save to cubic_meter_erection_module
      const erectionResponse = await fetch(
        `${API_NATURAL.API_CUBIC_METER_FABRIACTION_DATABASESEARCH}/createCubicMeterErectionModuleEntries/cubic/details`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(erectionEntries),
        },
      )

      if (erectionResponse.ok) {
        const result = await erectionResponse.json()
        if (result.success) {
          setShowMoveToErectionPopup(false)
          toast.success(`Successfully moved ${selectedMarkNos.length} mark(s) to erection module!`)
          setSelectedMarkNos([])
        } else {
          toast.error(result.message || "Failed to move data to erection module")
        }
      } else {
        const errorText = await erectionResponse.text()
        toast.error(`Failed to move to erection: ${erectionResponse.status} - ${errorText}`)
      }
    } catch (error) {
      console.error("Error moving to erection:", error)
      toast.error("Error moving to erection: " + error.message)
    } finally {
      setSavingMoveToErection(false)
    }
  }

  // Handle Move to Erection cancellation
  const handleMoveToErectionCancel = () => {
    setShowMoveToErectionPopup(false)
    setSelectedMarkNos([])
  }

  // Handle mark no selection in popup
  const handleMarkNoSelection = (markNo, checked) => {
    if (checked) {
      setSelectedMarkNos((prev) => [...prev, markNo])
    } else {
      setSelectedMarkNos((prev) => prev.filter((m) => m !== markNo))
    }
  }

  // Handle search button click - now searches cubic_meter_module data
  const handleSearch = async () => {
    if (!selectedWorkOrder || !selectedBuildingName || !selectedDrawingNo || !selectedMarkNo) {
      toast.warning("Please select Work Order, Building Name, Drawing No, and Mark No to search")
      return
    }

    try {
      setLoading(true)
      // Use cubic_meter_module endpoint to get data for the selected criteria
      const response = await fetch(
        `${API_NATURAL.API_CUBIC_METER_FABRIACTION_DATABASESEARCH}/getCubicMeterModulesByWorkOrderAndBuildingName/details?workOrder=${encodeURIComponent(selectedWorkOrder)}&buildingName=${encodeURIComponent(selectedBuildingName)}`,
      )

      if (response.ok) {
        const data = await response.json()
        // Filter the data by drawing number and mark number
        const filteredData = data.filter(
          (item) => item.drawingNo === selectedDrawingNo && item.markNo === selectedMarkNo,
        )

        setTableData(filteredData)
        setFilteredData(filteredData)

        // Update selected filters display with actual data from the fetched record
        if (filteredData.length > 0) {
          const firstRecord = filteredData[0]
          // Check if there's already an assigned RA NO in cubic_meter_fab_module
          let assignedRaNo = "Not assigned yet"
          try {
            const fabModuleResponse = await fetch(
              `${API_NATURAL.API_CUBIC_METER_FABRIACTION_DATABASESEARCH}/getCubicMeterFabModulesByWorkOrderAndBuildingNameAndDrawingNoAndMarkNo/details?workOrder=${encodeURIComponent(selectedWorkOrder)}&buildingName=${encodeURIComponent(selectedBuildingName)}&drawingNo=${encodeURIComponent(selectedDrawingNo)}&markNo=${encodeURIComponent(selectedMarkNo)}`,
            )
            if (fabModuleResponse.ok) {
              const fabData = await fabModuleResponse.json()
              if (Array.isArray(fabData) && fabData.length > 0) {
                const fabRecord = fabData[0]
                if (fabRecord.raNo && fabRecord.raNo.trim() !== "" && fabRecord.raNo !== "Not assigned yet") {
                  assignedRaNo = fabRecord.raNo
                  console.log("Found existing RA NO during search:", assignedRaNo)
                  toast.info(`Previously assigned RA NO found: ${assignedRaNo}`)
                }
              }
            }
          } catch (error) {
            console.log("No existing fab module records found during search")
          }

          // Fetch sub-agency details again to ensure accuracy
          const subAgencyDetails = await fetchSubAgencyDetails(selectedWorkOrder)
          console.log("Sub-agency details during search:", subAgencyDetails) // Debug log

          setSelectedFiltersDisplay({
            workOrder: selectedWorkOrder,
            buildingName: selectedBuildingName,
            drawingNo: selectedDrawingNo,
            markNo: selectedMarkNo,
            markQty: firstRecord.markQty || "",
            eachMarkLength: firstRecord.eachMarkLength || "",
            totalMarkLength: firstRecord.totalMarkLength || "",
            raNo: assignedRaNo,
            serviceDescription: selectedFilters.serviceDescription || "",
            uom: selectedFilters.uom || "",
            dataModule: selectedFilters.dataModule || "",
            subAgencyName: subAgencyDetails.subAgencyName || "-",
            subAgencyWorkOrderName: subAgencyDetails.subAgencyWorkOrderName || "-",
          })
        } else {
          clearAutoPopulatedFields()
          setSelectedFiltersDisplay((prev) => ({
            ...prev,
            markQty: "",
            eachMarkLength: "",
            totalMarkLength: "",
            raNo: "Not assigned yet",
            subAgencyName: prev.subAgencyName || "-",
            subAgencyWorkOrderName: prev.subAgencyWorkOrderName || "-",
          }))
        }

        filteredData.forEach((row) => {
          initializeFabricationStagesFromData(row.id, row)
        })

        setSearchPerformed(true)
        toast.success(`Found ${filteredData.length} records`)
      } else {
        toast.error("Error searching data")
        setTableData([])
        setFilteredData([])
        setSearchPerformed(false)
      }
    } catch (error) {
      console.error("Error searching data:", error)
      toast.error("Error searching data: " + error.message)
      setTableData([])
      setFilteredData([])
      setSearchPerformed(false)
    } finally {
      setLoading(false)
    }
  }

  // Save fabrication stages to backend (not needed for cubic_meter_module, only for display)
  const handleSaveFabricationStages = async () => {
    // First: Select all stages for all rows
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

    toast.success("All fabrication stages selected successfully!")
  }

  // Handle edit button click (not applicable for cubic_meter_module data)
  const handleEdit = (row) => {
    toast.info(
      "Edit functionality not available for Cubic Meter Module data. Use 'Save to Reports' to create editable entries.",
    )
  }

  // Handle delete click (not applicable for cubic_meter_module data)
  const handleDeleteClick = (id) => {
    toast.info("Delete functionality not available for Cubic Meter Module data.")
  }

  // Format number for display
  const formatNumber = (value) => {
    if (value === null || value === undefined) return "-"
    return Number.parseFloat(value).toFixed(3)
  }

  return (
    <div className="cubic-container-orangeelephantmetruation">
      {/* Header */}
      <div className="cubic-header-appletigermetruation">
        <div className="cubic-title-bananalionmetruation">
          <h3>{getHeading()}</h3>
        </div>
        <div className="cubic-header-buttons">
          {onClear && (
            <button
              className="cubic-button-cherrybearmetruation cubic-clear-btn"
              onClick={onClear}
              style={{
                background: "linear-gradient(135deg, #e53e3e 0%, #c53030 100%)",
                marginRight: "10px",
              }}
            >
              <span>Clear</span>
            </button>
          )}
          {searchPerformed && (
            <button
              className="cubic-button-cherrybearmetruation cubic-assign-ra-btn"
              onClick={handleAssignRaNoClick}
              disabled={loading}
              style={{
                background: "linear-gradient(135deg, #4299e1 0%, #3182ce 100%)",
                marginRight: "10px",
              }}
            >
              <span>Assign RA NO</span>
            </button>
          )}
          <button
            className="cubic-button-cherrybearmetruation cubic-save-stages-btn"
            onClick={handleSaveFabricationStages}
            disabled={saving || loading || filteredData.length === 0}
          >
            {saving ? (
              <>
                <AiOutlineLoading3Quarters className="cubic-spin-icon-grapewolfmetruation" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <MdSave />
                <span>Save Stages</span>
              </>
            )}
          </button>
          <button
            className="cubic-button-cherrybearmetruation cubic-finish-all-btn"
            onClick={handleFinishAllClick}
            disabled={savingFinishAll || loading || filteredData.length === 0}
          >
            {savingFinishAll ? (
              <>
                <AiOutlineLoading3Quarters className="cubic-spin-icon-grapewolfmetruation" />
                <span>Finishing All...</span>
              </>
            ) : (
              <>
                <MdSave />
                <span>Finish All</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Filter Section */}
      <div className="cubic-filter-section-kiwifoxmetruation">
        <div className="cubic-filter-container-lemonrabbitmetruation">
          <div className="cubic-filter-row-limecatmetruation">
            <select
              className="cubic-dropdown-mangodogmetruation"
              value={selectedWorkOrder}
              onChange={(e) => handleWorkOrderChange(e.target.value)}
              disabled={loading}
            >
              <option value="">Select Work Order</option>
              {workOrders.map((workOrder, index) => (
                <option key={index} value={workOrder}>
                  {workOrder}
                </option>
              ))}
            </select>

            <select
              className="cubic-dropdown-mangodogmetruation"
              value={selectedBuildingName}
              onChange={(e) => handleBuildingNameChange(e.target.value)}
              disabled={!selectedWorkOrder || loading}
            >
              <option value="">Select Building Name</option>
              {buildingNames.map((buildingName, index) => (
                <option key={index} value={buildingName}>
                  {buildingName}
                </option>
              ))}
            </select>

            <select
              className="cubic-dropdown-mangodogmetruation"
              value={selectedDrawingNo}
              onChange={(e) => handleDrawingNoChange(e.target.value)}
              disabled={!selectedBuildingName || loading}
            >
              <option value="">Select Drawing No</option>
              {drawingNumbers.map((drawingNo, index) => (
                <option key={index} value={drawingNo}>
                  {drawingNo}
                </option>
              ))}
            </select>

            <select
              className="cubic-dropdown-mangodogmetruation"
              value={selectedMarkNo}
              onChange={(e) => handleMarkNoChange(e.target.value)}
              disabled={!selectedDrawingNo || loading}
            >
              <option value="">Select Mark No</option>
              {markNumbers.map((markNo, index) => (
                <option key={index} value={markNo}>
                  {markNo}
                </option>
              ))}
            </select>

            <input
              type="text"
              className="cubic-dropdown-mangodogmetruation cubic-readonly-input"
              value={eachMarkLength}
              placeholder="Each Mark Length"
              readOnly
            />

            <div
              className="cubic-mark-qty-container"
              style={{ position: "relative", display: "flex", alignItems: "center" }}
            >
              {editingMarkQty ? (
                <div style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%" }}>
                  <input
                    type="number"
                    className="cubic-dropdown-mangodogmetruation"
                    value={editMarkQtyValue}
                    onChange={(e) => setEditMarkQtyValue(e.target.value)}
                    placeholder="Enter Mark Qty"
                    disabled={savingMarkQty}
                    style={{ flex: 1 }}
                    autoFocus
                  />
                  <button
                    onClick={handleSaveMarkQty}
                    disabled={savingMarkQty || !editMarkQtyValue.trim()}
                    className="cubic-edit-save-button"
                    title="Save Mark Qty"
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
                    {savingMarkQty ? (
                      <AiOutlineLoading3Quarters className="cubic-spin-icon-grapewolfmetruation" size={16} />
                    ) : (
                      <MdCheck size={16} />
                    )}
                  </button>
                  <button
                    onClick={handleCancelEditMarkQty}
                    disabled={savingMarkQty}
                    className="cubic-edit-cancel-button"
                    title="Cancel Edit"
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
                <div style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%" }}>
                  <input
                    type="text"
                    className="cubic-dropdown-mangodogmetruation cubic-readonly-input"
                    value={markQty}
                    placeholder="Mark Qty"
                    readOnly
                    style={{ flex: 1 }}
                  />
                  <button
                    onClick={handleEditMarkQty}
                    className="cubic-edit-button"
                    title="Edit Mark Qty"
                    disabled={!markQty || loading}
                    style={{
                      background: "#4299e1",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      padding: "6px 8px",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      minWidth: "32px",
                      height: "32px",
                      opacity: !markQty || loading ? 0.5 : 1,
                    }}
                  >
                    <MdEdit size={16} />
                  </button>
                </div>
              )}
            </div>

            <div className="cubic-total-mark-length-container" style={{ position: "relative" }}>
              <input
                type="text"
                className="cubic-dropdown-mangodogmetruation cubic-readonly-input"
                value={totalMarkLength}
                placeholder="Total Mark Length"
                readOnly
                title={
                  eachMarkLength && markQty
                    ? `${eachMarkLength} × ${markQty} = ${totalMarkLength}`
                    : "Total Mark Length"
                }
              />
              {eachMarkLength && markQty && (
                <div
                  style={{
                    position: "absolute",
                    bottom: "-20px",
                    left: "0",
                    fontSize: "11px",
                    color: "#666",
                    fontStyle: "italic",
                  }}
                >
                  {eachMarkLength} × {markQty} = {totalMarkLength}
                </div>
              )}
            </div>

            <button
              className="cubic-search-button-peachsharkmetruation"
              onClick={handleSearch}
              disabled={loading || !selectedMarkNo}
            >
              <span>Search</span>
            </button>
          </div>
        </div>
      </div>

      {/* Selected Filters Display */}
      {searchPerformed && (
        <div className="cubic-selected-filters-section">
          <div className="cubic-selected-filters-container">
            <h4>Selected Filters:</h4>
            <div className="cubic-selected-filters-grid">
              <div className="cubic-filter-item">
                <span className="cubic-filter-label">Work Order:</span>
                <span className="cubic-filter-value">{selectedFiltersDisplay.workOrder}</span>
              </div>
              <div className="cubic-filter-item">
                <span className="cubic-filter-label">Building Name:</span>
                <span className="cubic-filter-value">{selectedFiltersDisplay.buildingName}</span>
              </div>
              <div className="cubic-filter-item">
                <span className="cubic-filter-label">Drawing No:</span>
                <span className="cubic-filter-value">{selectedFiltersDisplay.drawingNo}</span>
              </div>
              <div className="cubic-filter-item">
                <span className="cubic-filter-label">Mark No:</span>
                <span className="cubic-filter-value">{selectedFiltersDisplay.markNo}</span>
              </div>
              <div className="cubic-filter-item">
                <span className="cubic-filter-label">Each Mark Length:</span>
                <span className="cubic-filter-value">{selectedFiltersDisplay.eachMarkLength}</span>
              </div>
              <div className="cubic-filter-item">
                <span className="cubic-filter-label">Mark Qty:</span>
                <span className="cubic-filter-value">{selectedFiltersDisplay.markQty}</span>
              </div>
              <div className="cubic-filter-item">
                <span className="cubic-filter-label">Total Mark Length:</span>
                <span className="cubic-filter-value">{selectedFiltersDisplay.totalMarkLength}</span>
              </div>
              <div className="cubic-filter-item">
                <span className="cubic-filter-label">RA NO:</span>
                <span
                  className={`cubic-filter-value ${
                    selectedFiltersDisplay.raNo === "Not assigned yet"
                      ? "cubic-filter-value-unassigned"
                      : "cubic-filter-value-assigned"
                  }`}
                >
                  {selectedFiltersDisplay.raNo}
                  {selectedFiltersDisplay.raNo !== "Not assigned yet" && (
                    <span className="cubic-ra-assigned-tag">RA NO Assigned</span>
                  )}
                </span>
              </div>
              <div className="cubic-filter-item">
                <span className="cubic-filter-label">Service Description:</span>
                <span className="cubic-filter-value">{selectedFiltersDisplay.serviceDescription || "-"}</span>
              </div>
              <div className="cubic-filter-item">
                <span className="cubic-filter-label">UOM:</span>
                <span className="cubic-filter-value">{selectedFiltersDisplay.uom || "-"}</span>
              </div>
              <div className="cubic-filter-item">
                <span className="cubic-filter-label">Data Module:</span>
                <span className="cubic-filter-value">{selectedFiltersDisplay.dataModule || "-"}</span>
              </div>
              <div className="cubic-filter-item">
                <span className="cubic-filter-label">Sub Agency Name:</span>
                <span className="cubic-filter-value">{selectedFiltersDisplay.subAgencyName || "-"}</span>
              </div>
              <div className="cubic-filter-item">
                <span className="cubic-filter-label">Sub Agency Work Order Number:</span>
                <span className="cubic-filter-value">{selectedFiltersDisplay.subAgencyWorkOrderName || "-"}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Table Section */}
      <div className="cubic-table-container-plumhorsemetruation">
        {loading && (
          <div className="cubic-loading-overlay-strawberryzebrametruation">
            <div className="cubic-loading-spinner-watermelongiraffeemetruation">
              <AiOutlineLoading3Quarters />
            </div>
            <div className="cubic-loading-text-pineapplemonkeymetruation">Loading...</div>
          </div>
        )}
        <div className="cubic-table-wrapper-coconutpenguinmetruation">
          <table className="cubic-table-avocadokangaroometruation">
            <thead>
              <tr>
                <th>Items</th>
                <th>Item No</th>
                <th>Section</th>
                <th>Length(mm)</th>
                <th>Width(mm)</th>
                <th>Height(mm)</th>
                <th>Item Qty</th>
                <th>Total Volume (M3)</th>
                <th>Remarks</th>
                <th className="cubic-process-header">Cutting</th>
                <th className="cubic-process-header">Fit Up</th>
                <th className="cubic-process-header">Welding</th>
                <th className="cubic-process-header">Finishing</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((row) => (
                <tr key={`row_${row.id}`} className="cubic-table-row-papayaowlmetruation">
                  <td>
                    <div className="cubic-order-icon-dragonfruitpandametruation">
                      <IoMdOpen />
                    </div>
                  </td>
                  <td>{row.itemNo || "-"}</td>
                  <td>{row.section || "-"}</td>
                  <td>{formatNumber(row.lengthMm)}</td>
                  <td>{formatNumber(row.widthMm)}</td>
                  <td>{formatNumber(row.heightMm)}</td>
                  <td>{formatNumber(row.itemQty)}</td>
                  <td>{formatNumber(row.totalVolume)}</td>
                  <td>{row.remarks || "-"}</td>
                  {FABRICATION_STAGES.map((stage) => (
                    <td key={`${row.id}_${stage}`} className="cubic-process-cell">
                      <div className="cubic-checkbox-container">
                        <input
                          type="checkbox"
                          id={`${row.id}_${stage}`}
                          checked={fabricationStages[row.id]?.[stage] || false}
                          onChange={(e) => handleStageChange(row.id, stage, e.target.checked)}
                          className="cubic-process-checkbox"
                        />
                        <label
                          htmlFor={`${row.id}_${stage}`}
                          className="cubic-checkbox-label"
                          title={`Mark ${STAGE_LABELS[stage]} as ${
                            fabricationStages[row.id]?.[stage] ? "incomplete" : "complete"
                          }`}
                        />
                      </div>
                    </td>
                  ))}
                  <td>
                    <div className="cubic-actions-container-figdolphinmetruation">
                      <button
                        onClick={() => handleEdit(row)}
                        className="cubic-action-button-passionkoalametruation cubic-edit-button-lycheeoctopusmetruation"
                        title="Edit (Not available for Cubic Meter Module data)"
                      >
                        <MdEdit />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(row.id)}
                        className="cubic-action-button-passionkoalametruation cubic-delete-button-rambutanflamingometruation"
                        title="Delete (Not available for Cubic Meter Module data)"
                      >
                        <MdDelete />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredData.length === 0 && !loading && (
                <tr className="cubic-empty-row-duriansquirrelmetruation">
                  <td colSpan="14">
                    <div className="cubic-empty-state-jackfruitbutterflymetruation">
                      <div className="cubic-empty-text-starfruitbadgermetruation">
                        {searchPerformed
                          ? "No records found for the selected criteria."
                          : "Please select all filters and click Search to view records."}
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign RA NO Popup */}
      {showAssignRaNo && (
        <div className="cubic-popup-overlay-guavahamstermetruation">
          <div className="cubic-popup-container-longanhedgehogmetruation">
            <div className="cubic-popup-header-lycheeiguanametruation">
              <h3>Assign RA NO</h3>
              <button onClick={handleAssignRaNoCancel} className="cubic-popup-close-rambutanjaguarmetruation">
                ✕
              </button>
            </div>
            <div className="cubic-popup-content-duriankiwibirmetruation">
              <div className="cubic-multiselect-container-jackfruitllamametruation">
                <div className="cubic-multiselect-label-starfruitmousemetruation">Please enter the RA NO:</div>
                <div style={{ marginTop: "15px" }}>
                  <input
                    type="text"
                    placeholder="Enter RA NO"
                    value={assignRaNoValue}
                    onChange={(e) => setAssignRaNoValue(e.target.value)}
                    className="cubic-edit-input-breadfruitrabbitmetruation"
                    style={{ width: "100%", fontSize: "16px", padding: "12px" }}
                    disabled={savingAssignRaNo}
                  />
                </div>
              </div>
            </div>
            <div className="cubic-popup-actions-mangosteennightingalemetruation">
              <button
                onClick={handleAssignRaNoCancel}
                className="cubic-popup-button-tamarindottermetruation cubic-cancel-button-passionfruitporcupinemetruation"
              >
                Cancel
              </button>
              <button
                onClick={handleAssignRaNoConfirm}
                className="cubic-popup-button-tamarindottermetruation cubic-save-button-custardapplequailmetruation"
                disabled={savingAssignRaNo || !assignRaNoValue.trim()}
              >
                {savingAssignRaNo ? (
                  <>
                    <AiOutlineLoading3Quarters className="cubic-spin-icon-grapewolfmetruation" />
                    <span>Assigning...</span>
                  </>
                ) : (
                  <>
                    <MdSave />
                    <span>OK</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Move to Erection Popup */}
      {showMoveToErectionPopup && (
        <div className="cubic-popup-overlay-guavahamstermetruation">
          <div className="cubic-popup-container-longanhedgehogmetruation" style={{ maxWidth: "500px" }}>
            <div className="cubic-popup-header-lycheeiguanametruation">
              <h3>Move to Erection</h3>
              <button onClick={handleMoveToErectionCancel} className="cubic-popup-close-rambutanjaguarmetruation">
                ✕
              </button>
            </div>
            <div className="cubic-popup-content-duriankiwibirmetruation">
              <div className="cubic-multiselect-container-jackfruitllamametruation">
                <div className="cubic-multiselect-label-starfruitmousemetruation">
                  Select Mark Numbers to move to erection:
                </div>
                <div
                  style={{
                    marginTop: "15px",
                    maxHeight: "300px",
                    overflowY: "auto",
                    border: "1px solid #ddd",
                    borderRadius: "4px",
                    padding: "10px",
                  }}
                >
                  {availableMarkNos.map((markNo, index) => (
                    <label
                      key={index}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        padding: "8px",
                        cursor: "pointer",
                        borderBottom: "1px solid #f0f0f0",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={selectedMarkNos.includes(markNo)}
                        onChange={(e) => handleMarkNoSelection(markNo, e.target.checked)}
                        style={{ marginRight: "12px", transform: "scale(1.2)" }}
                      />
                      <span style={{ fontSize: "14px", fontWeight: "500" }}>{markNo}</span>
                    </label>
                  ))}
                  {availableMarkNos.length === 0 && (
                    <div style={{ textAlign: "center", color: "#666", padding: "20px" }}>No mark numbers available</div>
                  )}
                </div>
                <div style={{ marginTop: "10px", fontSize: "12px", color: "#666" }}>
                  Selected: {selectedMarkNos.length} mark(s)
                </div>
              </div>
            </div>
            <div className="cubic-popup-actions-mangosteennightingalemetruation">
              <button
                onClick={handleMoveToErectionCancel}
                className="cubic-popup-button-tamarindottermetruation cubic-cancel-button-passionfruitporcupinemetruation"
              >
                Cancel
              </button>
              <button
                onClick={handleMoveToErectionConfirm}
                className="cubic-popup-button-tamarindottermetruation cubic-save-button-custardapplequailmetruation"
                disabled={savingMoveToErection || selectedMarkNos.length === 0}
              >
                {savingMoveToErection ? (
                  <>
                    <AiOutlineLoading3Quarters className="cubic-spin-icon-grapewolfmetruation" />
                    <span>Moving...</span>
                  </>
                ) : (
                  <>
                    <MdSave />
                    <span>Move to Erection</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CubicMeterFabrication;