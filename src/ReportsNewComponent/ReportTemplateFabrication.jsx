import React from "react"
import { useState, useEffect, useRef, useMemo } from "react"
import { ChevronDown, Search, X, Calendar, Filter, ArrowLeft, Eye, Download } from "lucide-react"
import { FcInspection } from "react-icons/fc"
import { ToastContainer, toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import jsPDF from "jspdf"
import html2canvas from "html2canvas"
import "../ReportsNewComponent/Reportemplatethree.css"
import API_NATURAL from "../config/api"
import api from "../config/apiinstance"

const ReportTemplateFabrication = ({
  selectedReportId,
  onBack,
  clientName = "",
  workOrder: initialWorkOrder = "",
  department: initialDepartment = "",
  serviceDescription: initialServiceDescription = "",
  raNo: initialRaNo = "",
  orderId: initialOrderId = null,
  dataModule = "",
}) => {
  const [currentView, setCurrentView] = useState("detail")
  const [selectedReport, setSelectedReport] = useState(selectedReportId)
  const [loadingOptions, setLoadingOptions] = useState(false)
  const [tableLoading, setTableLoading] = useState(false)
  const [showTable, setShowTable] = useState(false)
  const [showPreview, setShowPreview] = useState(false)

  const [selectedWorkOrder, setSelectedWorkOrder] = useState([])
  const [selectedDepartment, setSelectedDepartment] = useState([])
  const [selectedServiceDesc, setSelectedServiceDesc] = useState([])
  const [selectedRANo, setSelectedRANo] = useState([])
  const [reportDate, setReportDate] = useState(new Date().toISOString().split("T")[0])
  const [nameOfWork, setNameOfWork] = useState("")

  const [workOrderOptions, setWorkOrderOptions] = useState([])
  const [departmentOptions, setDepartmentOptions] = useState([])
  const [serviceDescOptions, setServiceDescOptions] = useState([])
  const [raNoOptions, setRaNoOptions] = useState([])

  const [fabricationData, setFabricationData] = useState([])
  const [groupedFabricationData, setGroupedFabricationData] = useState({})
  const [itemRemarksData, setItemRemarksData] = useState({})

  const [workOrderSearch, setWorkOrderSearch] = useState("")
  const [departmentSearch, setDepartmentSearch] = useState("")
  const [serviceDescSearch, setServiceDescSearch] = useState("")
  const [raNoSearch, setRaNoSearch] = useState("")

  const [showWorkOrderDropdown, setShowWorkOrderDropdown] = useState(false)
  const [showDepartmentDropdown, setShowDepartmentDropdown] = useState(false)
  const [showServiceDescDropdown, setShowServiceDescDropdown] = useState(false)
  const [showRaNoDropdown, setShowRaNoDropdown] = useState(false)

  const workOrderDropdownRef = useRef(null)
  const departmentDropdownRef = useRef(null)
  const serviceDescDropdownRef = useRef(null)
  const raNoDropdownRef = useRef(null)

   const [userRole, setUserRole] = useState("")
  const [canPrintReport, setCanPrintReport] = useState(false)
  const [showAccessPopup, setShowAccessPopup] = useState(false)
  const [loadingRole, setLoadingRole] = useState(true)

  const [restrictToInitialServiceDesc, setRestrictToInitialServiceDesc] = useState(Boolean(initialServiceDescription))
  const fetchUserRole = async () => {
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        setLoadingRole(false)
        return
      }

      const response = await api.get(`${API_NATURAL.API_URL}/user/role`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      const role = response.data?.role?.toLowerCase() || ""
      setUserRole(role)

      // Only these roles can print/download
      const allowedRoles = []
      setCanPrintReport(allowedRoles.includes(role))
    } catch (error) {
      console.error("Error fetching role:", error)
      toast.error("Failed to load user permissions")
      setCanPrintReport(false)
    } finally {
      setLoadingRole(false)
    }
  }

  useEffect(() => {
    fetchUserRole()
  }, [])
  

  const reportBoxes = [
    {
      id: "billing-measurement",
      title: "Billing Report Measurement",
      icon: <FcInspection />,
      color: "red",
    },
  ]

  const isFabricationModule = useMemo(
    () => dataModule && dataModule.trim().toLowerCase() === "fabrication",
    [dataModule],
  )

  useEffect(() => {
    if (selectedReportId) {
      setSelectedReport(selectedReportId)
    }
  }, [selectedReportId])

  useEffect(() => {
    const fetchInitialOptions = async () => {
      try {
        setLoadingOptions(true)
        await fetchWorkOrders()
      } catch (error) {
        console.error("Error loading initial options:", error)
      } finally {
        setLoadingOptions(false)
      }
    }
    fetchInitialOptions()
  }, [])

  useEffect(() => {
    if (!initialWorkOrder) return
    setSelectedWorkOrder([initialWorkOrder])
  }, [initialWorkOrder])

  useEffect(() => {
    if (!initialServiceDescription) return
    setSelectedServiceDesc([initialServiceDescription])
  }, [initialServiceDescription])

  useEffect(() => {
    if (!initialRaNo) return
    setSelectedRANo([initialRaNo])
  }, [initialRaNo])

  useEffect(() => {
    if (initialDepartment) {
      setSelectedDepartment([initialDepartment])
    }
  }, [initialDepartment])

  useEffect(() => {
    if (initialServiceDescription) {
      setNameOfWork(initialServiceDescription)
    }
  }, [initialServiceDescription])

  useEffect(() => {
    if (!selectedWorkOrder.length) {
      setDepartmentOptions([])
      setSelectedDepartment([])
      setServiceDescOptions([])
      setSelectedServiceDesc([])
      setRaNoOptions([])
      setSelectedRANo([])
      return
    }

    fetchDepartments(selectedWorkOrder)
    fetchServiceDescriptions(selectedWorkOrder)
    fetchRANumbers(selectedWorkOrder)
  }, [selectedWorkOrder])

  useEffect(() => {
    if (
      isFabricationModule &&
      selectedWorkOrder.length === 1 &&
      selectedServiceDesc.length === 1 &&
      selectedRANo.length >= 1 &&
      !showTable
    ) {
      handleShowTable()
    }
  }, [isFabricationModule, selectedWorkOrder, selectedServiceDesc, selectedRANo, showTable])

 useEffect(() => {
    const handleClickOutside = (event) => {
      if (workOrderDropdownRef.current && !workOrderDropdownRef.current.contains(event.target)) {
        setShowWorkOrderDropdown(false);
        setWorkOrderSearch("");
      }
      if (departmentDropdownRef.current && !departmentDropdownRef.current.contains(event.target)) {
        setShowDepartmentDropdown(false);
        setDepartmentSearch("");
      }
      if (serviceDescDropdownRef.current && !serviceDescDropdownRef.current.contains(event.target)) {
        setShowServiceDescDropdown(false);
        setServiceDescSearch("");
      }
      if (raNoDropdownRef.current && !raNoDropdownRef.current.contains(event.target)) {
        setShowRaNoDropdown(false);
        setRaNoSearch("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => { document.removeEventListener("mousedown", handleClickOutside); };
  }, []);

  const fetchWorkOrders = async () => {
    try {
      const response = await api.get(
        `${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getworkorder/number`,
      )
      if (Array.isArray(response.data)) {
        const formatted = response.data
          .filter((workOrder) => workOrder && workOrder.trim() !== "")
          .map((workOrder) => ({ value: workOrder, label: workOrder }))
        const merged = [...formatted]
        if (initialWorkOrder && !formatted.some((option) => option.value === initialWorkOrder)) {
          merged.unshift({ value: initialWorkOrder, label: initialWorkOrder })
        }
        setWorkOrderOptions(merged)
      }
    } catch (error) {
      console.error("Error fetching work orders:", error)
      toast.error("Failed to fetch work orders")
    }
  }

  const fetchDepartments = async (workOrders) => {
    const departmentSet = new Set()
    for (const workOrder of workOrders) {
      const encoded = btoa(workOrder)
      try {
        const response = await api.get(
          `${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getworkorder/base64/${encoded}`,
        )
        if (response.data?.department) {
          departmentSet.add(response.data.department)
        }
      } catch (error) {
        try {
          const fallback = await api.get(
            `${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getworkorder/search/${encodeURIComponent(workOrder)}`,
          )
          if (fallback.data?.department) {
            departmentSet.add(fallback.data.department)
          }
        } catch (innerError) {
          console.error(`Unable to fetch department for ${workOrder}`, innerError)
        }
      }
    }
    const formatted = Array.from(departmentSet).map((dept) => ({
      value: dept,
      label: dept,
    }))
    if (initialDepartment && !formatted.some((option) => option.value === initialDepartment)) {
      formatted.unshift({ value: initialDepartment, label: initialDepartment })
    }
    setDepartmentOptions(formatted)
    if (initialDepartment) {
      setSelectedDepartment([initialDepartment])
    } else if (formatted.length === 1) {
      setSelectedDepartment([formatted[0].value])
    }
  }

  const fetchServiceDescriptions = async (workOrders) => {
    if (restrictToInitialServiceDesc && initialServiceDescription) {
      setServiceDescOptions([{ value: initialServiceDescription, label: initialServiceDescription }])
      setSelectedServiceDesc([initialServiceDescription])
      return
    }
    const serviceSet = new Set()
    for (const workOrder of workOrders) {
      try {
        const response = await api.get(
          `${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getServiceDescriptionsByWorkOrder/details`,
          { params: { workOrder } },
        )
        if (Array.isArray(response.data)) {
          response.data.filter(Boolean).forEach((desc) => serviceSet.add(desc))
        }
      } catch (error) {
        console.error(`Error fetching service descriptions for ${workOrder}`, error)
      }
    }
    const formatted = Array.from(serviceSet).map((desc) => ({
      value: desc,
      label: desc,
    }))
    if (initialServiceDescription && !formatted.some((option) => option.value === initialServiceDescription)) {
      formatted.unshift({ value: initialServiceDescription, label: initialServiceDescription })
    }
    setServiceDescOptions(formatted)
    if (initialServiceDescription) {
      setSelectedServiceDesc([initialServiceDescription])
    }
  }

  const fetchRANumbers = async (workOrders) => {
    const raSet = new Set()
    for (const workOrder of workOrders) {
      try {
        const response = await api.get(
          `${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getRaNumbersByWorkOrder/details`,
          { params: { workOrder } },
        )
        if (Array.isArray(response.data)) {
          response.data.filter(Boolean).forEach((ra) => raSet.add(ra))
        }
      } catch (error) {
        console.error(`Error fetching RA numbers for ${workOrder}`, error)
      }
    }
    const formatted = Array.from(raSet).map((ra) => ({
      value: ra,
      label: ra,
    }))
    if (initialRaNo && !formatted.some((option) => option.value === initialRaNo)) {
      formatted.unshift({ value: initialRaNo, label: initialRaNo })
    }
    setRaNoOptions(formatted)
    if (initialRaNo) {
      setSelectedRANo([initialRaNo])
    }
  }

  const handleInputChange = (field, value) => {
    if (field === "workOrder") {
      const next = toggleValue(selectedWorkOrder, value, workOrderOptions)
      setSelectedWorkOrder(next)
      setShowTable(false)
      if (initialWorkOrder) {
        const restrict = next.length === 1 && next[0] === initialWorkOrder
        setRestrictToInitialServiceDesc(restrict)
      }
      if (!initialWorkOrder || next.length !== 1 || next[0] !== initialWorkOrder) {
        setSelectedServiceDesc([])
        setServiceDescOptions([])
      }
    } else if (field === "department") {
      const next = toggleValue(selectedDepartment, value, departmentOptions)
      setSelectedDepartment(next)
    } else if (field === "serviceDescription") {
      if (restrictToInitialServiceDesc && initialServiceDescription) {
        setSelectedServiceDesc([initialServiceDescription])
        return
      }
      const next = toggleValue(selectedServiceDesc, value, serviceDescOptions)
      setSelectedServiceDesc(next)
    } else if (field === "raNo") {
      const next = toggleValue(selectedRANo, value, raNoOptions)
      setSelectedRANo(next)
    }
  }

  const toggleValue = (current, value, options) => {
    if (value === "select-all") {
      const full = options.map((opt) => opt.value)
      if (current.length === full.length) {
        return []
      }
      return full
    }
    if (current.includes(value)) {
      return current.filter((item) => item !== value)
    }
    return [...current, value]
  }

  const getOptionsForField = (field) => {
    if (field === "workOrder") return workOrderOptions
    if (field === "department") return departmentOptions
    if (field === "serviceDescription") return serviceDescOptions
    if (field === "raNo") return raNoOptions
    return []
  }

  const getFilteredOptions = (field, searchTerm) => {
    const options = getOptionsForField(field)
    if (!searchTerm) return options
    return options.filter((option) => option.label.toLowerCase().includes(searchTerm.toLowerCase()))
  }

  const fetchFabricationData = async () => {
    setTableLoading(true)
    try {
      const entries = []
      for (const ra of selectedRANo) {
        const response = await api.get(
          `${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getFabricationDataByWorkOrderAndRaNo/details`,
          {
            params: {
              workOrder: selectedWorkOrder[0],
              raNo: ra,
            },
          },
        )
        const payload = response.data?.data || response.data
        if (Array.isArray(payload)) {
          payload.forEach((item) => {
            entries.push(normalizeEntry(item, initialOrderId))
          })
        }
      }

      if (entries.length === 0) {
        for (const ra of selectedRANo) {
          const response = await api.get(
            `${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getFabricationEntriesByRaNo/details`,
            { params: { raNo: ra } },
          )
          const payload = response.data?.data || response.data
          if (Array.isArray(payload)) {
            payload.forEach((item) => entries.push(normalizeEntry(item, initialOrderId)))
          }
        }
      }

      const sortedEntries = sortEntries(entries)
      setFabricationData(sortedEntries)
      const groupedResult = groupEntries(sortedEntries)
      setGroupedFabricationData(groupedResult)
      await fetchAllItemRemarks(sortedEntries, setItemRemarksData)

      if (sortedEntries.length) {
         
      } else {
        toast.warning("No fabrication data found for the selected filters.", { autoClose: 200 })
      }
    } catch (error) {
      console.error("Error fetching fabrication data:", error)
      toast.error("Failed to fetch fabrication data")
      setFabricationData([])
      setGroupedFabricationData({})
      setItemRemarksData({})
    } finally {
      setTableLoading(false)
    }
  }

  const handleShowTable = () => {
    if (!isFabricationModule) {
      toast.info("Selected service is not part of the Fabrication data module.")
      return
    }
    if (!selectedWorkOrder.length) {
      toast.warning("Please select a Work Order to search")
      return
    }
    if (!selectedServiceDesc.length) {
      toast.warning("Please select a Service Description to search")
      return
    }
    if (!selectedRANo.length) {
      toast.warning("Please select at least one RA No")
      return
    }
    setShowTable(true)
    fetchFabricationData()
  }

  const handleClearSearch = () => {
    setSelectedWorkOrder(initialWorkOrder ? [initialWorkOrder] : [])
    setSelectedDepartment(initialDepartment ? [initialDepartment] : [])
    setSelectedServiceDesc(initialServiceDescription ? [initialServiceDescription] : [])
    setSelectedRANo(initialRaNo ? [initialRaNo] : [])
    setRestrictToInitialServiceDesc(Boolean(initialServiceDescription))
    setFabricationData([])
    setGroupedFabricationData({})
    setItemRemarksData({})
    setShowTable(false)
    setNameOfWork(initialServiceDescription || "")
    setReportDate(new Date().toISOString().split("T")[0])
    toast.info("Filters cleared", { autoClose: 1800 })
  }

  const canShowSearchButton = useMemo(() => {
    return (
      selectedWorkOrder.length > 0 && selectedServiceDesc.length > 0 && selectedRANo.length > 0 && isFabricationModule
    )
  }, [selectedWorkOrder, selectedServiceDesc, selectedRANo, isFabricationModule])

  const activeFilters = useMemo(() => {
    const filters = []
    if (clientName) filters.push({ label: "Client Name", value: clientName })
    if (selectedWorkOrder.length) filters.push({ label: "Work Order", value: selectedWorkOrder.join(", ") })
    if (selectedDepartment.length) filters.push({ label: "Department", value: selectedDepartment.join(", ") })
    if (selectedServiceDesc.length)
      filters.push({ label: "Service Description", value: selectedServiceDesc.join(", ") })
    if (selectedRANo.length) filters.push({ label: "RA No", value: selectedRANo.join(", ") })
    return filters
  }, [clientName, selectedWorkOrder, selectedDepartment, selectedServiceDesc, selectedRANo])

  const handlePreview = () => {
    if (!showTable || !fabricationData.length) {
      toast.info("Run a search before previewing the report.")
      return
    }
    setShowPreview(true)
  }

  const handleDownloadClick = () => {
  if (!canPrintReport) {
    setShowAccessPopup(true)
    return
  }
  handleDownload()
}

  const handleDownload = async () => {
    if (!fabricationData.length) {
      toast.warning("No data to download.")
      return
    }

    // Create a hidden container to render the preview content
    const hiddenContainer = document.createElement("div")
    hiddenContainer.style.position = "absolute"
    hiddenContainer.style.left = "-9999px"
    hiddenContainer.style.width = "1200px" // Wide enough for all columns
    hiddenContainer.style.padding = "20px"
    hiddenContainer.style.background = "#fff"
    hiddenContainer.innerHTML = generateReportHTML({
      clientName,
      workOrder: selectedWorkOrder.join(", "),
      serviceDescription: selectedServiceDesc.join(", "),
      department: selectedDepartment.join(", "),
      raNumbers: selectedRANo.join(", "),
      reportDate,
      nameOfWork,
      groupedList,
      itemRemarksData,
      grandTotal,
    })
    document.body.appendChild(hiddenContainer)

    try {
      // Ensure the container is fully rendered
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Use html2canvas to capture the full content
      const canvas = await html2canvas(hiddenContainer, {
        scale: 1.5, // Balance quality and file size
        useCORS: true,
        logging: false,
        scrollX: 0,
        scrollY: 0,
        width: hiddenContainer.scrollWidth,
        height: hiddenContainer.scrollHeight,
      })

      const imgData = canvas.toDataURL("image/jpeg", 0.8) // JPEG with 80% quality for compression
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      })

      const imgWidth = 190 // A4 width minus margins
      const pageHeight = 277 // A4 height minus margins
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      let heightLeft = imgHeight
      let position = 10 // Top margin

      // Add first page
      pdf.addImage(imgData, "JPEG", 10, position, imgWidth, imgHeight, undefined, "FAST")
      heightLeft -= pageHeight

      // Add additional pages if content overflows
      while (heightLeft >= 0) {
        position -= pageHeight
        pdf.addPage()
        pdf.addImage(imgData, "JPEG", 10, position, imgWidth, imgHeight, undefined, "FAST")
        heightLeft -= pageHeight
      }

      // Save the PDF
      pdf.save(`Billing-Report-Measurement-${selectedWorkOrder.join("-") || "Report"}.pdf`)
      toast.success("Report downloaded successfully!", { autoClose: 2000 })
    } catch (error) {
      console.error("Error generating PDF:", error)
      toast.error("Failed to generate PDF")
    } finally {
      document.body.removeChild(hiddenContainer)
    }
  }

  const groupedList = useMemo(() => Object.values(groupedFabricationData), [groupedFabricationData])

  const grandTotal = useMemo(() => {
    return groupedList.reduce((total, group) => {
      const groupTotal = group.rows.reduce((sum, row) => sum + safeNumber(row.markWeight), 0)
      return total + groupTotal * safeNumber(group.markQty)
    }, 0)
  }, [groupedList])

  const currentReport = selectedReport ? reportBoxes.find((box) => box.id === selectedReport) : null

  return (
    <div className="measurement-reports-container">
      <ToastContainer />

      <div className="measurement-report-detail-view">
        <div className="measurement-detail-section">
          <div className="measurement-filter-section">
            <StaticFilterField label="Client Name" value={clientName} />

            <MultiSelectDropdown
              ref={workOrderDropdownRef}
              label="Work Order"
              field="workOrder"
              selectedValues={selectedWorkOrder}
              options={workOrderOptions}
              searchTerm={workOrderSearch}
              setSearchTerm={setWorkOrderSearch}
              showDropdown={showWorkOrderDropdown}
              setShowDropdown={setShowWorkOrderDropdown}
              onChange={handleInputChange}
            />
            <MultiSelectDropdown
              ref={departmentDropdownRef}
              label="Department"
              field="department"
              selectedValues={selectedDepartment}
              options={departmentOptions}
              searchTerm={departmentSearch}
              setSearchTerm={setDepartmentSearch}
              showDropdown={showDepartmentDropdown}
              setShowDropdown={setShowDepartmentDropdown}
              onChange={handleInputChange}
            />
            <MultiSelectDropdown
              ref={serviceDescDropdownRef}
              label="Service Description"
              field="serviceDescription"
              selectedValues={selectedServiceDesc}
              options={serviceDescOptions}
              searchTerm={serviceDescSearch}
              setSearchTerm={setServiceDescSearch}
              showDropdown={showServiceDescDropdown}
              setShowDropdown={setShowServiceDescDropdown}
              onChange={handleInputChange}
            />
            <MultiSelectDropdown
              ref={raNoDropdownRef}
              label="RA No"
              field="raNo"
              selectedValues={selectedRANo}
              options={raNoOptions}
              searchTerm={raNoSearch}
              setSearchTerm={setRaNoSearch}
              showDropdown={showRaNoDropdown}
              setShowDropdown={setShowRaNoDropdown}
              onChange={handleInputChange}
            />

            <div className="measurement-button-group">
              <button
                className="measurement-search-btn"
                onClick={handleShowTable}
                disabled={!canShowSearchButton}
              >
                <Search size={12} />
                Search
              </button>
              <button className="measurement-clear-btn" onClick={handleClearSearch}>
                <X size={12} />
                Clear
              </button>
            </div>
          </div>

          {showTable && (
            <div className="measurement-active-filters">
              <div className="measurement-filters-header">
                <div className="measurement-filters-header-label">
                  <span>Filters</span>
                </div>
              </div>
              <div className="measurement-filters-list">
                {activeFilters.map((filter, index) => (
                  <div key={index} className="measurement-filter-tag">
                    <span className="measurement-filter-label">{filter.label}:</span>
                    <span className="measurement-filter-value">{filter.value}</span>
                  </div>
                ))}

                {showTable && (
                  <>
                    <button
                      className="measurement-preview-btn"
                      onClick={handlePreview}
                      disabled={tableLoading || !fabricationData.length}
                    >
                      <Eye size={12} />
                      Preview
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          <div className="measurement-table-section">
            {tableLoading ? (
              <div className="measurement-loading">
                <div className="measurement-loading-spinner"></div>
                <span>Loading fabrication data...</span>
              </div>
            ) : showTable ? (
              <>
                <div className="measurement-table-wrapper">
                  <table className="measurement-data-table">
                    <thead>
                      <tr>
                        <th>Drawing No</th>
                        <th>Mark No</th>
                        <th>Item Name</th>
                        <th>Section</th>
                        <th>Width</th>
                        <th>Length</th>
                        <th>Sec.Wgt</th>
                        <th>Item Wgt</th>
                        <th>Item Qty</th>
                        <th>Mark Wgt</th>
                        <th>Mark Qty</th>
                        <th>Total Mark Wgt</th>
                        <th>Remarks</th>
                      </tr>
                    </thead>
                    <tbody>{renderGroupedTableBody(groupedList, itemRemarksData)}</tbody>
                    {fabricationData.length > 0 && (
                      <tfoot>
                        <tr className="measurement-total-row">
                          <td colSpan="11">TOTAL</td>
                          <td>{grandTotal.toFixed(3)}</td>
                          <td>-</td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>

                {fabricationData.length > 0 && (
                  <div className="measurement-additional-section">
                    <div className="measurement-form-row">
                      <div className="measurement-input-group">
                        <label>Date</label>
                        <input
                          type="date"
                          className="measurement-date-input"
                          value={reportDate}
                          onChange={(event) => setReportDate(event.target.value)}
                        />
                      </div>
                    </div>

                    <div className="measurement-signature-section">
                      <p className="measurement-company-name">For Bellary Infrastructure Pvt Ltd</p>
                      <div className="measurement-signature-line"></div>
                      <p className="measurement-signature-text">Authorized Signature</p>
                    </div>

                    <button
                      className="measurement-preview-download-btn measurement-preview-btn"
                      onClick={handleDownload}
                    >
                      <Download size={12} />
                      Download
                    </button>
                  </div>
                )}
              </>
            ) : null}
          </div>
        </div>
      </div>

      {showPreview && (
  <PreviewModal
    onClose={() => setShowPreview(false)}
    onDownload={handleDownloadClick}  // This already checks permission
    clientName={clientName}
    workOrder={selectedWorkOrder.join(", ")}
    department={selectedDepartment.join(", ")}
    raNo={selectedRANo.join(", ")}
    serviceDescription={selectedServiceDesc.join(", ")}
    nameOfWork={nameOfWork}
    reportDate={reportDate}
    groupedList={groupedList}
    itemRemarksData={itemRemarksData}
    grandTotal={grandTotal}
    canPrintReport={canPrintReport}
    userRole={userRole}
    showAccessPopup={showAccessPopup}
    setShowAccessPopup={setShowAccessPopup}
  />
)}
    </div>
  )
}

const MultiSelectDropdownWithRef = (
  { label, field, selectedValues, options, searchTerm, setSearchTerm, showDropdown, setShowDropdown, onChange },
  ref,
) => {
  const filtered = getFilteredOptionsWrapper(options, searchTerm);

  const handleOptionChange = (field, value) => {
    onChange(field, value);
    if (value !== "select-all") {
      setShowDropdown(false);
      setSearchTerm("");
    }
  };

  return (
    <div className="measurement-work-order-group" ref={ref}>
      <label>{label}</label>
      <div className="measurement-multi-select-wrapper">
        <div
          className="measurement-multi-select-display"
          onClick={() => {
            setShowDropdown(!showDropdown);
            if (showDropdown) setSearchTerm("");
          }}
        >
          <span>{selectedValues.length ? `${selectedValues.length} selected` : `Select ${label}`}</span>
          <ChevronDown className="measurement-select-icon" />
        </div>

        {showDropdown && (
          <div className="measurement-multi-select-dropdown" style={{ display: "block" }}>
            <div className="measurement-dropdown-search">
              <input
                type="text"
                className="measurement-search-input"
                placeholder={`Search ${label.toLowerCase()}...`}
                value={searchTerm}
                onChange={(e) => { e.stopPropagation(); setSearchTerm(e.target.value); }}
                onClick={(e) => e.stopPropagation()}
                autoFocus
              />
            </div>
            <label className="measurement-multi-select-option">
              <input
                type="checkbox"
                checked={selectedValues.length === options.length && options.length > 0}
                onChange={() => handleOptionChange(field, "select-all")}
              />
              <span>Select All</span>
            </label>
            {filtered.length ? (
              filtered.map((option) => (
                <label key={`${field}-${option.value}`} className="measurement-multi-select-option">
                  <input
                    type="checkbox"
                    checked={selectedValues.includes(option.value)}
                    onChange={() => handleOptionChange(field, option.value)}
                  />
                  <span>{option.label}</span>
                </label>
              ))
            ) : (
              <div className="measurement-no-options">No options found</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const StaticFilterField = ({ label, value }) => (
  <div className="measurement-work-order-group">
    <label>{label}</label>
    <div className="measurement-multi-select-wrapper">
      <div className="measurement-multi-select-display measurement-static-display">
        <span>{value || "-"}</span>
      </div>
    </div>
  </div>
)

const getFilteredOptionsWrapper = (options, searchTerm) => {
  if (!searchTerm) return options
  return options.filter((option) => option.label.toLowerCase().includes(searchTerm.toLowerCase()))
}

const normalizeEntry = (entry, fallbackOrderId) => ({
   id: entry.id || null,
  drawingNo: entry.drawingNo || "-",
  markNo: entry.markNo || "-",
  itemName: entry.itemNo || "-",
  section: entry.sessionName || "-",
  width: safeNumber(entry.width),
  length: safeNumber(entry.length),
  sectionWeight: safeNumber(entry.sessionWeight),
  itemWeight: safeNumber(entry.itemWeight || entry.totalItemWeight),
  itemQty: safeNumber(entry.itemQty),
  markWeight: safeNumber(entry.totalItemWeight),
  markQty: safeNumber(entry.markedQty),
  orderId: entry.orderId || fallbackOrderId,
  drawingEntryId: entry.drawingEntryId || null,
})

const sortEntries = (entries) => {
  return [...entries].sort((a, b) => {
    const drawingCompare = compareAlphaNumeric(a.drawingNo, b.drawingNo)
    if (drawingCompare !== 0) return drawingCompare
    const markCompare = compareAlphaNumeric(a.markNo, b.markNo)
    if (markCompare !== 0) return markCompare
    return compareAlphaNumeric(a.itemName, b.itemName)
  })
}

const compareAlphaNumeric = (a, b) => {
  const aValue = (a || "").toString().toLowerCase()
  const bValue = (b || "").toString().toLowerCase()
  const aNum = Number.parseInt(aValue.replace(/\D/g, ""), 10)
  const bNum = Number.parseInt(bValue.replace(/\D/g, ""), 10)

  if (!Number.isNaN(aNum) && !Number.isNaN(bNum) && aNum !== bNum) {
    return aNum - bNum
  }

  return aValue.localeCompare(bValue)
}

const groupEntries = (entries) => {
  return entries.reduce((accumulator, entry) => {
    const key = `${entry.drawingNo}__${entry.markNo}`
    if (!accumulator[key]) {
      accumulator[key] = {
        drawingNo: entry.drawingNo,
        markNo: entry.markNo,
        markQty: entry.markQty,
        rows: [],
      }
    }
    accumulator[key].rows.push(entry)
    if (entry.markQty) {
      accumulator[key].markQty = entry.markQty
    }
    return accumulator
  }, {})
}

const safeNumber = (value) =>
  value === null || value === undefined || value === "" || Number.isNaN(Number(value)) ? 0 : Number(value)

const fetchAllItemRemarks = async (entries, setItemRemarksData) => {
  const combos = entries
    .filter(entry => entry.id && entry.orderId)
    .map(entry => ({ id: entry.id, orderId: entry.orderId }));

  const uniqueCombos = Array.from(new Map(combos.map(item => [`${item.id}_${item.orderId}`, item])).values());

  if (!uniqueCombos.length) {
    setItemRemarksData({});
    return;
  }

   const results = await Promise.all(
    uniqueCombos.map(async ({ id, orderId }) => {
      try {
        const response = await api.get(
          `${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getRemarkByIdAndOrderId/details`,
          { params: { id, orderId } }
        );
        if (response.data?.success) {
          return { key: `${id}`, value: response.data.data || "" };
        }
      } catch (error) {
        console.error("Error fetching remark:", error);
      }
      return { key: `${id}`, value: "" };
    })
  );

   const map = {};
  results.forEach(({ key, value }) => {
    map[key] = value;
  });
  setItemRemarksData(map);
};

const formatNumberOrEmpty = (value) => {
  if (!value || Number.isNaN(Number(value))) return ""
  return Number(value).toFixed(3) // Show three decimal places
}

const formatMarkQty = (value) => {
  if (!value || Number.isNaN(Number(value))) return ""
  return Math.round(Number(value)).toString() // No decimals for Mark Qty
}

const renderGroupedTableBody = (groups, remarksMap) => {
  if (!groups.length) {
    return (
      <tr>
        <td colSpan="13" className="measurement-no-data">
          <div className="measurement-no-data-content">
            <Calendar className="measurement-no-data-icon" />
            <span>No fabrication data available</span>
          </div>
        </td>
      </tr>
    )
  }

  return groups.flatMap((group, groupIndex) => {
    if (!group.rows.length) return null
    const rows = []

    const groupTotalMarkWeight = group.rows.reduce((sum, row) => sum + safeNumber(row.markWeight), 0)
    const totalMarkWgt = groupTotalMarkWeight * safeNumber(group.markQty)

    group.rows.forEach((row, index) => {
      if (index === 0) {
        rows.push(
          <tr key={`${group.drawingNo}-${group.markNo}-${index}`}>
            <td rowSpan={group.rows.length}>{group.drawingNo}</td>
            <td rowSpan={group.rows.length}>{group.markNo}</td>
            <td>{row.itemName}</td>
            <td>{row.section}</td>
            <td>{formatNumberOrEmpty(row.width)}</td>
            <td>{formatNumberOrEmpty(row.length)}</td>
            <td>{formatNumberOrEmpty(row.sectionWeight)}</td>
            <td>{formatNumberOrEmpty(row.itemWeight)}</td>
            <td>{formatNumberOrEmpty(row.itemQty)}</td>
            <td>{formatNumberOrEmpty(row.markWeight)}</td>
            <td></td> {/* Empty Mark Qty cell */}
            <td></td> {/* Empty Total Mark Wgt cell */}
            <td>{getRemarksForItem(row, remarksMap)}</td>
          </tr>,
        )
      } else {
        rows.push(
          <tr key={`${group.drawingNo}-${group.markNo}-${index}`}>
            <td>{row.itemName}</td>
            <td>{row.section}</td>
            <td>{formatNumberOrEmpty(row.width)}</td>
            <td>{formatNumberOrEmpty(row.length)}</td>
            <td>{formatNumberOrEmpty(row.sectionWeight)}</td>
            <td>{formatNumberOrEmpty(row.itemWeight)}</td>
            <td>{formatNumberOrEmpty(row.itemQty)}</td>
            <td>{formatNumberOrEmpty(row.markWeight)}</td>
            <td></td> {/* Empty Mark Qty cell */}
            <td></td> {/* Empty Total Mark Wgt cell */}
            <td>{getRemarksForItem(row, remarksMap)}</td>
          </tr>,
        )
      }
    })

    rows.push(
      <tr key={`${group.drawingNo}-${group.markNo}-total`} className="measurement-total-row">
        <td colSpan="9"></td>
        <td>{formatNumberOrEmpty(groupTotalMarkWeight)}</td>
        <td>{formatMarkQty(group.markQty)}</td>
        <td>{formatNumberOrEmpty(totalMarkWgt)}</td>
        <td>-</td>
      </tr>,
    )

    if (groupIndex !== groups.length - 1) {
      rows.push(
        <tr key={`${group.drawingNo}-${group.markNo}-spacer`} className="fabrication-spacer-row">
          <td colSpan="13">&nbsp;</td>
        </tr>,
      )
    }

    return rows
  })
}

const getRemarksForItem = (row, remarksMap) => {
  if (!row?.id) return "";
  return remarksMap[row.id] || "";
};

const generateReportHTML = ({
  clientName,
  workOrder,
  department,
  raNumbers,
  serviceDescription,
  reportDate,
  nameOfWork,
  groupedList,
  itemRemarksData,
  grandTotal,
}) => {
  const tableBody = groupedList
    .map((group) => {
      const groupTotalMarkWeight = group.rows.reduce((sum, row) => sum + safeNumber(row.markWeight), 0)
      const totalMarkWgt = groupTotalMarkWeight * safeNumber(group.markQty)

      const rowsHtml = group.rows
        .map((row, index) => {
          if (index === 0) {
            return `
          <tr>
            <td rowspan="${group.rows.length}">${escapeHtml(group.drawingNo)}</td>
            <td rowspan="${group.rows.length}">${escapeHtml(group.markNo)}</td>
            <td>${escapeHtml(row.itemName)}</td>
            <td>${escapeHtml(row.section)}</td>
            <td>${formatNumberOrEmpty(row.width)}</td>
            <td>${formatNumberOrEmpty(row.length)}</td>
            <td>${formatNumberOrEmpty(row.sectionWeight)}</td>
            <td>${formatNumberOrEmpty(row.itemWeight)}</td>
            <td>${formatNumberOrEmpty(row.itemQty)}</td>
            <td>${formatNumberOrEmpty(row.markWeight)}</td>
            <td></td>
            <td></td>
            <td>${escapeHtml(getRemarksForItem(row, itemRemarksData))}</td>
          </tr>
        `
          }
          return `
        <tr>
          <td>${escapeHtml(row.itemName)}</td>
          <td>${escapeHtml(row.section)}</td>
          <td>${formatNumberOrEmpty(row.width)}</td>
          <td>${formatNumberOrEmpty(row.length)}</td>
          <td>${formatNumberOrEmpty(row.sectionWeight)}</td>
          <td>${formatNumberOrEmpty(row.itemWeight)}</td>
          <td>${formatNumberOrEmpty(row.itemQty)}</td>
          <td>${formatNumberOrEmpty(row.markWeight)}</td>
          <td></td>
          <td></td>
          <td>${escapeHtml(getRemarksForItem(row, itemRemarksData))}</td>
        </tr>
      `
        })
        .join("")

      return `
      ${rowsHtml}
      <tr class="measurement-total-row">
        <td colspan="9"></td>
        <td>${formatNumberOrEmpty(groupTotalMarkWeight)}</td>
        <td>${formatMarkQty(group.markQty)}</td>
        <td>${formatNumberOrEmpty(totalMarkWgt)}</td>
        <td>-</td>
      </tr>
      <tr class="fabrication-spacer-row"><td colspan="13">&nbsp;</td></tr>
    `
    })
    .join("")

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Billing Report Measurement</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20mm; color: #111827; }
    .measurement-preview-report-header { text-align: center; margin-bottom: 24px; border-bottom: 3px solid #0ea5e9; padding-bottom: 16px; }
    .measurement-preview-report-title { font-size: 28px; font-weight: 800; margin: 0; text-transform: uppercase; letter-spacing: 2px; }
    .measurement-preview-project-info { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; margin-bottom: 24px; padding: 16px; border: 1px solid #e5e7eb; border-radius: 8px; background: #f9fafb; }
    .measurement-preview-info-row { display: flex; flex-direction: column; font-size: 13px; }
    .measurement-preview-info-label { text-transform: uppercase; font-weight: 700; color: #6b7280; }
    .measurement-preview-info-value { font-weight: 700; color: #1f2937; }
    .measurement-preview-table-container { width: 100%; margin-bottom: 24px; }
    .measurement-preview-table { width: 100%; border-collapse: collapse; font-size: 10px; table-layout: fixed; }
    .measurement-preview-table th, .measurement-preview-table td { border: 1px solid #e5e7eb; padding: 6px 4px; text-align: center; word-wrap: break-word; }
    .measurement-preview-table th { background: linear-gradient(135deg, #1f2937, #111827); color: #fff; text-transform: uppercase; font-size: 9px; letter-spacing: 0.5px; }
    .measurement-preview-table tbody tr:nth-child(even) { background: #f9fafb; }
    .measurement-total-row { background: linear-gradient(135deg, #0ea5e9, #0284c7); color: #fff; font-weight: 700; }
    .measurement-preview-signature { text-align: center; border-top: 3px solid #0ea5e9; padding-top: 24px; margin-top: 40px; }
    .measurement-preview-signature-company { font-size: 14px; font-weight: 600; }
    .measurement-preview-signature-line { width: 200px; margin: 40px auto 8px auto; border-bottom: 2px solid #1f2937; }
    .measurement-preview-signature-text { font-size: 12px; font-weight: 500; }
    .fabrication-spacer-row { height: 10px; }
    .measurement-preview-table th:nth-child(1), .measurement-preview-table td:nth-child(1) { width: 80px; }
    .measurement-preview-table th:nth-child(2), .measurement-preview-table td:nth-child(2) { width: 60px; }
    .measurement-preview-table th:nth-child(3), .measurement-preview-table td:nth-child(3) { width: 100px; }
    .measurement-preview-table th:nth-child(4), .measurement-preview-table td:nth-child(4) { width: 80px; }
    .measurement-preview-table th:nth-child(5), .measurement-preview-table td:nth-child(5) { width: 50px; }
    .measurement-preview-table th:nth-child(6), .measurement-preview-table td:nth-child(6) { width: 50px; }
    .measurement-preview-table th:nth-child(7), .measurement-preview-table td:nth-child(7) { width: 50px; }
    .measurement-preview-table th:nth-child(8), .measurement-preview-table td:nth-child(8) { width: 50px; }
    .measurement-preview-table th:nth-child(9), .measurement-preview-table td:nth-child(9) { width: 50px; }
    .measurement-preview-table th:nth-child(10), .measurement-preview-table td:nth-child(10) { width: 50px; }
    .measurement-preview-table th:nth-child(11), .measurement-preview-table td:nth-child(11) { width: 50px; }
    .measurement-preview-table th:nth-child(12), .measurement-preview-table td:nth-child(12) { width: 50px; }
    .measurement-preview-table th:nth-child(13), .measurement-preview-table td:nth-child(13) { width: 120px; }
    @media print {
      body { margin: 0; }
      .measurement-preview-report-header { border: none; }
    }
  </style>
</head>
<body>
  <div class="measurement-preview-report-header">
    <h1 class="measurement-preview-report-title">Bellary Infrastructure Pvt Ltd</h1>
  </div>

  <div class="measurement-preview-project-info">
    ${clientName ? `
      <div class="measurement-preview-info-row">
        <span class="measurement-preview-info-label">Client Name:</span>
        <span class="measurement-preview-info-value">${escapeHtml(clientName)}</span>
      </div>
    ` : ''}
    <div class="measurement-preview-info-row">
      <span class="measurement-preview-info-label">Work Order:</span>
      <span class="measurement-preview-info-value">${escapeHtml(workOrder || "-")}</span>
    </div>
    <div class="measurement-preview-info-row">
      <span class="measurement-preview-info-label">Department:</span>
      <span class="measurement-preview-info-value">${escapeHtml(department || "-")}</span>
    </div>
    <div class="measurement-preview-info-row">
      <span class="measurement-preview-info-label">RA Numbers:</span>
      <span class="measurement-preview-info-value">${escapeHtml(raNumbers || "-")}</span>
    </div>
    <div class="measurement-preview-info-row">
      <span class="measurement-preview-info-label">Service Description:</span>
      <span class="measurement-preview-info-value">${escapeHtml(serviceDescription || "-")}</span>
    </div>
    <div class="measurement-preview-info-row">
      <span class="measurement-preview-info-label">Name of Work:</span>
      <span class="measurement-preview-info-value">${escapeHtml(nameOfWork || "-")}</span>
    </div>
    <div class="measurement-preview-info-row">
      <span class="measurement-preview-info-label">Report Date:</span>
      <span class="measurement-preview-info-value">${escapeHtml(reportDate || "-")}</span>
    </div>
  </div>

  <div class="measurement-preview-table-container">
    <table class="measurement-preview-table">
      <thead>
        <tr>
          <th>Drawing No</th>
          <th>Mark No</th>
          <th>Item Name</th>
          <th>Section</th>
          <th>Width</th>
          <th>Length</th>
          <th>Sec.Wgt</th>
          <th>Item Wgt</th>
          <th>Item Qty</th>
          <th>Mark Wgt</th>
          <th>Mark Qty</th>
          <th>Total Mark Wgt</th>
          <th>Remarks</th>
        </tr>
      </thead>
      <tbody>
        ${tableBody || `<tr><td colspan="13">No fabrication data available</td></tr>`}
      </tbody>
      <tfoot>
        <tr class="measurement-total-row">
          <td colspan="11">TOTAL</td>
          <td>${formatNumberOrEmpty(grandTotal)}</td>
          <td>-</td>
        </tr>
      </tfoot>
    </table>
  </div>

  <div class="measurement-preview-signature">
    <div class="measurement-preview-signature-company">For Bellary Infrastructure Pvt Ltd</div>
    <div class="measurement-preview-signature-line"></div>
    <div class="measurement-preview-signature-text">Authorized Signature</div>
  </div>
</body>
</html>
`
}

const escapeHtml = (value) =>
  value
    ? value
        .toString()
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;")
    : ""

const PreviewModal = ({onClose,onDownload,clientName,workOrder, department,raNo,serviceDescription,nameOfWork,reportDate,groupedList,itemRemarksData,grandTotal,canPrintReport,userRole,showAccessPopup,setShowAccessPopup,
}) => (
  <div className="measurement-preview-modal-overlay">
   {showAccessPopup && (
      <div className="restricted-overlay">
        <div className="restricted-popup">
          <h2 style={{ color: "#ef4444", marginBottom: "15px" }}>Access Restricted</h2>
          <p style={{ marginBottom: "25px", color: "#475569", fontSize: "15px" }}>
            Your role is <strong>{userRole || "read-only"}</strong>. <br />
            You don’t have permission to <strong>download or print</strong> this report.
          </p>
          <button
            onClick={() => setShowAccessPopup(false)} className="setshowsuccess_popup">
            OK
          </button>
        </div>
      </div>
    )}

    <div className="measurement-preview-modal-content">
      <div className="measurement-preview-modal-header">
        <h3 className="measurement-preview-modal-title">Billing Report Measurement - Preview</h3>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
           <button
            className="measurement-preview-download-btn"
            onClick={onDownload}
            disabled={!canPrintReport}
            style={{
              backgroundColor: canPrintReport ? "#2563eb" : "#94a3b8",
              cursor: canPrintReport ? "pointer" : "not-allowed",
              opacity: canPrintReport ? 1 : 0.6,
            }}
          >
            <Download size={14} />
            Print 
          </button>
          
          <button className="measurement-preview-close-btn" onClick={onClose}>
            ×
          </button>
        </div>
      </div>
      <div className="measurement-preview-content">
        <div className="measurement-preview-report-header">
          <h1 className="measurement-preview-report-title">Bellary Infrastructure Pvt Ltd</h1>
        </div>

        <div className="measurement-preview-project-info">
          {clientName && (
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">Client Name:</span>
              <span className="measurement-preview-info-value">{clientName}</span>
            </div>
          )}
          <div className="measurement-preview-info-row">
            <span className="measurement-preview-info-label">Work Order:</span>
            <span className="measurement-preview-info-value">{workOrder || "-"}</span>
          </div>
          <div className="measurement-preview-info-row">
            <span className="measurement-preview-info-label">Department:</span>
            <span className="measurement-preview-info-value">{department || "-"}</span>
          </div>
          <div className="measurement-preview-info-row">
            <span className="measurement-preview-info-label">RA No:</span>
            <span className="measurement-preview-info-value">{raNo || "-"}</span>
          </div>
          <div className="measurement-preview-info-row">
            <span className="measurement-preview-info-label">Service Description:</span>
            <span className="measurement-preview-info-value">{serviceDescription || "-"}</span>
          </div>
          <div className="measurement-preview-info-row">
            <span className="measurement-preview-info-label">Name of Work:</span>
            <span className="measurement-preview-info-value">{nameOfWork || "-"}</span>
          </div>
          <div className="measurement-preview-info-row">
            <span className="measurement-preview-info-label">Report Date:</span>
            <span className="measurement-preview-info-value">{reportDate || "-"}</span>
          </div>
        </div>

        <div className="measurement-preview-table-container">
          <table className="measurement-preview-table">
            <thead>
              <tr>
                <th>Drawing No</th>
                <th>Mark No</th>
                <th>Item Name</th>
                <th>Section</th>
                <th>Width</th>
                <th>Length</th>
                <th>Sec.Wgt</th>
                <th>Item Wgt</th>
                <th>Item Qty</th>
                <th>Mark Wgt</th>
                <th>Mark Qty</th>
                <th>Total Mark Wgt</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>{renderGroupedTableBody(groupedList, itemRemarksData)}</tbody>
            <tfoot>
              <tr className="measurement-total-row">
                <td colSpan="11">TOTAL</td>
                <td>{formatNumberOrEmpty(grandTotal)}</td>
                <td>-</td>
              </tr>
            </tfoot>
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

const MultiSelectDropdown = React.forwardRef(MultiSelectDropdownWithRef)
export default ReportTemplateFabrication;