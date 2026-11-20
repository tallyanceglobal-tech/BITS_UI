import { useState, useEffect, useRef } from "react"
import { ChevronDown, Search, X, Calendar, Eye, Download, ArrowLeft } from "lucide-react"
import { VscReport } from "react-icons/vsc"
import { ToastContainer, toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import axios from "axios"
import html2canvas from "html2canvas"
import jsPDF from "jspdf"
import "../ReportsNewComponent/Reportemplatethree.css"
import API_NATURAL from "../config/api"

const API_BASE = `${API_NATURAL.MAIN_API}/api/V2.0/alignment-production/prefabricated`

const ReportTemplatePreFabricatedDrawingEntryAlignment = ({
  onBack,
  clientName: propClientName,
  workOrder: propWorkOrder,
  department: propDepartment,
  serviceDescription: propServiceDescription,
  raNo: propRaNo,
  orderId: propOrderId,
  dataModule: propDataModule,
}) => {
  const [loading, setLoading] = useState(false)
  const [tableLoading, setTableLoading] = useState(false)
  const [showTable, setShowTable] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [isPdfGenerating, setIsPdfGenerating] = useState(false)

  const [selectedWorkOrder, setSelectedWorkOrder] = useState(propWorkOrder ? [propWorkOrder] : [])
  const [selectedBuilding, setSelectedBuilding] = useState([])
  const [selectedProject, setSelectedProject] = useState([])
  const [selectedRANo, setSelectedRANo] = useState(propRaNo ? [propRaNo] : [])
  const [reportDate, setReportDate] = useState(new Date().toISOString().split("T")[0])
  const [nameOfWork, setNameOfWork] = useState("")

  const [workOrderSearch, setWorkOrderSearch] = useState("")
  const [buildingSearch, setBuildingSearch] = useState("")
  const [projectSearch, setProjectSearch] = useState("")
  const [raNoSearch, setRaNoSearch] = useState("")

  const [showWorkOrderDropdown, setShowWorkOrderDropdown] = useState(false)
  const [showBuildingDropdown, setShowBuildingDropdown] = useState(false)
  const [showProjectDropdown, setShowProjectDropdown] = useState(false)
  const [showRaNoDropdown, setShowRaNoDropdown] = useState(false)

  const workOrderDropdownRef = useRef(null)
  const buildingDropdownRef = useRef(null)
  const projectDropdownRef = useRef(null)
  const raNoDropdownRef = useRef(null)
  const previewRef = useRef(null)

  const [workOrderOptions, setWorkOrderOptions] = useState([])
  const [buildingOptions, setBuildingOptions] = useState([])
  const [projectOptions, setProjectOptions] = useState([])
  const [raNoOptions, setRaNoOptions] = useState([])

  const [alignmentData, setAlignmentData] = useState([])
  const [nestedGroupedAlignmentData, setNestedGroupedAlignmentData] = useState({})

  const hasAutoSearched = useRef(false)

  useEffect(() => {
    fetchWorkOrders()
  }, [])

  useEffect(() => {
    if (propWorkOrder && propRaNo && !hasAutoSearched.current && selectedWorkOrder.length === 0) {
      setSelectedWorkOrder([propWorkOrder])
      setSelectedRANo([propRaNo])
      hasAutoSearched.current = true
      fetchAlignmentData()
      setShowTable(true)
    }
  }, [propWorkOrder, propRaNo])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (workOrderDropdownRef.current && !workOrderDropdownRef.current.contains(e.target)) {
        setShowWorkOrderDropdown(false)
      }
      if (buildingDropdownRef.current && !buildingDropdownRef.current.contains(e.target)) {
        setShowBuildingDropdown(false)
      }
      if (projectDropdownRef.current && !projectDropdownRef.current.contains(e.target)) {
        setShowProjectDropdown(false)
      }
      if (raNoDropdownRef.current && !raNoDropdownRef.current.contains(e.target)) {
        setShowRaNoDropdown(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const fetchWorkOrders = async () => {
    try {
      setLoading(true)
      const res = await axios.get(`${API_BASE}/work-orders`)
      if (Array.isArray(res.data)) {
        const data = res.data.map((wo) => ({ value: wo, label: wo })).sort((a, b) => a.label.localeCompare(b.label))
        setWorkOrderOptions(data)
      }
    } catch (err) {
      console.error("Work orders error:", err)
      toast.error("Failed to load Work Orders")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (selectedWorkOrder.length > 0) {
      const fetchBuildings = async () => {
        try {
          const res = await axios.get(`${API_BASE}/buildings?workOrder=${encodeURIComponent(selectedWorkOrder[0])}`)
          if (Array.isArray(res.data)) {
            const data = res.data.map((b) => ({ value: b, label: b })).sort((a, b) => a.label.localeCompare(b.label))
            setBuildingOptions(data)
            if (data.length > 0) setSelectedBuilding(data.map((d) => d.value))
          }
        } catch (err) {
          console.error("Buildings error:", err)
          setBuildingOptions([])
          setSelectedBuilding([])
        }
      }
      fetchBuildings()
    } else {
      setBuildingOptions([])
      setSelectedBuilding([])
    }
  }, [selectedWorkOrder])

  useEffect(() => {
    if (selectedWorkOrder.length > 0 && selectedBuilding.length > 0) {
      const fetchProjects = async () => {
        try {
          const res = await axios.get(
            `${API_BASE}/projectName?workOrder=${encodeURIComponent(
              selectedWorkOrder[0],
            )}&buildingName=${encodeURIComponent(selectedBuilding[0])}`,
          )
          if (Array.isArray(res.data)) {
            const data = res.data.map((p) => ({ value: p, label: p })).sort((a, b) => a.label.localeCompare(b.label))
            setProjectOptions(data)
            if (data.length > 0) setSelectedProject(data.map((d) => d.value))
          }
        } catch (err) {
          console.error("Projects error:", err)
          setProjectOptions([])
          setSelectedProject([])
        }
      }
      fetchProjects()
    } else {
      setProjectOptions([])
      setSelectedProject([])
    }
  }, [selectedWorkOrder, selectedBuilding])

  useEffect(() => {
    if (selectedWorkOrder.length > 0) {
      const fetchRaNos = async () => {
        try {
          const res = await axios.get(`${API_BASE}/ra-nos?workOrders=${encodeURIComponent(selectedWorkOrder[0])}`)
          if (Array.isArray(res.data)) {
            const data = res.data.map((r) => ({ value: r, label: r })).sort((a, b) => a.label.localeCompare(b.label))
            setRaNoOptions(data)
            if (propRaNo && data.some((opt) => opt.value === propRaNo)) {
              setSelectedRANo([propRaNo])
            }
          }
        } catch (err) {
          console.error("RA Nos error:", err)
          setRaNoOptions([])
        }
      }
      fetchRaNos()
    } else {
      setRaNoOptions([])
      setSelectedRANo([])
    }
  }, [selectedWorkOrder])

  const fetchAlignmentData = async () => {
    if (selectedWorkOrder.length === 0) {
      toast.warning("Please select a Work Order")
      return
    }

    try {
      setTableLoading(true)
      setAlignmentData([])
      setNestedGroupedAlignmentData({})

      let url = `${API_BASE}/allData?workOrder=${encodeURIComponent(selectedWorkOrder[0])}`

      if (selectedBuilding.length > 0) {
        url = `${API_BASE}/allDataByWorkorderAndBuildingName?workOrder=${encodeURIComponent(
          selectedWorkOrder[0],
        )}&buildingName=${encodeURIComponent(selectedBuilding[0])}`
      }

      if (selectedBuilding.length > 0 && selectedProject.length > 0) {
        url = `${API_BASE}/allData/ByWorkorderBuildingnameAndProject?workOrder=${encodeURIComponent(
          selectedWorkOrder[0],
        )}&buildingName=${encodeURIComponent(selectedBuilding[0])}&projectName=${encodeURIComponent(
          selectedProject[0],
        )}`
      }

      if (selectedRANo.length > 0) {
        const raNoParams = selectedRANo.map((ra) => `raNo=${encodeURIComponent(ra)}`).join("&")
        url = `${API_BASE}/allDataByRaNo?workOrder=${encodeURIComponent(selectedWorkOrder[0])}&${raNoParams}`
      }

      console.log("[v0] Fetching Prefabricated Alignment Data →", url)
      const res = await axios.get(url)

      const responseData = res.data?.data || res.data
      const rawData = Array.isArray(responseData) ? responseData : []

      if (!Array.isArray(rawData) || rawData.length === 0) {
        toast.info("No prefabricated alignment data found for selected filters.")
        setAlignmentData([])
        setNestedGroupedAlignmentData({})
        return
      }

      const grouped = {}
      rawData.forEach((item) => {
        const wo = item.workOrder || selectedWorkOrder[0]
        const key = `${item.drawingNo || "N/A"}_${item.markNo || "N/A"}`
        if (!grouped[wo]) grouped[wo] = {}
        if (!grouped[wo][key]) {
          grouped[wo][key] = {
            drawingNo: item.drawingNo || "N/A",
            markNo: item.markNo || "N/A",
            markWgt: Number.parseFloat(item.markWeight || item.markWgt || 0),
            markQty: Number.parseFloat(item.markQty || 1),
            data: [],
          }
        }
        grouped[wo][key].data.push(item)
      })

      setNestedGroupedAlignmentData(grouped)
      setAlignmentData(rawData)

      const totalRecords = rawData.length
      const totalGroups = Object.values(grouped).reduce((sum, wo) => sum + Object.keys(wo).length, 0)
      toast.success(`Loaded ${totalRecords} records (${totalGroups} unique marks) from Prefabricated Alignment`)
    } catch (err) {
      console.error("Prefabricated data fetch error:", err.response || err)
      toast.error("Failed to load prefabricated alignment data")
      setAlignmentData([])
      setNestedGroupedAlignmentData({})
    } finally {
      setTableLoading(false)
    }
  }

  const handleShowTable = () => {
    if (selectedWorkOrder.length === 0) {
      toast.warning("Please select Work Order")
      return
    }
    fetchAlignmentData()
    setShowTable(true)
  }

  const handleClearSearch = () => {
    setShowTable(false)
    setSelectedWorkOrder([])
    setSelectedBuilding([])
    setSelectedProject([])
    setSelectedRANo([])
    setAlignmentData([])
    setNestedGroupedAlignmentData({})
    setWorkOrderSearch("")
    setBuildingSearch("")
    setProjectSearch("")
    setRaNoSearch("")
    hasAutoSearched.current = false
  }

  const calculateGrandTotal = () => {
    let total = 0
    Object.keys(nestedGroupedAlignmentData).forEach((wo) => {
      Object.keys(nestedGroupedAlignmentData[wo]).forEach((key) => {
        const g = nestedGroupedAlignmentData[wo][key]
        total += g.markWgt * g.markQty
      })
    })
    return total
  }

  const renderGroupedTableBody = () => {
    if (Object.keys(nestedGroupedAlignmentData).length === 0) {
      return (
        <tr>
          <td colSpan="6" className="measurement-no-data">
            <div className="measurement-no-data-content">
              <Calendar className="measurement-no-data-icon" />
              <span>No data available</span>
            </div>
          </td>
        </tr>
      )
    }

    const rows = []
    Object.keys(nestedGroupedAlignmentData).forEach((wo) => {
      Object.keys(nestedGroupedAlignmentData[wo]).forEach((key) => {
        const g = nestedGroupedAlignmentData[wo][key]
        const total = (g.markWgt * g.markQty).toFixed(3)
        rows.push(
          <tr key={`${wo}-${key}`}>
            <td>{g.drawingNo}</td>
            <td>{g.markNo}</td>
            <td>{g.markWgt.toFixed(3)}</td>
            <td>{g.markQty}</td>
            <td>{total}</td>
            <td></td>
          </tr>,
        )
      })
    })

    const grandTotal = calculateGrandTotal()
    if (grandTotal > 0) {
      rows.push(
        <tr key="grand-total" className="total-row">
          <td colSpan="4" style={{ textAlign: "right", fontWeight: "bold" }}>
            TOTAL:
          </td>
          <td style={{ fontWeight: "bold", color: "#0ea5e9" }}>{grandTotal.toFixed(3)}</td>
          <td></td>
        </tr>,
      )
    }

    return rows
  }

  const handlePrint = async () => {
    if (!previewRef.current) return
    setIsPdfGenerating(true)
    toast.info("Generating PDF...")

    try {
      const content = previewRef.current.querySelector(".print-content")
      const canvas = await html2canvas(content, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      })
      const imgData = canvas.toDataURL("image/png")
      const pdf = new jsPDF("p", "mm", "a4")
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = pdf.internal.pageSize.getHeight() - 20
      const imgWidth = pdfWidth - 20
      const imgHeight = (canvas.height * imgWidth) / canvas.width

      let heightLeft = imgHeight
      let position = 10

      pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight)
      heightLeft -= pdfHeight

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight
        pdf.addPage()
        pdf.addImage(imgData, "PNG", 10, position + 10, imgWidth, imgHeight)
        heightLeft -= pdfHeight
      }

      const fileName = `Prefabricated_Alignment_${selectedWorkOrder[0]}_${reportDate}.pdf`
      pdf.save(fileName)
      toast.success("PDF downloaded successfully!")
    } catch (err) {
      console.error(err)
      toast.error("Failed to generate PDF")
    } finally {
      setIsPdfGenerating(false)
    }
  }

  const generateReportHTML = () => {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Pre-Fabricated Drawing Entry Alignment Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 0; padding: 10mm; font-size: 11.5px; }
    .print-content { width: 100%; }
    .report-header { text-align: center; margin-bottom: 16px; border-bottom: 3px solid #0ea5e9; padding-bottom: 10px; }
    .report-title { font-size: 22px; font-weight: 800; margin: 0 0 4px 0; }
    .project-info { margin: 14px 0; background: #f9fafb; padding: 10px; border-radius: 6px; border: 1.5px solid #e5e7eb; font-size: 11px; }
    .info-row { display: flex; margin-bottom: 5px; }
    .info-label { font-weight: 700; min-width: 135px; font-size: 10.5px; }
    .info-value { font-weight: 600; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 10.5px; }
    th { background: #1f2937; color: white; padding: 7px 5px; text-align: center; font-size: 9.5px; }
    td { padding: 5px 4px; border: 1px solid #e5e7eb; text-align: center; }
    tbody tr:nth-child(even) { background: #f9fafb; }
    .total-row { background: white !important; font-weight: bold; border-top: 3px solid #0ea5e9 !important; }
    .total-row td { padding: 9px 5px !important; font-size: 11.5px !important; }
    .signature-section { margin-top: 35px; text-align: center; border-top: 3px solid #0ea5e9; padding-top: 18px; }
    .company-name { font-size: 15px; font-weight: 700; margin-bottom: 28px; }
    .signature-line { margin: 28px auto 6px auto; border-bottom: 2px solid #1f2937; width: 170px; }
  </style>
</head>
<body>
  <div class="print-content">
    <div class="report-header">
      <h1 class="report-title">PRE-FABRICATED DRAWING ENTRY ALIGNMENT REPORT</h1>
      <p>Bellary Infrastructure Pvt Ltd</p>
    </div>
    <div class="project-info">
      <div class="info-row"><span class="info-label">Client Name:</span><span class="info-value">${
        propClientName || "-"
      }</span></div>
      <div class="info-row"><span class="info-label">Service Description:</span><span class="info-value">${
        propServiceDescription || "-"
      }</span></div>
      <div class="info-row"><span class="info-label">Name of Work:</span><span class="info-value">${
        nameOfWork || "Alignment of Steel Structures"
      }</span></div>
      <div class="info-row"><span class="info-label">Work Order:</span><span class="info-value">${selectedWorkOrder.join(
        ", ",
      )}</span></div>
      <div class="info-row"><span class="info-label">RA NO:</span><span class="info-value">${
        selectedRANo.join(", ") || "-"
      }</span></div>
      <div class="info-row"><span class="info-label">Date:</span><span class="info-value">${reportDate}</span></div>
    </div>
    <table>
      <thead>
        <tr>
          <th>Drawing No</th>
          <th>Mark No</th>
          <th>Mark Wgt</th>
          <th>Mark Qty</th>
          <th>Total Mark Wgt</th>
          <th>Remarks</th>
        </tr>
      </thead>
      <tbody>
        ${
          Object.keys(nestedGroupedAlignmentData).length === 0
            ? '<tr><td colspan="6" style="text-align:center;padding:28px;color:#6b7280;">No data available</td></tr>'
            : Object.keys(nestedGroupedAlignmentData)
                .map((wo) =>
                  Object.keys(nestedGroupedAlignmentData[wo])
                    .map((key) => {
                      const g = nestedGroupedAlignmentData[wo][key]
                      const total = (g.markWgt * g.markQty).toFixed(3)
                      return `<tr><td>${g.drawingNo}</td><td>${g.markNo}</td><td>${g.markWgt.toFixed(
                        3,
                      )}</td><td>${g.markQty}</td><td>${total}</td><td></td></tr>`
                    })
                    .join(""),
                )
                .join("")
        }
        ${
          calculateGrandTotal() > 0
            ? `<tr class="total-row"><td colspan="4" style="text-align:right;">TOTAL:</td><td>${calculateGrandTotal().toFixed(
                3,
              )}</td><td></td></tr>`
            : ""
        }
      </tbody>
    </table>
    <div class="signature-section">
      <div class="company-name">For Bellary Infrastructure Pvt Ltd</div>
      <div class="signature-line"></div>
      <div>Authorized Signature</div>
    </div>
  </div>
</body>
</html>`
  }

  const MultiSelectDropdown = ({
    label,
    selectedValues,
    options,
    onSelectionChange,
    searchTerm,
    onSearchChange,
    showDropdown,
    setShowDropdown,
    dropdownRef,
    disabled = false,
  }) => {
    const filtered = searchTerm
      ? options.filter((o) => o.label.toLowerCase().includes(searchTerm.toLowerCase()))
      : options

    const handleDropdownClick = (e) => {
      e.stopPropagation()
      if (!disabled) {
        setShowDropdown(!showDropdown)
      }
    }

    const handleSearchChange = (e) => {
      e.stopPropagation()
      onSearchChange(e.target.value)
    }

    const handleCheckboxChange = (e, value) => {
      e.stopPropagation()
      onSelectionChange(
        selectedValues.includes(value) ? selectedValues.filter((v) => v !== value) : [...selectedValues, value],
      )
    }

    const handleSelectAll = (e) => {
      e.stopPropagation()
      onSelectionChange(selectedValues.length === filtered.length ? [] : filtered.map((o) => o.value))
    }

    return (
      <div className={`measurement-work-order-group ${disabled ? "disabled" : ""}`} ref={dropdownRef}>
        <label>{label}</label>
        <div className="measurement-multi-select-wrapper">
          <div className="measurement-multi-select-display" onClick={handleDropdownClick}>
            {selectedValues.length === 0 ? "Select..." : `${selectedValues.length} selected`}
            <ChevronDown className="measurement-select-icon" />
          </div>
          {showDropdown && !disabled && (
            <div className="measurement-multi-select-dropdown">
              <div className="measurement-dropdown-search">
                <input
                  type="text"
                  placeholder={`Search ${label.toLowerCase()}...`}
                  value={searchTerm}
                  onChange={handleSearchChange}
                  className="measurement-search-input"
                />
              </div>
              <label className="measurement-multi-select-option">
                <input
                  type="checkbox"
                  checked={selectedValues.length === filtered.length && filtered.length > 0}
                  onChange={handleSelectAll}
                />
                <span>Select All</span>
              </label>
              {filtered.map((option) => (
                <label key={option.value} className="measurement-multi-select-option">
                  <input
                    type="checkbox"
                    checked={selectedValues.includes(option.value)}
                    onChange={(e) => handleCheckboxChange(e, option.value)}
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  const PreviewModal = () => (
    <div className="measurement-preview-modal-overlay no-print">
      <div className="measurement-preview-modal-content" ref={previewRef}>
        <div className="measurement-preview-modal-header no-print">
          <h3>Preview - Pre-Fabricated Drawing Entry Alignment</h3>
          <div style={{ display: "flex", gap: "8px" }}>
            <button className="measurement-preview-download-btn" onClick={handlePrint} disabled={isPdfGenerating}>
              <Download size={14} /> {isPdfGenerating ? "Generating..." : "Download PDF"}
            </button>
            <button className="measurement-preview-close-btn" onClick={() => setShowPreview(false)}>
              ×
            </button>
          </div>
        </div>
        <div
          className="measurement-preview-content print-content"
          dangerouslySetInnerHTML={{ __html: generateReportHTML() }}
        />
      </div>
    </div>
  )

  return (
    <div className="measurement-reports-container">
      <div className="measurement-report-detail-view">
        <div className="measurement-report-detail-header">
          <button className="measurement-back-button" onClick={onBack}>
            <ArrowLeft size={16} /> <span>Back to Reports</span>
          </button>
          <div className="measurement-report-detail-title">
            <div className="measurement-report-icon red">
              <VscReport />
            </div>
            <h2>Pre-Fabricated Drawing Entry Alignment Report</h2>
          </div>
        </div>

        <div className="measurement-detail-section">
          <div className="measurement-filter-section">
            <MultiSelectDropdown
              label="Work Order"
              selectedValues={selectedWorkOrder}
              options={workOrderOptions}
              onSelectionChange={setSelectedWorkOrder}
              searchTerm={workOrderSearch}
              onSearchChange={setWorkOrderSearch}
              showDropdown={showWorkOrderDropdown}
              setShowDropdown={setShowWorkOrderDropdown}
              dropdownRef={workOrderDropdownRef}
            />
            <MultiSelectDropdown
              label="Building Name"
              selectedValues={selectedBuilding}
              options={buildingOptions}
              onSelectionChange={setSelectedBuilding}
              searchTerm={buildingSearch}
              onSearchChange={setBuildingSearch}
              showDropdown={showBuildingDropdown}
              setShowDropdown={setShowBuildingDropdown}
              dropdownRef={buildingDropdownRef}
              disabled={selectedWorkOrder.length === 0}
            />
            <MultiSelectDropdown
              label="Project"
              selectedValues={selectedProject}
              options={projectOptions}
              onSelectionChange={setSelectedProject}
              searchTerm={projectSearch}
              onSearchChange={setProjectSearch}
              showDropdown={showProjectDropdown}
              setShowDropdown={setShowProjectDropdown}
              dropdownRef={projectDropdownRef}
              disabled={selectedBuilding.length === 0}
            />
            <MultiSelectDropdown
              label="RA No"
              selectedValues={selectedRANo}
              options={raNoOptions}
              onSelectionChange={setSelectedRANo}
              searchTerm={raNoSearch}
              onSearchChange={setRaNoSearch}
              showDropdown={showRaNoDropdown}
              setShowDropdown={setShowRaNoDropdown}
              dropdownRef={raNoDropdownRef}
              disabled={selectedWorkOrder.length === 0}
            />

            <div className="measurement-button-group">
              <button
                className="measurement-search-btn"
                onClick={handleShowTable}
                disabled={tableLoading || selectedWorkOrder.length === 0}
              >
                <Search size={12} /> {tableLoading ? "Loading..." : "Search"}
              </button>
              {showTable && (
                <button className="measurement-clear-btn" onClick={handleClearSearch}>
                  <X size={12} /> Clear
                </button>
              )}
              {showTable && Object.keys(nestedGroupedAlignmentData).length > 0 && (
                <button className="measurement-preview-btn" onClick={() => setShowPreview(true)}>
                  <Eye size={12} /> Preview
                </button>
              )}
            </div>
          </div>

          {showTable && (
            <div className="measurement-table-section">
              {tableLoading ? (
                <div className="measurement-loading">
                  <div className="measurement-loading-spinner"></div>
                  <span>Loading prefabricated alignment data...</span>
                </div>
              ) : (
                <>
                  <div className="measurement-table-wrapper">
                    <table className="measurement-data-table">
                      <thead>
                        <tr>
                          <th>Drawing No</th>
                          <th>Mark No</th>
                          <th>Mark Wgt</th>
                          <th>Mark Qty</th>
                          <th>Total Mark Wgt</th>
                          <th>Remarks</th>
                        </tr>
                      </thead>
                      <tbody>{renderGroupedTableBody()}</tbody>
                    </table>
                  </div>

                  {Object.keys(nestedGroupedAlignmentData).length > 0 && (
                    <div className="measurement-additional-section">
                      <div className="measurement-form-row">
                        <div className="measurement-input-group">
                          <label>Work Name</label>
                          <input
                            type="text"
                            value={nameOfWork}
                            onChange={(e) => setNameOfWork(e.target.value)}
                            placeholder="Enter work name"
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
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {showPreview && <PreviewModal />}

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </div>
  )
}

export default ReportTemplatePreFabricatedDrawingEntryAlignment;
