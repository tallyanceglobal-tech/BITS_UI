import { useState, useEffect, useRef } from "react"
import { ChevronDown, Search, X, Calendar, Filter, ArrowLeft, Eye, Download } from "lucide-react"
import { WiThermometerInternal } from "react-icons/wi"
import { ToastContainer, toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import axios from "axios"
import "../ReportsNewComponent/Reportemplatethree.css"
import API_NATURAL from "../config/api"

const ReportTemplateMeterPreFabricatedModule = ({ selectedReportId, onBack }) => {
  const [currentView, setCurrentView] = useState("detail")
  const [selectedReport, setSelectedReport] = useState(selectedReportId)
  const [loading, setLoading] = useState(false)
  const [showTable, setShowTable] = useState(false)
  const [tableLoading, setTableLoading] = useState(false)
  const [showPreview, setShowPreview] = useState(false)

  // Form states
  const [selectedVendorName, setSelectedVendorName] = useState([])
  const [selectedWorkOrder, setSelectedWorkOrder] = useState([])
  const [selectedDepartment, setSelectedDepartment] = useState([])
  const [selectedServiceDesc, setSelectedServiceDesc] = useState([])
  const [selectedRANo, setSelectedRANo] = useState([])
  const [reportDate, setReportDate] = useState(new Date().toISOString().split("T")[0])
  const [nameOfWork, setNameOfWork] = useState("")

  // Search states for dropdowns
  const [vendorNameSearch, setVendorNameSearch] = useState("")
  const [workOrderSearch, setWorkOrderSearch] = useState("")
  const [departmentSearch, setDepartmentSearch] = useState("")
  const [serviceDescSearch, setServiceDescSearch] = useState("")
  const [raNoSearch, setRaNoSearch] = useState("")

  // Dropdown visibility states
  const [showVendorDropdown, setShowVendorDropdown] = useState(false)
  const [showWorkOrderDropdown, setShowWorkOrderDropdown] = useState(false)
  const [showDepartmentDropdown, setShowDepartmentDropdown] = useState(false)
  const [showServiceDescDropdown, setShowServiceDescDropdown] = useState(false)
  const [showRaNoDropdown, setShowRaNoDropdown] = useState(false)

  // Refs for dropdown management
  const vendorDropdownRef = useRef(null)
  const workOrderDropdownRef = useRef(null)
  const departmentDropdownRef = useRef(null)
  const serviceDescDropdownRef = useRef(null)
  const raNoDropdownRef = useRef(null)

  // Options states
  const [vendorNameOptions, setVendorNameOptions] = useState([])
  const [workOrderOptions, setWorkOrderOptions] = useState([])
  const [departmentOptions, setDepartmentOptions] = useState([])
  const [serviceDescOptions, setServiceDescOptions] = useState([])
  const [raNoOptions, setRaNoOptions] = useState([])

  // Data states
  const [meterPreFabricatedData, setMeterPreFabricatedData] = useState([])
  const [nestedGroupedMeterPreFabricatedData, setNestedGroupedMeterPreFabricatedData] = useState({})

  const reportBoxes = [
    {
      id: "billing-meter-pre-fabricated",
      title: "Meter Pre Fabricated",
      icon: <WiThermometerInternal />,
      color: "red",
    },
  ]

  useEffect(() => {
    if (selectedReportId) {
      setSelectedReport(selectedReportId)
    }
    // Fetch initial data
    fetchVendorNames()
    fetchWorkOrders()
  }, [selectedReportId])

  // Fetch vendor names from vendor_profile table
  const fetchVendorNames = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_NATURAL.VENDOR_REPORT_FABRICATION_ALL}`)
      console.log("Vendor names response:", response.data)

      if (response.data && Array.isArray(response.data)) {
        const vendorNamesData = response.data.map((vendor) => ({
          value: vendor.companyName,
          label: vendor.companyName,
        }))
        setVendorNameOptions(vendorNamesData)
        console.log("Vendor names loaded:", vendorNamesData)
      } else {
        console.error("Invalid vendor names response format:", response.data)
        toast.error("Invalid vendor names response format")
      }
    } catch (error) {
      console.error("Error fetching vendor names:", error)
      toast.error("Failed to fetch vendor names")
    } finally {
      setLoading(false)
    }
  }

  // Fetch work orders from post_meter_pre_fabricated_module
  const fetchWorkOrders = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getDistinctWorkOrders`)
      if (response.data && response.data.success && Array.isArray(response.data.data)) {
        const workOrdersData = response.data.data.map((workOrder) => ({
          value: workOrder,
          label: workOrder,
        }))
        setWorkOrderOptions(workOrdersData)
      } else {
        console.error("Invalid work orders response format:", response.data)
        toast.error("Invalid work orders response format")
      }
    } catch (error) {
      console.error("Error fetching work orders:", error)
      toast.error("Failed to fetch work orders")
    } finally {
      setLoading(false)
    }
  }

  // Fetch departments based on selected work orders
  const fetchDepartments = async (workOrders) => {
    try {
      const departmentSet = new Set()

      for (const workOrder of workOrders) {
        try {
          const response = await axios.get(`${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getDistinctDepartmentsByWorkOrder/details`, {
            params: { workOrder },
          })
          if (response.data && response.data.success && Array.isArray(response.data.data)) {
            response.data.data.forEach((dept) => departmentSet.add(dept))
          }
        } catch (error) {
          console.error(`Error fetching departments for work order ${workOrder}:`, error)
        }
      }

      const departmentsData = Array.from(departmentSet).map((dept) => ({
        value: dept,
        label: dept,
      }))

      setDepartmentOptions(departmentsData)
      setSelectedDepartment(Array.from(departmentSet))
    } catch (error) {
      console.error("Error fetching departments:", error)
      toast.error("Failed to fetch departments")
    }
  }

  // Fetch service descriptions based on selected work orders
  const fetchServiceDescriptions = async (workOrders) => {
    try {
      const serviceDescSet = new Set()

      for (const workOrder of workOrders) {
        try {
          const response = await axios.get(`${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getDistinctServiceDescriptionsByWorkOrder/details`, {
            params: { workOrder },
          })
          if (response.data && response.data.success && Array.isArray(response.data.data)) {
            response.data.data.forEach((desc) => serviceDescSet.add(desc))
          }
        } catch (error) {
          console.error(`Error fetching service descriptions for work order ${workOrder}:`, error)
        }
      }

      const serviceDescData = Array.from(serviceDescSet).map((desc) => ({
        value: desc,
        label: desc,
      }))

      setServiceDescOptions(serviceDescData)
    } catch (error) {
      console.error("Error fetching service descriptions:", error)
      toast.error("Failed to fetch service descriptions")
    }
  }

  // Fetch RA numbers based on selected work orders
  const fetchRANumbers = async (workOrders) => {
    try {
      const raNoSet = new Set()

      for (const workOrder of workOrders) {
        try {
          const response = await axios.get(`${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getDistinctRaNosByWorkOrder/details`, {
            params: { workOrder },
          })
          if (response.data && response.data.success && Array.isArray(response.data.data)) {
            response.data.data.forEach((raNo) => raNoSet.add(raNo))
          }
        } catch (error) {
          console.error(`Error fetching RA numbers for work order ${workOrder}:`, error)
        }
      }

      const raNoData = Array.from(raNoSet).map((raNo) => ({
        value: raNo,
        label: raNo,
      }))

      setRaNoOptions(raNoData)
    } catch (error) {
      console.error("Error fetching RA numbers:", error)
      toast.error("Failed to fetch RA numbers")
    }
  }

  // Auto-populate when work order changes
  useEffect(() => {
    if (selectedWorkOrder.length > 0) {
      fetchDepartments(selectedWorkOrder)
      fetchServiceDescriptions(selectedWorkOrder)
      fetchRANumbers(selectedWorkOrder)
    } else {
      setDepartmentOptions([])
      setSelectedDepartment([])
      setServiceDescOptions([])
      setSelectedServiceDesc([])
      setRaNoOptions([])
      setSelectedRANo([])
    }
  }, [selectedWorkOrder])

  // Fetch meter pre-fabricated data
  const fetchMeterPreFabricatedData = async () => {
    try {
      setTableLoading(true)
      const meterPreFabricatedEntries = []
      const nestedGroupedData = {}

      for (const workOrder of selectedWorkOrder) {
        for (const raNo of selectedRANo) {
          try {
            const response = await axios.get(`${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getPostMeterPreFabricatedModulesByWorkOrderAndRaNo/details`, {
              params: { workOrder, raNo },
            })

            if (response.data && response.data.success && Array.isArray(response.data.data)) {
              const workOrderData = response.data.data.map((entry, index) => ({
                slNo: index + 1,
                drawingNo: entry.drawingNo || "-",
                markNo: entry.markNo || "-",
                eachMarkLength: entry.eachMarkLength || 0,
                markQty: entry.markQty || 0,
                totalMarkLength: entry.totalMarkLength || 0,
                vehicleNumber: entry.vehicleNumber || "-",
                loadNumber: entry.loadNumber || "-",
                plotNumber: entry.plotNumber || "-",
                remarks: entry.remarks || "-",
                workOrder: entry.workOrder,
                raNo: entry.raNo,
                id: entry.id,
              }))

              // Group by work order and drawing/mark combinations
              workOrderData.forEach((item) => {
                if (!nestedGroupedData[item.workOrder]) {
                  nestedGroupedData[item.workOrder] = {}
                }

                const drawingMarkKey = `${item.drawingNo}_${item.markNo}`

                if (!nestedGroupedData[item.workOrder][drawingMarkKey]) {
                  nestedGroupedData[item.workOrder][drawingMarkKey] = {
                    drawingNo: item.drawingNo,
                    markNo: item.markNo,
                    vehicleNumber: item.vehicleNumber,
                    loadNumber: item.loadNumber,
                    plotNumber: item.plotNumber,
                    data: [],
                  }
                }

                nestedGroupedData[item.workOrder][drawingMarkKey].data.push(item)
              })

              meterPreFabricatedEntries.push(...workOrderData)
            }
          } catch (error) {
            console.error(`Error fetching data for work order ${workOrder} and RA ${raNo}:`, error)
          }
        }
      }

      // If no data, try fetching by RA number alone
      if (meterPreFabricatedEntries.length === 0) {
        for (const raNo of selectedRANo) {
          try {
            const response = await axios.get(`${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getPostMeterPreFabricatedModulesByRaNo/details`, {
              params: { raNo },
            })

            if (response.data && response.data.success && Array.isArray(response.data.data)) {
              const alternativeData = response.data.data.map((entry, index) => ({
                slNo: index + 1,
                drawingNo: entry.drawingNo || "-",
                markNo: entry.markNo || "-",
                eachMarkLength: entry.eachMarkLength || 0,
                markQty: entry.markQty || 0,
                totalMarkLength: entry.totalMarkLength || 0,
                vehicleNumber: entry.vehicleNumber || "-",
                loadNumber: entry.loadNumber || "-",
                plotNumber: entry.plotNumber || "-",
                remarks: entry.remarks || "-",
                workOrder: entry.workOrder,
                raNo: entry.raNo,
                id: entry.id,
              }))

              alternativeData.forEach((item) => {
                if (!nestedGroupedData[item.workOrder]) {
                  nestedGroupedData[item.workOrder] = {}
                }

                const drawingMarkKey = `${item.drawingNo}_${item.markNo}`

                if (!nestedGroupedData[item.workOrder][drawingMarkKey]) {
                  nestedGroupedData[item.workOrder][drawingMarkKey] = {
                    drawingNo: item.drawingNo,
                    markNo: item.markNo,
                    vehicleNumber: item.vehicleNumber,
                    loadNumber: item.loadNumber,
                    plotNumber: item.plotNumber,
                    data: [],
                  }
                }

                nestedGroupedData[item.workOrder][drawingMarkKey].data.push(item)
              })

              meterPreFabricatedEntries.push(...alternativeData)
            }
          } catch (error) {
            console.error("Error fetching data with alternative method:", error)
          }
        }
      }

      setMeterPreFabricatedData(meterPreFabricatedEntries)
      setNestedGroupedMeterPreFabricatedData(nestedGroupedData)

      let totalCombinations = 0
      Object.keys(nestedGroupedData).forEach((workOrder) => {
        totalCombinations += Object.keys(nestedGroupedData[workOrder]).length
      })

      if (meterPreFabricatedEntries.length > 0) {
        toast.success(
          `Loaded ${meterPreFabricatedEntries.length} entries from ${Object.keys(nestedGroupedData).length} work order(s) with ${totalCombinations} drawing/mark combinations`,
        )
      } else {
        toast.warning("No meter pre-fabricated data found for the selected criteria")
      }
    } catch (error) {
      console.error("Error fetching meter pre-fabricated data:", error)
      toast.error("Failed to fetch meter pre-fabricated data")
      setMeterPreFabricatedData([])
      setNestedGroupedMeterPreFabricatedData({})
    } finally {
      setTableLoading(false)
    }
  }

  const handleMultiSelectChange = (value, currentValues, setter, type) => {
    const options = getOptionsForDropdown(type)
    if (value === "select-all") {
      if (currentValues.length === options.length) {
        setter([])
      } else {
        setter(options.map((opt) => opt.value))
      }
    } else {
      if (currentValues.includes(value)) {
        setter(currentValues.filter((v) => v !== value))
      } else {
        setter([...currentValues, value])
      }
    }
  }

  const getOptionsForDropdown = (type) => {
    switch (type) {
      case "vendorName":
        return vendorNameOptions
      case "workOrder":
        return workOrderOptions
      case "department":
        return departmentOptions
      case "serviceDesc":
        return serviceDescOptions
      case "ra":
        return raNoOptions
      default:
        return []
    }
  }

  const getFilteredOptions = (type, searchTerm) => {
    const options = getOptionsForDropdown(type)
    if (!searchTerm) return options
    return options.filter((option) => option.label.toLowerCase().includes(searchTerm.toLowerCase()))
  }

  const handleShowTable = () => {
    if (selectedWorkOrder.length === 0 || selectedRANo.length === 0) {
      toast.warning("Please select Work Order and RA Number")
      return
    }
    fetchMeterPreFabricatedData()
    setShowTable(true)
  }

  const handleClearSearch = () => {
    setShowTable(false)
    setSelectedVendorName([])
    setSelectedWorkOrder([])
    setSelectedDepartment([])
    setSelectedServiceDesc([])
    setSelectedRANo([])
    setMeterPreFabricatedData([])
    setNestedGroupedMeterPreFabricatedData({})
    setTableLoading(false)

    setVendorNameSearch("")
    setWorkOrderSearch("")
    setDepartmentSearch("")
    setServiceDescSearch("")
    setRaNoSearch("")

    setShowVendorDropdown(false)
    setShowWorkOrderDropdown(false)
    setShowDepartmentDropdown(false)
    setShowServiceDescDropdown(false)
    setShowRaNoDropdown(false)

    setDepartmentOptions([])
    setServiceDescOptions([])
    setRaNoOptions([])
  }

  const canShowSearchButton = () => {
    return selectedWorkOrder.length > 0 && selectedRANo.length > 0
  }

  const getActiveFilters = () => {
    const filters = []
    if (selectedVendorName.length > 0) filters.push({ label: "Vendor Name", value: selectedVendorName.join(", ") })
    if (selectedWorkOrder.length > 0) filters.push({ label: "Work Order", value: selectedWorkOrder.join(", ") })
    if (selectedDepartment.length > 0) filters.push({ label: "Department", value: selectedDepartment.join(", ") })
    if (selectedServiceDesc.length > 0)
      filters.push({ label: "Service Description", value: selectedServiceDesc.join(", ") })
    if (selectedRANo.length > 0) filters.push({ label: "RA No", value: selectedRANo.join(", ") })
    return filters
  }

  const handlePreview = () => {
    setShowPreview(true)
  }

  const handleDownload = () => {
    const htmlContent = generateReportHTML()
    const blob = new Blob([htmlContent], { type: "text/html" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `Meter-Pre-Fabricated-Report-${reportDate}-${selectedWorkOrder.join("-")}.html`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success("Report downloaded successfully!")
  }

  const generateReportHTML = () => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Meter Pre Fabricated Report</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 20px;
            background: white;
            color: #000;
        }
        .report-header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 3px solid #0ea5e9;
            padding-bottom: 20px;
        }
        .report-title {
            font-size: 28px;
            font-weight: 800;
            color: #1f2937;
            margin: 0 0 10px 0;
            text-transform: uppercase;
            letter-spacing: 2px;
        }
        .report-subtitle {
            font-size: 18px;
            color: #6b7280;
            margin: 0;
            font-weight: 600;
        }
        .project-info {
            margin-bottom: 30px;
            background: #f9fafb;
            padding: 20px;
            border-radius: 8px;
            border: 2px solid #e5e7eb;
        }
        .info-row {
            display: flex;
            margin-bottom: 12px;
            align-items: center;
            font-size: 14px;
        }
        .info-row:last-child {
            margin-bottom: 0;
        }
        .info-label {
            font-weight: 700;
            color: #1f2937;
            min-width: 180px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            font-size: 13px;
        }
        .info-value {
            color: #374151;
            font-weight: 600;
            flex: 1;
        }
        .table-container {
            overflow-x: auto;
            margin-bottom: 30px;
            border-radius: 8px;
            border: 2px solid #e5e7eb;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        table {
            width: 100%;
            border-collapse: collapse;
            min-width: 1000px;
            background: white;
            font-size: 12px;
        }
        th {
            background: linear-gradient(135deg, #1f2937, #111827);
            color: white;
            padding: 12px 8px;
            text-align: center;
            border: 1px solid #374151;
            font-weight: 600;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        td {
            padding: 10px 8px;
            border: 1px solid #e5e7eb;
            font-size: 11px;
            text-align: center;
            white-space: nowrap;
            font-weight: 500;
        }
        tbody tr:nth-child(even) {
            background: #f9fafb;
        }
        tbody tr:hover {
            background: #f3f4f6;
        }
        .total-row {
            background: linear-gradient(135deg, #0ea5e9, #0284c7) !important;
            font-weight: 700 !important;
            color: white !important;
        }
        .total-row td {
            font-weight: 700;
            color: white !important;
            background: linear-gradient(135deg, #0ea5e9, #0284c7) !important;
            border: 1px solid #0284c7;
        }
        .empty-row td {
            padding: 10px;
            border: none;
            background: transparent;
        }
        .signature-section {
            text-align: center;
            margin-top: 50px;
            border-top: 3px solid #0ea5e9;
            padding-top: 30px;
        }
        .company-name {
            font-size: 18px;
            font-weight: 700;
            color: #1f2937;
            margin-bottom: 40px;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .signature-line {
            margin: 40px auto 10px auto;
            border-bottom: 2px solid #1f2937;
            width: 200px;
        }
        .signature-text {
            font-size: 14px;
            color: #6b7280;
            font-style: italic;
            font-weight: 500;
        }
        @media print {
            body { margin: 0; }
            .table-container { box-shadow: none; }
        }
    </style>
</head>
<body>
    <div class="report-header">
        <h1 class="report-title">METER PRE FABRICATED REPORT</h1>
        <p class="report-subtitle">Bellary Infrastructure Pvt Ltd</p>
    </div>
    
    <div class="project-info">
        ${
          selectedVendorName.length > 0
            ? `
        <div class="info-row">
            <span class="info-label">Vendor Name:</span>
            <span class="info-value">${selectedVendorName.join(", ")}</span>
        </div>`
            : ""
        }
        <div class="info-row">
            <span class="info-label">Service Description:</span>
            <span class="info-value">${selectedServiceDesc.length > 0 ? selectedServiceDesc.join(", ") : "Not Selected"}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Name of Work:</span>
            <span class="info-value">${nameOfWork || "Meter Pre Fabrication"}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Department:</span>
            <span class="info-value">${selectedDepartment.join(", ") || "Not Selected"}</span>
        </div>
        <div class="info-row">
            <span class="info-label">RA NO:</span>
            <span class="info-value">${selectedRANo.join(", ") || "Not Selected"}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Work Order & Date:</span>
            <span class="info-value">${selectedWorkOrder.join(", ")} Dt. ${reportDate}</span>
        </div>
    </div>
    
    <div class="table-container">
        <table>
            <thead>
                <tr>
                    <th>Drawing No</th>
                    <th>Mark No</th>
                    <th>Each Mark Length</th>
                    <th>Mark Qty</th>
                    <th>Total Mark Length</th>
                    <th>Vehicle Number</th>
                    <th>Load No</th>
                    <th>Plot Number</th>
                    <th>Remarks</th>
                </tr>
            </thead>
            <tbody>
                ${generateTableBodyHTML()}
            </tbody>
        </table>
    </div>
    
    <div class="signature-section">
        <div class="company-name">For Bellary Infrastructure Pvt Ltd</div>
        <div class="signature-line"></div>
        <div class="signature-text">Authorized Signature</div>
    </div>
</body>
</html>
    `
  }

  const generateTableBodyHTML = () => {
    if (Object.keys(nestedGroupedMeterPreFabricatedData).length === 0) {
      return `
        <tr>
            <td colspan="9" style="text-align: center; padding: 40px; color: #6b7280;">
                No meter pre-fabricated data available
            </td>
        </tr>
      `
    }

    let html = ""
    let globalIndex = 0
    const workOrders = Object.keys(nestedGroupedMeterPreFabricatedData)

    workOrders.forEach((workOrder, workOrderIndex) => {
      const workOrderGroups = nestedGroupedMeterPreFabricatedData[workOrder]
      const drawingMarkKeys = Object.keys(workOrderGroups)

      drawingMarkKeys.forEach((drawingMarkKey, groupIndex) => {
        const groupData = workOrderGroups[drawingMarkKey].data

        if (groupData.length > 0) {
          if (workOrderIndex > 0 || groupIndex > 0) {
            html += `
              <tr class="empty-row">
                  <td colspan="9">&nbsp;</td>
              </tr>
              <tr class="empty-row">
                  <td colspan="9">&nbsp;</td>
              </tr>
            `
          }

          const firstItem = groupData[0]
          html += `
            <tr>
                <td rowspan="${groupData.length}">${getUniqueDrawingNoForGroup(workOrder, drawingMarkKey)}</td>
                <td rowspan="${groupData.length}">${getUniqueMarkNoForGroup(workOrder, drawingMarkKey)}</td>
                <td>${firstItem.eachMarkLength.toFixed(2)}</td>
                <td>${firstItem.markQty}</td>
                <td>${firstItem.totalMarkLength.toFixed(2)}</td>
                <td rowspan="${groupData.length}">${getUniqueVehicleNumberForGroup(workOrder, drawingMarkKey)}</td>
                <td rowspan="${groupData.length}">${getUniqueLoadNumberForGroup(workOrder, drawingMarkKey)}</td>
                <td rowspan="${groupData.length}">${getUniquePlotNumberForGroup(workOrder, drawingMarkKey)}</td>
                <td>${firstItem.remarks}</td>
            </tr>
          `
          globalIndex++

          groupData.slice(1).forEach((item) => {
            html += `
              <tr>
                  <td>${item.eachMarkLength.toFixed(2)}</td>
                  <td>${item.markQty}</td>
                  <td>${item.totalMarkLength.toFixed(2)}</td>
                  <td>${item.remarks}</td>
              </tr>
            `
            globalIndex++
          })

          const groupTotals = calculateTotalsForGroup(workOrder, drawingMarkKey)
          html += `
            <tr class="total-row">
                <td colspan="4"></td>
                <td><strong>${groupTotals.totalMarkLength.toFixed(2)}</strong></td>
                <td colspan="3"></td>
                <td>-</td>
            </tr>
          `
        }
      })
    })

    if (Object.keys(nestedGroupedMeterPreFabricatedData).length > 0) {
      const grandTotal = calculateGrandTotal()
      html += `
        <tr style="background-color: white; font-weight: bold; border-top: 3px solid #0ea5e9;">
            <td colspan="4" style="text-align: right; padding: 15px; font-size: 14px; font-weight: bold;">TOTAL:</td>
            <td style="padding: 15px; font-size: 14px; font-weight: bold; color: #0ea5e9;">${grandTotal.toFixed(2)}</td>
            <td colspan="3"></td>
            <td style="padding: 15px;">-</td>
        </tr>
      `
    }

    return html
  }

  const calculateGrandTotal = () => {
    let grandTotal = 0
    const workOrders = Object.keys(nestedGroupedMeterPreFabricatedData)

    workOrders.forEach((workOrder) => {
      const workOrderGroups = nestedGroupedMeterPreFabricatedData[workOrder]
      const drawingMarkKeys = Object.keys(workOrderGroups)

      drawingMarkKeys.forEach((drawingMarkKey) => {
        const groupTotals = calculateTotalsForGroup(workOrder, drawingMarkKey)
        grandTotal += groupTotals.totalMarkLength
      })
    })

    return grandTotal
  }

  const currentReport = selectedReport ? reportBoxes.find((box) => box.id === selectedReport) : null

  const MultiSelectDropdown = ({
    label,
    selectedValues,
    options,
    onSelectionChange,
    searchTerm,
    onSearchChange,
    type,
    showDropdown,
    setShowDropdown,
    dropdownRef,
  }) => {
    const [isHovered, setIsHovered] = useState(false)
    const [isFocused, setIsFocused] = useState(false)

    const shouldShowDropdown = showDropdown || isHovered || isFocused

    return (
      <div
        className="measurement-work-order-group"
        ref={dropdownRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <label>{label}</label>
        <div className="measurement-multi-select-wrapper">
          <div
            className="measurement-multi-select-display"
            onClick={() => setShowDropdown(!showDropdown)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            tabIndex={0}
          >
            {selectedValues.length === 0 ? "Select..." : `${selectedValues.length} selected`}
            <ChevronDown className="measurement-select-icon" />
          </div>
          {shouldShowDropdown && (
            <div
              className="measurement-multi-select-dropdown"
              style={{ display: "block" }}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              <div className="measurement-dropdown-search">
                <input
                  type="text"
                  placeholder={`Search ${label.toLowerCase()}...`}
                  value={searchTerm}
                  onChange={(e) => {
                    e.stopPropagation()
                    onSearchChange(e.target.value)
                  }}
                  className="measurement-search-input"
                  onClick={(e) => e.stopPropagation()}
                  onFocus={(e) => {
                    e.stopPropagation()
                    setIsFocused(true)
                  }}
                  onBlur={(e) => {
                    e.stopPropagation()
                    setTimeout(() => setIsFocused(false), 200)
                  }}
                />
              </div>

              <label className="measurement-multi-select-option">
                <input
                  type="checkbox"
                  checked={selectedValues.length === getFilteredOptions(type, searchTerm).length}
                  onChange={() => handleMultiSelectChange("select-all", selectedValues, onSelectionChange, type)}
                />
                <span>Select All</span>
              </label>

              {getFilteredOptions(type, searchTerm).map((option) => (
                <label key={option.value} className="measurement-multi-select-option">
                  <input
                    type="checkbox"
                    checked={selectedValues.includes(option.value)}
                    onChange={() => handleMultiSelectChange(option.value, selectedValues, onSelectionChange, type)}
                  />
                  <span>{option.label}</span>
                </label>
              ))}

              {getFilteredOptions(type, searchTerm).length === 0 && searchTerm && (
                <div className="measurement-no-options">No options found</div>
              )}
            </div>
          )}
        </div>
      </div>
    )
  }

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        vendorDropdownRef.current &&
        !vendorDropdownRef.current.contains(event.target) &&
        workOrderDropdownRef.current &&
        !workOrderDropdownRef.current.contains(event.target) &&
        departmentDropdownRef.current &&
        !departmentDropdownRef.current.contains(event.target) &&
        serviceDescDropdownRef.current &&
        !serviceDescDropdownRef.current.contains(event.target) &&
        raNoDropdownRef.current &&
        !raNoDropdownRef.current.contains(event.target)
      ) {
        setShowVendorDropdown(false)
        setShowWorkOrderDropdown(false)
        setShowDepartmentDropdown(false)
        setShowServiceDescDropdown(false)
        setShowRaNoDropdown(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  const getUniqueDrawingNoForGroup = (workOrder, drawingMarkKey) => {
    const groupData = nestedGroupedMeterPreFabricatedData[workOrder]?.[drawingMarkKey]
    return groupData?.drawingNo || "-"
  }

  const getUniqueMarkNoForGroup = (workOrder, drawingMarkKey) => {
    const groupData = nestedGroupedMeterPreFabricatedData[workOrder]?.[drawingMarkKey]
    return groupData?.markNo || "-"
  }

  const getUniqueVehicleNumberForGroup = (workOrder, drawingMarkKey) => {
    const groupData = nestedGroupedMeterPreFabricatedData[workOrder]?.[drawingMarkKey]
    return groupData?.vehicleNumber || "-"
  }

  const getUniqueLoadNumberForGroup = (workOrder, drawingMarkKey) => {
    const groupData = nestedGroupedMeterPreFabricatedData[workOrder]?.[drawingMarkKey]
    return groupData?.loadNumber || "-"
  }

  const getUniquePlotNumberForGroup = (workOrder, drawingMarkKey) => {
    const groupData = nestedGroupedMeterPreFabricatedData[workOrder]?.[drawingMarkKey]
    return groupData?.plotNumber || "-"
  }

  const calculateTotalsForGroup = (workOrder, drawingMarkKey) => {
    const groupData = nestedGroupedMeterPreFabricatedData[workOrder]?.[drawingMarkKey]?.data || []
    return groupData.reduce(
      (totals, item) => ({
        totalMarkLength: totals.totalMarkLength + (item.totalMarkLength || 0),
      }),
      { totalMarkLength: 0 },
    )
  }

  const renderGroupedTableBody = () => {
    if (Object.keys(nestedGroupedMeterPreFabricatedData).length === 0) {
      return (
        <tr>
          <td colSpan="9" className="measurement-no-data">
            <div className="measurement-no-data-content">
              <Calendar className="measurement-no-data-icon" />
              <span>No meter pre-fabricated data available</span>
            </div>
          </td>
        </tr>
      )
    }

    const rows = []
    let globalIndex = 0
    const workOrders = Object.keys(nestedGroupedMeterPreFabricatedData)

    workOrders.forEach((workOrder, workOrderIndex) => {
      const workOrderGroups = nestedGroupedMeterPreFabricatedData[workOrder]
      const drawingMarkKeys = Object.keys(workOrderGroups)

      drawingMarkKeys.forEach((drawingMarkKey, groupIndex) => {
        const groupData = workOrderGroups[drawingMarkKey].data

        if (groupData.length > 0) {
          if (workOrderIndex > 0 || groupIndex > 0) {
            rows.push(
              <tr key={`empty-1-${workOrder}-${drawingMarkKey}`} className="empty-row">
                <td colSpan="9">&nbsp;</td>
              </tr>,
              <tr key={`empty-2-${workOrder}-${drawingMarkKey}`} className="empty-row">
                <td colSpan="9">&nbsp;</td>
              </tr>,
            )
          }

          const firstItem = groupData[0]
          rows.push(
            <tr key={`${workOrder}-${drawingMarkKey}-0`}>
              <td rowSpan={groupData.length}>{getUniqueDrawingNoForGroup(workOrder, drawingMarkKey)}</td>
              <td rowSpan={groupData.length}>{getUniqueMarkNoForGroup(workOrder, drawingMarkKey)}</td>
              <td>{firstItem.eachMarkLength.toFixed(2)}</td>
              <td>{firstItem.markQty}</td>
              <td>{firstItem.totalMarkLength.toFixed(2)}</td>
              <td rowSpan={groupData.length}>{getUniqueVehicleNumberForGroup(workOrder, drawingMarkKey)}</td>
              <td rowSpan={groupData.length}>{getUniqueLoadNumberForGroup(workOrder, drawingMarkKey)}</td>
              <td rowSpan={groupData.length}>{getUniquePlotNumberForGroup(workOrder, drawingMarkKey)}</td>
              <td>{firstItem.remarks}</td>
            </tr>,
          )
          globalIndex++

          groupData.slice(1).forEach((item, index) => {
            rows.push(
              <tr key={`${workOrder}-${drawingMarkKey}-${index + 1}`}>
                <td>{item.eachMarkLength.toFixed(2)}</td>
                <td>{item.markQty}</td>
                <td>{item.totalMarkLength.toFixed(2)}</td>
                <td>{item.remarks}</td>
              </tr>,
            )
            globalIndex++
          })

          const groupTotals = calculateTotalsForGroup(workOrder, drawingMarkKey)
          rows.push(
            <tr key={`total-${workOrder}-${drawingMarkKey}`} className="measurement-total-row">
              <td colSpan="4"></td>
              <td><strong>{groupTotals.totalMarkLength.toFixed(2)}</strong></td>
              <td colSpan="3"></td>
              <td>-</td>
            </tr>,
          )
        }
      })
    })

    if (Object.keys(nestedGroupedMeterPreFabricatedData).length > 0) {
      const grandTotal = calculateGrandTotal()
      rows.push(
        <tr key="grand-total" style={{ backgroundColor: "white", fontWeight: "bold", borderTop: "3px solid #0ea5e9" }}>
          <td colSpan="4" style={{ textAlign: "right", padding: "15px", fontSize: "14px", fontWeight: "bold" }}>
            TOTAL:
          </td>
          <td style={{ padding: "15px", fontSize: "14px", fontWeight: "bold", color: "#0ea5e9" }}>
            {grandTotal.toFixed(2)}
          </td>
          <td colSpan="3"></td>
          <td style={{ padding: "15px" }}>-</td>
        </tr>,
      )
    }

    return rows
  }

  const PreviewModal = () => (
    <div className="measurement-preview-modal-overlay">
      <div className="measurement-preview-modal-content">
        <div className="measurement-preview-modal-header">
          <h3 className="measurement-preview-modal-title">Meter Pre Fabricated Report - Preview</h3>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <button className="measurement-preview-download-btn" onClick={handleDownload}>
              <Download size={14} />
              Print
            </button>
            <button className="measurement-preview-close-btn" onClick={() => setShowPreview(false)}>
              ×
            </button>
          </div>
        </div>
        <div className="measurement-preview-content">
          <div className="measurement-preview-report-header">
            <h1 className="measurement-preview-report-title">METER PRE FABRICATED REPORT</h1>
            <p className="measurement-preview-report-subtitle">Bellary Infrastructure Pvt Ltd</p>
          </div>
          <div className="measurement-preview-project-info">
            {selectedVendorName.length > 0 && (
              <div className="measurement-preview-info-row">
                <span className="measurement-preview-info-label">Vendor Name:</span>
                <span className="measurement-preview-info-value">{selectedVendorName.join(", ")}</span>
              </div>
            )}
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">Service Description:</span>
              <span className="measurement-preview-info-value">
                {selectedServiceDesc.length > 0 ? selectedServiceDesc.join(", ") : "Not Selected"}
              </span>
            </div>
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">Name of Work:</span>
              <span className="measurement-preview-info-value">{nameOfWork || "Meter Pre Fabrication"}</span>
            </div>
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">Department:</span>
              <span className="measurement-preview-info-value">{selectedDepartment.join(", ") || "Not Selected"}</span>
            </div>
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">RA NO:</span>
              <span className="measurement-preview-info-value">{selectedRANo.join(", ") || "Not Selected"}</span>
            </div>
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">Work Order & Date:</span>
              <span className="measurement-preview-info-value">
                {selectedWorkOrder.join(", ")} Dt. {reportDate}
              </span>
            </div>
          </div>
          <div className="measurement-preview-table-container">
            <table className="measurement-preview-table">
              <thead>
                <tr>
                  <th>Drawing No</th>
                  <th>Mark No</th>
                  <th>Each Mark Length</th>
                  <th>Mark Qty</th>
                  <th>Total Mark Length</th>
                  <th>Vehicle Number</th>
                  <th>Load No</th>
                  <th>Plot Number</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>{renderGroupedTableBody()}</tbody>
            </table>
          </div>
          <div className="measurement-preview-signature">
            <div className="measurement-preview-signature-company">For Bellary Infrastructure Pvt Ltd</div>
            <div className="measurement-preview-signature-line"></div>
            <div className="measurement-preview-signature-text">Authorized Signature</div>
          </div>
        </div>
      </div>
    </div>
  )


  return (
    <div className="measurement-reports-container">
      <div className="measurement-report-detail-view">
        <div className="measurement-report-detail-header">
          <button className="measurement-back-button" onClick={onBack}>
            <ArrowLeft size={16} />
            <span>Back to Reports</span>
          </button>
          <div className="measurement-report-detail-title">
            <div className={`measurement-report-icon ${currentReport?.color}`}>{currentReport?.icon}</div>
            <h2>Meter Pre Fabricated Report</h2>
          </div>
        </div>

        <div className="measurement-detail-section">
          <div className="measurement-filter-section">
            <MultiSelectDropdown
              label="Vendor Name"
              selectedValues={selectedVendorName}
              options={vendorNameOptions}
              onSelectionChange={setSelectedVendorName}
              searchTerm={vendorNameSearch}
              onSearchChange={setVendorNameSearch}
              type="vendorName"
              showDropdown={showVendorDropdown}
              setShowDropdown={setShowVendorDropdown}
              dropdownRef={vendorDropdownRef}
            />

            <MultiSelectDropdown
              label="Work Order"
              selectedValues={selectedWorkOrder}
              options={workOrderOptions}
              onSelectionChange={setSelectedWorkOrder}
              searchTerm={workOrderSearch}
              onSearchChange={setWorkOrderSearch}
              type="workOrder"
              showDropdown={showWorkOrderDropdown}
              setShowDropdown={setShowWorkOrderDropdown}
              dropdownRef={workOrderDropdownRef}
            />

            <MultiSelectDropdown
              label="Department"
              selectedValues={selectedDepartment}
              options={departmentOptions}
              onSelectionChange={setSelectedDepartment}
              searchTerm={departmentSearch}
              onSearchChange={setDepartmentSearch}
              type="department"
              showDropdown={showDepartmentDropdown}
              setShowDropdown={setShowDepartmentDropdown}
              dropdownRef={departmentDropdownRef}
            />

            <MultiSelectDropdown
              label="Service Description"
              selectedValues={selectedServiceDesc}
              options={serviceDescOptions}
              onSelectionChange={setSelectedServiceDesc}
              searchTerm={serviceDescSearch}
              onSearchChange={setServiceDescSearch}
              type="serviceDesc"
              showDropdown={showServiceDescDropdown}
              setShowDropdown={setShowServiceDescDropdown}
              dropdownRef={serviceDescDropdownRef}
            />

            <MultiSelectDropdown
              label="RA No"
              selectedValues={selectedRANo}
              options={raNoOptions}
              onSelectionChange={setSelectedRANo}
              searchTerm={raNoSearch}
              onSearchChange={setRaNoSearch}
              type="ra"
              showDropdown={showRaNoDropdown}
              setShowDropdown={setShowRaNoDropdown}
              dropdownRef={raNoDropdownRef}
            />

            <div className="measurement-button-group">
              {canShowSearchButton() && (
                <button className="measurement-search-btn" onClick={handleShowTable} disabled={loading}>
                  <Search size={12} />
                  {loading ? "Loading..." : "Search"}
                </button>
              )}
              {showTable && (
                <button className="measurement-clear-btn" onClick={handleClearSearch}>
                  <X size={12} />
                  Clear
                </button>
              )}
              {showTable && Object.keys(nestedGroupedMeterPreFabricatedData).length > 0 && (
                <button className="measurement-preview-btn" onClick={handlePreview}>
                  <Eye size={12} />
                  Preview
                </button>
              )}
            </div>
          </div>

          {showTable && getActiveFilters().length > 0 && (
            <div className="measurement-active-filters">
              <div className="measurement-filters-header">
                <Filter size={14} />
                <span>Filters</span>
              </div>
              <div className="measurement-filters-list">
                {getActiveFilters().map((filter, index) => (
                  <div key={index} className="measurement-filter-tag">
                    <span className="measurement-filter-label">{filter.label}:</span>
                    <span className="measurement-filter-value">{filter.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {showTable && (
            <div className="measurement-table-section">
              {tableLoading ? (
                <div className="measurement-loading">
                  <div className="measurement-loading-spinner"></div>
                  <span>Loading meter pre-fabricated data...</span>
                </div>
              ) : (
                <>
                  <div className="measurement-table-wrapper">
                    <table className="measurement-data-table">
                      <thead>
                        <tr>
                          <th>Drawing No</th>
                          <th>Mark No</th>
                          <th>Each Mark Length</th>
                          <th>Mark Qty</th>
                          <th>Total Mark Length</th>
                          <th>Vehicle Number</th>
                          <th>Load No</th>
                          <th>Plot Number</th>
                          <th>Remarks</th>
                        </tr>
                      </thead>
                      <tbody>{renderGroupedTableBody()}</tbody>
                    </table>
                  </div>

                  {Object.keys(nestedGroupedMeterPreFabricatedData).length > 0 && (
                    <div className="measurement-additional-section">
                      <div className="measurement-form-row">
                        <div className="measurement-input-group">
                          <label>Work Name</label>
                          <input
                            type="text"
                            placeholder="Enter work name"
                            value={nameOfWork}
                            onChange={(e) => setNameOfWork(e.target.value)}
                            className="measurement-text-input"
                          />
                        </div>

                        <div className="measurement-input-group">
                          <label>Date</label>
                          <input
                            type="date"
                            value={reportDate}
                            onChange={(e) => setReportDate(e.target.value)}
                            className="measurement-date-input"
                          />
                        </div>
                      </div>

                      <div className="measurement-signature-section">
                        <p className="measurement-company-name">For Bellary Infrastructure Pvt Ltd</p>
                        <div className="measurement-signature-line"></div>
                        <p className="measurement-signature-text">Authorized Signature</p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
      <ToastContainer />
      {showPreview && <PreviewModal />}
    </div>
  )
}

export default ReportTemplateMeterPreFabricatedModule