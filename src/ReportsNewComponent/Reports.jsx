import { useState, useEffect } from "react";
import { PenTool, Package2, ChevronDown, Search, X, Calendar, Filter, ArrowLeft } from "lucide-react";
import "../ReportsNewComponent/ReportsDesign.css";
import { VscListUnordered } from "react-icons/vsc";
import API_NATURAL from "../config/api";

const ReportTemplate = ({ selectedReportId, onBack }) => {
  const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`

  const [currentView, setCurrentView] = useState("detail") // Always show detail view
  const [selectedReport, setSelectedReport] = useState(selectedReportId)
  const [loading, setLoading] = useState(false)
  const [showTable, setShowTable] = useState(false)
  const [tableLoading, setTableLoading] = useState(false)

  // Order Status states - add service description
  const [selectedWorkOrder, setSelectedWorkOrder] = useState([])
  const [selectedOrderServiceDescription, setSelectedOrderServiceDescription] = useState([])

  // NEW: Backend data states for Order Status
  const [workOrderOptions, setWorkOrderOptions] = useState([])
  const [orderStatusData, setOrderStatusData] = useState([])
  const [orderStatusTotals, setOrderStatusTotals] = useState({
    workOrderQtyTotal: 0,
    completionQtyTotal: 0,
    balanceQtyTotal: 0,
  })

  // Drawing Status states - convert to arrays
  const [selectedBuildingName, setSelectedBuildingName] = useState([])
  const [selectedProjectName, setSelectedProjectName] = useState([])
  const [selectedServiceDescription, setSelectedServiceDescription] = useState([])

  // NEW: Drawing Status backend data states
  const [buildingNameOptions, setBuildingNameOptions] = useState([])
  const [projectNameOptions, setProjectNameOptions] = useState([])
  const [drawingStatusData, setDrawingStatusData] = useState([])
  const [drawingStatusTotals, setDrawingStatusTotals] = useState({
    totalMarkQty: 0,
    totalMarkWeight: 0,
    totalMarkWeightSum: 0,
  })

  // Material Requirement states - convert to arrays
  const [selectedDrawingNo, setSelectedDrawingNo] = useState([])

  // NEW: Material Requirement backend data states
  const [drawingNoOptions, setDrawingNoOptions] = useState([])
  const [materialRequirementData, setMaterialRequirementData] = useState([])
  const [materialRequirementTotals, setMaterialRequirementTotals] = useState({
    totalDrawingWeight: 0,
    totalScrapVisible: 0,
    totalScrapInvisible: 0,
    grandTotal: 0,
  })

  const reportBoxes = [
    {
      id: "order-status",
      title: "Order Status",
      icon: <VscListUnordered />,
      color: "blue",
    },
    {
      id: "drawings-status",
      title: "Drawings Status",
      icon: <PenTool />,
      color: "green",
    },
    {
      id: "material-requirement",
      title: "Material Requirement",
      icon: <Package2 />,
      color: "orange",
    },
  ]

  const serviceDescriptionOptions = [
    { value: "fabrication", label: "Fabrication Status" },
    { value: "erection", label: "Erection Status" },
    { value: "alignment", label: "Alignment Status" },
    { value: "painting", label: "Painting Status" },
  ]

  // Set the selected report on component mount
  useEffect(() => {
    if (selectedReportId) {
      setSelectedReport(selectedReportId)
      fetchWorkOrders()
    }
  }, [selectedReportId])

  // NEW: Auto-populate building name and project name when work order changes for drawings-status and material-requirement
  useEffect(() => {
    if (
      (selectedReport === "drawings-status" || selectedReport === "material-requirement") &&
      selectedWorkOrder.length > 0
    ) {
      autoPopulateFields()
    }
  }, [selectedWorkOrder, selectedReport])

  // NEW: Fetch drawing numbers when work order changes for material-requirement
  useEffect(() => {
    if (selectedReport === "material-requirement" && selectedWorkOrder.length > 0) {
      fetchDrawingNumbers()
    }
  }, [selectedWorkOrder, selectedReport])

  // NEW: Fetch work orders from bits_po_entry_header table
  const fetchWorkOrders = async () => {
    try {
      console.log("🔄 Fetching work orders from bits_po_entry_header table...")
      const response = await fetch(`${API_BASE_URL}/getworkorder/number`)
      if (response.ok) {
        const data = await response.json()
        console.log("✅ Raw work order data from database:", data)
        if (Array.isArray(data) && data.length > 0) {
          const formattedOptions = data.map((workOrder) => ({
            value: workOrder,
            label: workOrder,
          }))
          setWorkOrderOptions(formattedOptions)
          console.log("✅ Successfully fetched work orders from database:", formattedOptions)
        } else {
          console.warn("⚠️ No work orders found in database")
          setWorkOrderOptions([])
        }
      } else {
        console.error("❌ Failed to fetch work orders, status:", response.status)
        setWorkOrderOptions([])
      }
    } catch (error) {
      console.error("❌ Error fetching work orders:", error)
      setWorkOrderOptions([])
    }
  }

  // NEW: Fetch work order details with multiple encoding strategies
  const fetchWorkOrderDetails = async (workOrder) => {
    console.log(`🔄 Fetching details for work order: ${workOrder}`)

    // Strategy 1: Try Base64 encoding
    try {
      const base64WorkOrder = btoa(workOrder)
      console.log(`🔄 Trying Base64 encoding: ${base64WorkOrder}`)
      const response = await fetch(`${API_BASE_URL}/getworkorder/base64/${base64WorkOrder}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      })
      if (response.ok) {
        const data = await response.json()
        console.log("✅ Work order details from Base64 method:", data)
        return data
      }
    } catch (error) {
      console.log("Base64 method failed, trying next strategy...")
    }

    // Strategy 2: Try POST request
    try {
      console.log(`🔄 Trying POST request method`)
      const response = await fetch(`${API_BASE_URL}/getworkorder/number`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ workOrder: workOrder }),
      })
      if (response.ok) {
        const data = await response.json()
        console.log("✅ Work order details from POST method:", data)
        return data
      }
    } catch (error) {
      console.log("POST method failed, trying next strategy...")
    }

    // Strategy 3: Try enhanced path matching
    try {
      const encodedWorkOrder = encodeURIComponent(workOrder)
      console.log(`🔄 Trying enhanced path matching: ${encodedWorkOrder}`)
      const response = await fetch(`${API_BASE_URL}/getworkorder/number/${encodedWorkOrder}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      })
      if (response.ok) {
        const data = await response.json()
        console.log("✅ Work order details from enhanced method:", data)
        return data
      }
    } catch (error) {
      console.log("Enhanced method failed, trying next strategy...")
    }

    // Strategy 4: Try search endpoint with special character handling
    try {
      const searchTerm = workOrder.replace(/\//g, "_SLASH_").replace(/\\/g, "_BACKSLASH_")
      console.log(`🔄 Trying search with special chars: ${searchTerm}`)
      const response = await fetch(`${API_BASE_URL}/getworkorder/search/${searchTerm}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      })
      if (response.ok) {
        const data = await response.json()
        console.log("✅ Work order details from search method:", data)
        return data
      }
    } catch (error) {
      console.log("Search method failed...")
    }

    console.log("❌ All methods failed for work order:", workOrder)
    return null
  }

  // NEW: Auto-populate building name and project name based on selected work orders
  const autoPopulateFields = async () => {
    try {
      const uniqueBuildingNames = new Set()
      const uniqueProjectNames = new Set()

      for (const workOrder of selectedWorkOrder) {
        const workOrderDetails = await fetchWorkOrderDetails(workOrder)
        if (workOrderDetails) {
          if (workOrderDetails.plantLocation) {
            uniqueBuildingNames.add(workOrderDetails.plantLocation)
          }
          if (workOrderDetails.department) {
            uniqueProjectNames.add(workOrderDetails.department)
          }
        }
      }

      // Set building name options and auto-select
      const buildingOptions = Array.from(uniqueBuildingNames).map((name) => ({
        value: name,
        label: name,
      }))
      setBuildingNameOptions(buildingOptions)
      setSelectedBuildingName(Array.from(uniqueBuildingNames))

      // Set project name options and auto-select
      const projectOptions = Array.from(uniqueProjectNames).map((name) => ({
        value: name,
        label: name,
      }))
      setProjectNameOptions(projectOptions)
      setSelectedProjectName(Array.from(uniqueProjectNames))

      console.log("✅ Auto-populated building names:", Array.from(uniqueBuildingNames))
      console.log("✅ Auto-populated project names:", Array.from(uniqueProjectNames))
    } catch (error) {
      console.error("❌ Error auto-populating fields:", error)
    }
  }

  // NEW: Fetch drawing numbers for material requirement
  const fetchDrawingNumbers = async () => {
    try {
      console.log("🔄 Fetching drawing numbers for selected work orders...")
      const allDrawingNumbers = new Set()

      for (const workOrder of selectedWorkOrder) {
        const workOrderDetails = await fetchWorkOrderDetails(workOrder)
        if (workOrderDetails && workOrderDetails.orderId) {
          // Fetch drawing entries for this order_id
          const response = await fetch(`${API_BASE_URL}/getAllBitsDrawingEntries/details?page=0&size=1000`)
          if (response.ok) {
            const data = await response.json()
            const filteredEntries = data.content
              ? data.content.filter((entry) => entry.orderId === workOrderDetails.orderId)
              : []

            filteredEntries.forEach((entry) => {
              if (entry.drawingNo) {
                allDrawingNumbers.add(entry.drawingNo)
              }
            })
          }
        }
      }

      const drawingOptions = Array.from(allDrawingNumbers).map((drawingNo) => ({
        value: drawingNo,
        label: drawingNo,
      }))
      setDrawingNoOptions(drawingOptions)
      console.log("✅ Fetched drawing numbers:", Array.from(allDrawingNumbers))
    } catch (error) {
      console.error("❌ Error fetching drawing numbers:", error)
      setDrawingNoOptions([])
    }
  }

  // NEW: Fetch lines data by order ID
  const fetchLinesByOrderId = async (orderId) => {
    try {
      console.log(`🔄 Fetching lines for order ID: ${orderId}`)
      const response = await fetch(`${API_BASE_URL}/getBitsLinesByOrderId/details?orderId=${orderId}`)
      if (response.ok) {
        const data = await response.json()
        console.log("✅ Lines data:", data)
        return data
      } else {
        console.error("❌ Failed to fetch lines data")
        return []
      }
    } catch (error) {
      console.error("❌ Error fetching lines data:", error)
      return []
    }
  }

  // NEW: Fetch completion data from bits_drawing_entry by order ID
  const fetchCompletionDataByOrderId = async (orderId) => {
    try {
      console.log(`🔄 Fetching completion data for order ID: ${orderId}`)
      // Using the drawing entry endpoint to get completion data
      const response = await fetch(`${API_BASE_URL}/getAllBitsDrawingEntries/details?page=0&size=1000`)
      if (response.ok) {
        const data = await response.json()
        console.log("✅ All drawing entries:", data)

        // Filter by orderId and calculate total completion
        const filteredEntries = data.content ? data.content.filter((entry) => entry.orderId === orderId) : []
        console.log("✅ Filtered drawing entries for orderId:", orderId, filteredEntries)

        // Calculate total marked weight for this order
        const totalMarkedWeight = filteredEntries.reduce((sum, entry) => {
          return sum + (Number.parseFloat(entry.totalMarkedWgt) || 0)
        }, 0)

        console.log("✅ Total completion weight for orderId:", orderId, "is:", totalMarkedWeight)
        return totalMarkedWeight
      } else {
        console.error("❌ Failed to fetch completion data")
        return 0
      }
    } catch (error) {
      console.error("❌ Error fetching completion data:", error)
      return 0
    }
  }

  // NEW: Fetch drawing entries by order ID for drawings status
  const fetchDrawingEntriesByOrderId = async (orderId) => {
    try {
      console.log(`🔄 Fetching drawing entries for order ID: ${orderId}`)
      const response = await fetch(`${API_BASE_URL}/getAllBitsDrawingEntries/details?page=0&size=1000`)
      if (response.ok) {
        const data = await response.json()
        const filteredEntries = data.content ? data.content.filter((entry) => entry.orderId === orderId) : []
        console.log("✅ Drawing entries for orderId:", orderId, filteredEntries)
        return filteredEntries
      } else {
        console.error("❌ Failed to fetch drawing entries")
        return []
      }
    } catch (error) {
      console.error("❌ Error fetching drawing entries:", error)
      return []
    }
  }

  // NEW: Process order status data
  const processOrderStatusData = async (selectedWorkOrders) => {
    try {
      setTableLoading(true)
      const allOrderData = []
      let totalWorkOrderQty = 0
      let totalCompletionQty = 0
      let totalBalanceQty = 0

      for (const workOrder of selectedWorkOrders) {
        console.log(`🔄 Processing work order: ${workOrder}`)

        // Get work order details to get order_id
        const workOrderDetails = await fetchWorkOrderDetails(workOrder)
        if (!workOrderDetails || !workOrderDetails.orderId) {
          console.warn(`⚠️ Could not get order ID for work order: ${workOrder}`)
          continue
        }

        const orderId = workOrderDetails.orderId
        console.log(`✅ Got order ID: ${orderId} for work order: ${workOrder}`)

        // Get lines data for this order
        const linesData = await fetchLinesByOrderId(orderId)
        console.log(`✅ Got ${linesData.length} lines for order ID: ${orderId}`)

        // Get completion data for this order
        const completionWeight = await fetchCompletionDataByOrderId(orderId)
        console.log(`✅ Got completion weight: ${completionWeight} for order ID: ${orderId}`)

        // Process each line
        linesData.forEach((line, index) => {
          const workOrderQty = Number.parseFloat(line.qty) || 0
          const completionQty = completionWeight // Using total completion weight for all lines
          const balanceQty = workOrderQty - completionQty

          const processedLine = {
            slNo: line.serNo || `${index + 1}`,
            serviceCode: line.serviceCode || "-",
            serviceDescription: line.serviceDesc || "-",
            uom: line.uom || "-",
            workOrderQty: workOrderQty,
            completionQty: completionQty,
            balanceQty: balanceQty,
            workOrder: workOrder,
            orderId: orderId,
          }

          allOrderData.push(processedLine)

          // Add to totals
          totalWorkOrderQty += workOrderQty
          totalCompletionQty += completionQty
          totalBalanceQty += balanceQty
        })
      }

      console.log("✅ Processed all order data:", allOrderData)

      setOrderStatusData(allOrderData)
      setOrderStatusTotals({
        workOrderQtyTotal: totalWorkOrderQty,
        completionQtyTotal: totalCompletionQty,
        balanceQtyTotal: totalBalanceQty,
      })
    } catch (error) {
      console.error("❌ Error processing order status data:", error)
      setOrderStatusData([])
      setOrderStatusTotals({
        workOrderQtyTotal: 0,
        completionQtyTotal: 0,
        balanceQtyTotal: 0,
      })
    } finally {
      setTableLoading(false)
    }
  }

  // NEW: Process drawing status data
  const processDrawingStatusData = async (selectedWorkOrders) => {
    try {
      setTableLoading(true)
      const allDrawingData = []
      let totalMarkQty = 0
      let totalMarkWeight = 0
      let totalMarkWeightSum = 0

      for (const workOrder of selectedWorkOrders) {
        console.log(`🔄 Processing drawing status for work order: ${workOrder}`)

        // Get work order details to get order_id
        const workOrderDetails = await fetchWorkOrderDetails(workOrder)
        if (!workOrderDetails || !workOrderDetails.orderId) {
          console.warn(`⚠️ Could not get order ID for work order: ${workOrder}`)
          continue
        }

        const orderId = workOrderDetails.orderId
        console.log(`✅ Got order ID: ${orderId} for work order: ${workOrder}`)

        // Get drawing entries for this order
        const drawingEntries = await fetchDrawingEntriesByOrderId(orderId)
        console.log(`✅ Got ${drawingEntries.length} drawing entries for order ID: ${orderId}`)

        // Process each drawing entry
        drawingEntries.forEach((entry) => {
          const markQty = Number.parseFloat(entry.markedQty) || 0
          const markWeight = Number.parseFloat(entry.markWeight) || 0
          const totalMarkWeightValue = Number.parseFloat(entry.totalMarkedWgt) || 0

          const processedEntry = {
            drawingNo: entry.drawingNo || "-",
            markNo: entry.markNo || "-",
            markQty: markQty,
            markWeight: markWeight,
            totalMarkWeight: totalMarkWeightValue,
            workOrder: workOrder,
            orderId: orderId,
          }

          allDrawingData.push(processedEntry)

          // Add to totals
          totalMarkQty += markQty
          totalMarkWeight += markWeight
          totalMarkWeightSum += totalMarkWeightValue
        })
      }

      console.log("✅ Processed all drawing data:", allDrawingData)

      setDrawingStatusData(allDrawingData)
      setDrawingStatusTotals({
        totalMarkQty: totalMarkQty,
        totalMarkWeight: totalMarkWeight,
        totalMarkWeightSum: totalMarkWeightSum,
      })
    } catch (error) {
      console.error("❌ Error processing drawing status data:", error)
      setDrawingStatusData([])
      setDrawingStatusTotals({
        totalMarkQty: 0,
        totalMarkWeight: 0,
        totalMarkWeightSum: 0,
      })
    } finally {
      setTableLoading(false)
    }
  }

  // NEW: Process material requirement data - NO CALCULATIONS, just show DB values as-is
  const processMaterialRequirementData = async (selectedWorkOrders) => {
    try {
      setTableLoading(true)
      const allMaterialData = []
      let totalDrawingWeight = 0
      let totalScrapVisible = 0
      let totalScrapInvisible = 0
      let grandTotal = 0

      for (const workOrder of selectedWorkOrders) {
        console.log(`🔄 Processing material requirement for work order: ${workOrder}`)

        // Get work order details to get order_id
        const workOrderDetails = await fetchWorkOrderDetails(workOrder)
        if (!workOrderDetails || !workOrderDetails.orderId) {
          console.warn(`⚠️ Could not get order ID for work order: ${workOrder}`)
          continue
        }

        const orderId = workOrderDetails.orderId
        console.log(`✅ Got order ID: ${orderId} for work order: ${workOrder}`)

        // Get drawing entries for this order
        const drawingEntries = await fetchDrawingEntriesByOrderId(orderId)
        console.log(`✅ Got ${drawingEntries.length} drawing entries for order ID: ${orderId}`)

        // Process each drawing entry individually (show duplicates) - GET SCRAP FROM WORK ORDER
        drawingEntries.forEach((entry) => {
          const sessionName = entry.sessionName || "Unknown"
          const totalMarkedWgt = Number.parseFloat(entry.totalMarkedWgt) || 0

          // Get scrap allowance values directly from work order details (bits_po_entry_header)
          const scrapVisible = Number.parseFloat(workOrderDetails.scrapAllowanceVisiblePercent) || 0
          const scrapInvisible = Number.parseFloat(workOrderDetails.scrapAllowanceInvisiblePercent) || 0
          const total = totalMarkedWgt + scrapVisible + scrapInvisible

          const processedEntry = {
            sectionName: sessionName,
            totalDrawingWeight: totalMarkedWgt,
            scrapAllowanceVisible: scrapVisible,
            scrapAllowanceInvisible: scrapInvisible,
            total: total,
            workOrder: workOrder,
            orderId: orderId,
          }

          allMaterialData.push(processedEntry)

          // Add to totals
          totalDrawingWeight += totalMarkedWgt
          totalScrapVisible += scrapVisible
          totalScrapInvisible += scrapInvisible
          grandTotal += total
        })
      }

      console.log("✅ Processed all material requirement data:", allMaterialData)

      setMaterialRequirementData(allMaterialData)
      setMaterialRequirementTotals({
        totalDrawingWeight: totalDrawingWeight,
        totalScrapVisible: totalScrapVisible,
        totalScrapInvisible: totalScrapInvisible,
        grandTotal: grandTotal,
      })
    } catch (error) {
      console.error("❌ Error processing material requirement data:", error)
      setMaterialRequirementData([])
      setMaterialRequirementTotals({
        totalDrawingWeight: 0,
        totalScrapVisible: 0,
        totalScrapInvisible: 0,
        grandTotal: 0,
      })
    } finally {
      setTableLoading(false)
    }
  }

  const resetAllStates = () => {
    setSelectedWorkOrder([])
    setSelectedOrderServiceDescription([])
    setSelectedBuildingName([])
    setSelectedProjectName([])
    setSelectedServiceDescription([])
    setSelectedDrawingNo([])
    // NEW: Reset all backend data
    setOrderStatusData([])
    setOrderStatusTotals({
      workOrderQtyTotal: 0,
      completionQtyTotal: 0,
      balanceQtyTotal: 0,
    })
    setDrawingStatusData([])
    setDrawingStatusTotals({
      totalMarkQty: 0,
      totalMarkWeight: 0,
      totalMarkWeightSum: 0,
    })
    setMaterialRequirementData([])
    setMaterialRequirementTotals({
      totalDrawingWeight: 0,
      totalScrapVisible: 0,
      totalScrapInvisible: 0,
      grandTotal: 0,
    })
    setBuildingNameOptions([])
    setProjectNameOptions([])
    setDrawingNoOptions([])
  }

  const handleMultiSelectChange = (value, currentValues, setter, type) => {
    const options = getOptionsForDropdown(type)
    if (value === "select-all") {
      // Toggle select all
      if (currentValues.length === options.length) {
        setter([])
      } else {
        setter(options.map((opt) => opt.value))
      }
    } else {
      // Toggle individual option
      if (currentValues.includes(value)) {
        setter(currentValues.filter((v) => v !== value))
      } else {
        setter([...currentValues, value])
      }
    }
  }

  const getOptionsForDropdown = (type) => {
    switch (type) {
      case "workOrder":
        // Return actual work orders from backend
        return workOrderOptions
      case "building":
        // NEW: Return auto-populated building names for drawings-status and material-requirement
        if (selectedReport === "drawings-status" || selectedReport === "material-requirement") {
          return buildingNameOptions
        }
        return [
          { value: "Building-A", label: "Building A" },
          { value: "Building-B", label: "Building B" },
          { value: "Building-C", label: "Building C" },
          { value: "Building-D", label: "Building D" },
        ]
      case "project":
        // NEW: Return auto-populated project names for drawings-status and material-requirement
        if (selectedReport === "drawings-status" || selectedReport === "material-requirement") {
          return projectNameOptions
        }
        return [
          { value: "Project-Alpha", label: "Project Alpha" },
          { value: "Project-Beta", label: "Project Beta" },
          { value: "Project-Gamma", label: "Project Gamma" },
          { value: "Project-Delta", label: "Project Delta" },
          { value: "Project-Omega", label: "Project Omega" },
        ]
      case "service":
        return serviceDescriptionOptions
      case "drawing":
        // NEW: Return fetched drawing numbers for material-requirement
        if (selectedReport === "material-requirement") {
          return drawingNoOptions
        }
        return [
          { value: "DWG-001", label: "DWG-001" },
          { value: "DWG-002", label: "DWG-002" },
          { value: "DWG-003", label: "DWG-003" },
          { value: "DWG-004", label: "DWG-004" },
        ]
      default:
        return []
    }
  }

  const handleShowTable = () => {
    if (selectedReport === "order-status" && selectedWorkOrder.length === 0) return
    if (
      selectedReport === "drawings-status" &&
      (selectedWorkOrder.length === 0 ||
        selectedBuildingName.length === 0 ||
        selectedProjectName.length === 0 ||
        selectedServiceDescription.length === 0)
    )
      return
    if (
      selectedReport === "material-requirement" &&
      (selectedWorkOrder.length === 0 ||
        selectedProjectName.length === 0 ||
        selectedBuildingName.length === 0 ||
        selectedDrawingNo.length === 0)
    )
      return

    setTableLoading(true)
    setShowTable(true)

    // NEW: Process data based on report type
    if (selectedReport === "order-status") {
      processOrderStatusData(selectedWorkOrder)
    } else if (selectedReport === "drawings-status") {
      processDrawingStatusData(selectedWorkOrder)
    } else if (selectedReport === "material-requirement") {
      processMaterialRequirementData(selectedWorkOrder)
    } else {
      setTimeout(() => {
        setTableLoading(false)
      }, 1000)
    }
  }

  const handleClearSearch = () => {
    setShowTable(false)
    resetAllStates()
    setTableLoading(false)
  }

  const getStatusColumns = () => {
    const statusMap = {
      fabrication: {
        completedQty: "Fabrication Completed (Mark Qty)",
        completedWeight: "Fabrication Completed (Mark Weight)",
        balanceQty: "Fabrication Balance (Mark Qty)",
        balanceWeight: "Fabrication Balance (Mark Weight)",
      },
      erection: {
        completedQty: "Erection Completed (Mark Qty)",
        completedWeight: "Erection Completed (Mark Weight)",
        balanceQty: "Erection Balance (Mark Qty)",
        balanceWeight: "Erection Balance (Mark Weight)",
      },
      alignment: {
        completedQty: "Alignment Completed (Mark Qty)",
        completedWeight: "Alignment Balance (Mark Qty)",
        balanceQty: "Alignment Balance (Mark Qty)",
        balanceWeight: "Alignment Balance (Mark Weight)",
      },
      painting: {
        completedQty: "Painting Completed (Mark Qty)",
        completedWeight: "Painting Completed (Mark Weight)",
        balanceQty: "Painting Balance (Mark Qty)",
        balanceWeight: "Painting Balance (Mark Weight)",
      },
    }
    return statusMap[selectedServiceDescription] || null
  }

  const canShowSearchButton = () => {
    if (selectedReport === "order-status") {
      return selectedWorkOrder.length > 0
    }
    if (selectedReport === "drawings-status") {
      return (
        selectedWorkOrder.length > 0 &&
        selectedBuildingName.length > 0 &&
        selectedProjectName.length > 0 &&
        selectedServiceDescription.length > 0
      )
    }
    if (selectedReport === "material-requirement") {
      return (
        selectedWorkOrder.length > 0 &&
        selectedProjectName.length > 0 &&
        selectedBuildingName.length > 0 &&
        selectedDrawingNo.length > 0
      )
    }
    return false
  }

  const getActiveFilters = () => {
    const filters = []
    if (selectedWorkOrder.length > 0) filters.push({ label: "Work Order", value: selectedWorkOrder.join(", ") })
    if (selectedOrderServiceDescription.length > 0) {
      const serviceLabels = selectedOrderServiceDescription
        .map((val) => serviceDescriptionOptions.find((opt) => opt.value === val)?.label)
        .join(", ")
      filters.push({ label: "Order Service", value: serviceLabels })
    }
    if (selectedBuildingName.length > 0)
      filters.push({ label: "Building Name", value: selectedBuildingName.join(", ") })
    if (selectedProjectName.length > 0) filters.push({ label: "Project Name", value: selectedProjectName.join(", ") })
    if (selectedServiceDescription.length > 0) {
      const serviceLabels = selectedServiceDescription
        .map((val) => serviceDescriptionOptions.find((opt) => opt.value === val)?.label)
        .join(", ")
      filters.push({ label: "Service", value: serviceLabels })
    }
    if (selectedDrawingNo.length > 0) filters.push({ label: "Drawing No", value: selectedDrawingNo.join(", ") })
    return filters
  }

  const currentReport = selectedReport ? reportBoxes.find((box) => box.id === selectedReport) : null

  // Report Detail View
  return (
    <div className="tiger-reports-container">
      <div className="report-detail-view">
        {/* Back Button and Header */}
        <div className="report-detail-header">
          <button className="back-button" onClick={onBack}>
            <ArrowLeft size={20} style={{color:'#333'}} />
            <span style={{color:'#333'}}>Back to Reports</span>
          </button>
          <div className="report-detail-title">
            <div className={`deer-report-icon ${currentReport?.color}`}>{currentReport?.icon}</div>
            <h2>{currentReport?.title}</h2>
          </div>
        </div>

        {/* Filter Section */}
        <div className="panther-detail-section">
          <div className="zebra-filter-section">
            {/* Work Order Multi-Select Dropdown - Common for all */}
            <div className="giraffe-work-order-group">
              <label htmlFor="workOrder">Select Work Order</label>
              <div className="multi-select-wrapper">
                <div className="multi-select-display">
                  {selectedWorkOrder.length === 0 ? "Choose work order..." : `${selectedWorkOrder.length} selected`}
                  <ChevronDown className="monkey-select-icon" />
                </div>
                <div className="multi-select-dropdown">
                  <label className="multi-select-option">
                    <input
                      type="checkbox"
                      checked={selectedWorkOrder.length === getOptionsForDropdown("workOrder").length}
                      onChange={() =>
                        handleMultiSelectChange("select-all", selectedWorkOrder, setSelectedWorkOrder, "workOrder")
                      }
                    />
                    <span>Select All</span>
                  </label>
                  {getOptionsForDropdown("workOrder").map((option) => (
                    <label key={option.value} className="multi-select-option">
                      <input
                        type="checkbox"
                        checked={selectedWorkOrder.includes(option.value)}
                        onChange={() =>
                          handleMultiSelectChange(option.value, selectedWorkOrder, setSelectedWorkOrder, "workOrder")
                        }
                      />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Order Service Description Dropdown - Only for Order Status */}
            {selectedReport === "order-status" && (
              <div className="giraffe-work-order-group">
                <label htmlFor="orderServiceDescription">Select Service Description</label>
                <div className="multi-select-wrapper">
                  <div className="multi-select-display">
                    {selectedOrderServiceDescription.length === 0
                      ? "Choose service..."
                      : `${selectedOrderServiceDescription.length} selected`}
                    <ChevronDown className="monkey-select-icon" />
                  </div>
                  <div className="multi-select-dropdown">
                    <label className="multi-select-option">
                      <input
                        type="checkbox"
                        checked={selectedOrderServiceDescription.length === serviceDescriptionOptions.length}
                        onChange={() =>
                          handleMultiSelectChange(
                            "select-all",
                            selectedOrderServiceDescription,
                            setSelectedOrderServiceDescription,
                            "service",
                          )
                        }
                      />
                      <span>Select All</span>
                    </label>
                    {serviceDescriptionOptions.map((option) => (
                      <label key={option.value} className="multi-select-option">
                        <input
                          type="checkbox"
                          checked={selectedOrderServiceDescription.includes(option.value)}
                          onChange={() =>
                            handleMultiSelectChange(
                              option.value,
                              selectedOrderServiceDescription,
                              setSelectedOrderServiceDescription,
                              "service",
                            )
                          }
                        />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Building Name Dropdown - For Drawings Status and Material Requirement */}
            {/* {(selectedReport === "drawings-status" || selectedReport === "material-requirement") && (
              <div className="giraffe-work-order-group">
                <label htmlFor="buildingName">Select Building Name</label>
                <div className="multi-select-wrapper">
                  <div className="multi-select-display">
                    {selectedBuildingName.length === 0
                      ? "Choose building..."
                      : `${selectedBuildingName.length} selected`}
                    <ChevronDown className="monkey-select-icon" />
                  </div>
                  <div className="multi-select-dropdown">
                    <label className="multi-select-option">
                      <input
                        type="checkbox"
                        checked={selectedBuildingName.length === getOptionsForDropdown("building").length}
                        onChange={() =>
                          handleMultiSelectChange(
                            "select-all",
                            selectedBuildingName,
                            setSelectedBuildingName,
                            "building",
                          )
                        }
                      />
                      <span>Select All</span>
                    </label>
                    {getOptionsForDropdown("building").map((option) => (
                      <label key={option.value} className="multi-select-option">
                        <input
                          type="checkbox"
                          checked={selectedBuildingName.includes(option.value)}
                          onChange={() =>
                            handleMultiSelectChange(
                              option.value,
                              selectedBuildingName,
                              setSelectedBuildingName,
                              "building",
                            )
                          }
                        />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )} */}

            {/* Project Name Dropdown - For multiple reports */}
            {(selectedReport === "drawings-status" || selectedReport === "material-requirement") && (
              <div className="giraffe-work-order-group">
                <label htmlFor="projectName">Select Project Name</label>
                <div className="multi-select-wrapper">
                  <div className="multi-select-display">
                    {selectedProjectName.length === 0 ? "Choose project..." : `${selectedProjectName.length} selected`}
                    <ChevronDown className="monkey-select-icon" />
                  </div>
                  <div className="multi-select-dropdown">
                    <label className="multi-select-option">
                      <input
                        type="checkbox"
                        checked={selectedProjectName.length === getOptionsForDropdown("project").length}
                        onChange={() =>
                          handleMultiSelectChange("select-all", selectedProjectName, setSelectedProjectName, "project")
                        }
                      />
                      <span>Select All</span>
                    </label>
                    {getOptionsForDropdown("project").map((option) => (
                      <label key={option.value} className="multi-select-option">
                        <input
                          type="checkbox"
                          checked={selectedProjectName.includes(option.value)}
                          onChange={() =>
                            handleMultiSelectChange(
                              option.value,
                              selectedProjectName,
                              setSelectedProjectName,
                              "project",
                            )
                          }
                        />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Service Description Dropdown - Only for Drawings Status */}
            {selectedReport === "drawings-status" && (
              <div className="giraffe-work-order-group">
                <label htmlFor="serviceDescription">Select Service Description</label>
                <div className="multi-select-wrapper">
                  <div className="multi-select-display">
                    {selectedServiceDescription.length === 0
                      ? "Choose service..."
                      : `${selectedServiceDescription.length} selected`}
                    <ChevronDown className="monkey-select-icon" />
                  </div>
                  <div className="multi-select-dropdown">
                    <label className="multi-select-option">
                      <input
                        type="checkbox"
                        checked={selectedServiceDescription.length === getOptionsForDropdown("service").length}
                        onChange={() =>
                          handleMultiSelectChange(
                            "select-all",
                            selectedServiceDescription,
                            setSelectedServiceDescription,
                            "service",
                          )
                        }
                      />
                      <span>Select All</span>
                    </label>
                    {getOptionsForDropdown("service").map((option) => (
                      <label key={option.value} className="multi-select-option">
                        <input
                          type="checkbox"
                          checked={selectedServiceDescription.includes(option.value)}
                          onChange={() =>
                            handleMultiSelectChange(
                              option.value,
                              selectedServiceDescription,
                              setSelectedServiceDescription,
                              "service",
                            )
                          }
                        />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Drawing No Dropdown - For Material Requirement */}
            {selectedReport === "material-requirement" && (
              <div className="giraffe-work-order-group">
                <label htmlFor="drawingNo">Select Drawing No</label>
                <div className="multi-select-wrapper">
                  <div className="multi-select-display">
                    {selectedDrawingNo.length === 0 ? "Choose drawing..." : `${selectedDrawingNo.length} selected`}
                    <ChevronDown className="monkey-select-icon" />
                  </div>
                  <div className="multi-select-dropdown">
                    <label className="multi-select-option">
                      <input
                        type="checkbox"
                        checked={selectedDrawingNo.length === getOptionsForDropdown("drawing").length}
                        onChange={() =>
                          handleMultiSelectChange("select-all", selectedDrawingNo, setSelectedDrawingNo, "drawing")
                        }
                      />
                      <span>Select All</span>
                    </label>
                    {getOptionsForDropdown("drawing").map((option) => (
                      <label key={option.value} className="multi-select-option">
                        <input
                          type="checkbox"
                          checked={selectedDrawingNo.includes(option.value)}
                          onChange={() =>
                            handleMultiSelectChange(option.value, selectedDrawingNo, setSelectedDrawingNo, "drawing")
                          }
                        />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="snake-button-group">
              {canShowSearchButton() && (
                <button className="snake-search-btn" onClick={handleShowTable}>
                  <Search size={14} />
                  Search
                </button>
              )}
              {showTable && (
                <button className="snake-clear-btn" onClick={handleClearSearch}>
                  <X size={14} />
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Active Filters Display */}
          {showTable && getActiveFilters().length > 0 && (
            <div className="lion-active-filters">
              <div className="elephant-filters-header">
                <Filter size={16} />
                <span>Active Filters</span>
              </div>
              <div className="wolf-filters-list">
                {getActiveFilters().map((filter, index) => (
                  <div key={index} className="leopard-filter-tag">
                    <span className="cheetah-filter-label">{filter.label}:</span>
                    <span className="jaguar-filter-value">{filter.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Table/Data Display Section */}
          {showTable && (
            <div className="crocodile-table-section">
              {tableLoading ? (
                <div className="octopus-loading">
                  <div className="jellyfish-loading-spinner"></div>
                  <span>Loading data...</span>
                </div>
              ) : (
                <div className="kangaroo-table-wrapper">
                  <table className="koala-data-table">
                    <thead>
                      <tr>
                        {selectedReport === "order-status" ? (
                          <>
                            <th>SL.NO</th>
                            <th>Service Code</th>
                            <th>Service Description</th>
                            <th>UOM</th>
                            <th>Work Order Qty</th>
                            <th>Completion Qty</th>
                            <th>Balance Quantity</th>
                            {selectedOrderServiceDescription.includes("fabrication") && (
                              <>
                                <th>Fabrication Completed (Mark Qty)</th>
                                <th>Fabrication Completed (Mark Weight)</th>
                                <th>Fabrication Balance (Mark Qty)</th>
                                <th>Fabrication Balance (Mark Weight)</th>
                              </>
                            )}
                            {selectedOrderServiceDescription.includes("erection") && (
                              <>
                                <th>Erection Completed (Mark Qty)</th>
                                <th>Erection Completed (Mark Weight)</th>
                                <th>Erection Balance (Mark Qty)</th>
                                <th>Erection Balance (Mark Weight)</th>
                              </>
                            )}
                            {selectedOrderServiceDescription.includes("alignment") && (
                              <>
                                <th>Alignment Completed (Mark Qty)</th>
                                <th>Alignment Completed (Mark Weight)</th>
                                <th>Alignment Balance (Mark Qty)</th>
                                <th>Alignment Balance (Mark Weight)</th>
                              </>
                            )}
                            {selectedOrderServiceDescription.includes("painting") && (
                              <>
                                <th>Painting Completed (Mark Qty)</th>
                                <th>Painting Completed (Mark Weight)</th>
                                <th>Painting Balance (Mark Qty)</th>
                                <th>Painting Balance (Mark Weight)</th>
                              </>
                            )}
                          </>
                        ) : selectedReport === "drawings-status" ? (
                          <>
                            <th>Drawing No</th>
                            <th>Mark No</th>
                            <th>Mark Qty</th>
                            <th>Mark Weight</th>
                            <th>Total Mark Weight</th>
                            {getStatusColumns() && (
                              <>
                                <th>{getStatusColumns().completedQty}</th>
                                <th>{getStatusColumns().completedWeight}</th>
                                <th>{getStatusColumns().balanceQty}</th>
                                <th>{getStatusColumns().balanceWeight}</th>
                              </>
                            )}
                          </>
                        ) : selectedReport === "material-requirement" ? (
                          <>
                            <th>Section Name</th>
                            <th>Total Drawing Weight</th>
                            <th>Scrap Allowance Visible</th>
                            <th>Scrap Allowance Invisible</th>
                            <th>Total</th>
                          </>
                        ) : null}
                      </tr>
                    </thead>
                    <tbody>
                      {/* NEW: Show actual order status data */}
                      {selectedReport === "order-status" && orderStatusData.length > 0 ? (
                        <>
                          {orderStatusData.map((row, index) => (
                            <tr key={index}>
                              <td>{row.slNo}</td>
                              <td>{row.serviceCode}</td>
                              <td>{row.serviceDescription}</td>
                              <td>{row.uom}</td>
                              <td>{row.workOrderQty.toFixed(2)}</td>
                              <td>{row.completionQty.toFixed(2)}</td>
                              <td>{row.balanceQty.toFixed(2)}</td>
                              {selectedOrderServiceDescription.includes("fabrication") && (
                                <>
                                  <td>-</td>
                                  <td>-</td>
                                  <td>-</td>
                                  <td>-</td>
                                </>
                              )}
                              {selectedOrderServiceDescription.includes("erection") && (
                                <>
                                  <td>-</td>
                                  <td>-</td>
                                  <td>-</td>
                                  <td>-</td>
                                </>
                              )}
                              {selectedOrderServiceDescription.includes("alignment") && (
                                <>
                                  <td>-</td>
                                  <td>-</td>
                                  <td>-</td>
                                  <td>-</td>
                                </>
                              )}
                              {selectedOrderServiceDescription.includes("painting") && (
                                <>
                                  <td>-</td>
                                  <td>-</td>
                                  <td>-</td>
                                  <td>-</td>
                                </>
                              )}
                            </tr>
                          ))}
                          {/* NEW: Totals row */}
                          <tr className="total-row">
                            <td colSpan="4">
                              <strong>TOTAL</strong>
                            </td>
                            <td>
                              <strong>{orderStatusTotals.workOrderQtyTotal.toFixed(2)}</strong>
                            </td>
                            <td>
                              <strong>{orderStatusTotals.completionQtyTotal.toFixed(2)}</strong>
                            </td>
                            <td>
                              <strong>{orderStatusTotals.balanceQtyTotal.toFixed(2)}</strong>
                            </td>
                            {selectedOrderServiceDescription.includes("fabrication") && (
                              <>
                                <td>
                                  <strong>-</strong>
                                </td>
                                <td>
                                  <strong>-</strong>
                                </td>
                                <td>
                                  <strong>-</strong>
                                </td>
                                <td>
                                  <strong>-</strong>
                                </td>
                              </>
                            )}
                            {selectedOrderServiceDescription.includes("erection") && (
                              <>
                                <td>
                                  <strong>-</strong>
                                </td>
                                <td>
                                  <strong>-</strong>
                                </td>
                                <td>
                                  <strong>-</strong>
                                </td>
                                <td>
                                  <strong>-</strong>
                                </td>
                              </>
                            )}
                            {selectedOrderServiceDescription.includes("alignment") && (
                              <>
                                <td>
                                  <strong>-</strong>
                                </td>
                                <td>
                                  <strong>-</strong>
                                </td>
                                <td>
                                  <strong>-</strong>
                                </td>
                                <td>
                                  <strong>-</strong>
                                </td>
                              </>
                            )}
                            {selectedOrderServiceDescription.includes("painting") && (
                              <>
                                <td>
                                  <strong>-</strong>
                                </td>
                                <td>
                                  <strong>-</strong>
                                </td>
                                <td>
                                  <strong>-</strong>
                                </td>
                                <td>
                                  <strong>-</strong>
                                </td>
                              </>
                            )}
                          </tr>
                        </>
                      ) : selectedReport === "drawings-status" && drawingStatusData.length > 0 ? (
                        <>
                          {drawingStatusData.map((row, index) => (
                            <tr key={index}>
                              <td>{row.drawingNo}</td>
                              <td>{row.markNo}</td>
                              <td>{row.markQty.toFixed(2)}</td>
                              <td>{row.markWeight.toFixed(2)}</td>
                              <td>{row.totalMarkWeight.toFixed(2)}</td>
                              {getStatusColumns() && (
                                <>
                                  <td>-</td>
                                  <td>-</td>
                                  <td>-</td>
                                  <td>-</td>
                                </>
                              )}
                            </tr>
                          ))}
                          {/* NEW: Totals row for drawings status */}
                          <tr className="total-row">
                            <td colSpan="2">
                              <strong>TOTAL</strong>
                            </td>
                            <td>
                              <strong>{drawingStatusTotals.totalMarkQty.toFixed(2)}</strong>
                            </td>
                            <td>
                              <strong>{drawingStatusTotals.totalMarkWeight.toFixed(2)}</strong>
                            </td>
                            <td>
                              <strong>{drawingStatusTotals.totalMarkWeightSum.toFixed(2)}</strong>
                            </td>
                            {getStatusColumns() && (
                              <>
                                <td>
                                  <strong>-</strong>
                                </td>
                                <td>
                                  <strong>-</strong>
                                </td>
                                <td>
                                  <strong>-</strong>
                                </td>
                                <td>
                                  <strong>-</strong>
                                </td>
                              </>
                            )}
                          </tr>
                        </>
                      ) : selectedReport === "material-requirement" && materialRequirementData.length > 0 ? (
                        <>
                          {materialRequirementData.map((row, index) => (
                            <tr key={index}>
                              <td>{row.sectionName}</td>
                              <td>{row.totalDrawingWeight.toFixed(2)}</td>
                              <td>{row.scrapAllowanceVisible.toFixed(2)}</td>
                              <td>{row.scrapAllowanceInvisible.toFixed(2)}</td>
                              <td>{row.total.toFixed(2)}</td>
                            </tr>
                          ))}
                          {/* NEW: Totals row for material requirement */}
                          <tr className="total-row">
                            <td>
                              <strong>TOTAL</strong>
                            </td>
                            <td>
                              <strong>{materialRequirementTotals.totalDrawingWeight.toFixed(2)}</strong>
                            </td>
                            <td>
                              <strong>{materialRequirementTotals.totalScrapVisible.toFixed(2)}</strong>
                            </td>
                            <td>
                              <strong>{materialRequirementTotals.totalScrapInvisible.toFixed(2)}</strong>
                            </td>
                            <td>
                              <strong>{materialRequirementTotals.grandTotal.toFixed(2)}</strong>
                            </td>
                          </tr>
                        </>
                      ) : (
                        <tr>
                          <td
                            colSpan={
                              selectedReport === "order-status"
                                ? selectedOrderServiceDescription.length > 0
                                  ? 7 + selectedOrderServiceDescription.length * 4
                                  : "7"
                                : selectedReport === "drawings-status"
                                  ? "9"
                                  : "5"
                            }
                            className="panda-no-data"
                          >
                            <div className="flamingo-no-data-content">
                              <Calendar className="peacock-no-data-icon" />
                              <span>No data available. Connect to backend to load actual data.</span>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ReportTemplate;
