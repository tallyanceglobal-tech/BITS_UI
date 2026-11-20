import { useState, useEffect, useRef } from "react";
import {ChevronDown,Search,X,Calendar,Filter,ArrowLeft,Eye,Download,} from "lucide-react";
import { RiBrushFill } from "react-icons/ri";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import "../ReportsNewComponent/Reportemplatethree.css";
import API_NATURAL from "../config/api";
import api from "../config/apiinstance";

 
const API_BASE = (`${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/painting-production/report`);

const ReportTemplatePainting = ({
  selectedReportId,
  onBack,
  clientName: propClientName = "",
  workOrder: propWorkOrder = "",
  department: propDepartment = "",
  raNo: propRaNo = "",
}) => {
  const [loading, setLoading] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [isPdfGenerating, setIsPdfGenerating] = useState(false);

  const [selectedWorkOrder, setSelectedWorkOrder] = useState(propWorkOrder ? [propWorkOrder] : []);
  const [selectedBuilding, setSelectedBuilding] = useState([]);
  const [selectedProject, setSelectedProject] = useState(propDepartment ? [propDepartment] : []);
  const [selectedRANo, setSelectedRANo] = useState(propRaNo ? [propRaNo] : []);
  const [reportDate, setReportDate] = useState(new Date().toISOString().split("T")[0]);
  const [nameOfWork, setNameOfWork] = useState("");
  const [clientName, setClientName] = useState(propClientName);

  const [workOrderSearch, setWorkOrderSearch] = useState("");
  const [buildingSearch, setBuildingSearch] = useState("");
  const [projectSearch, setProjectSearch] = useState("");
  const [raNoSearch, setRaNoSearch] = useState("");

  const [showWorkOrderDropdown, setShowWorkOrderDropdown] = useState(false);
  const [showBuildingDropdown, setShowBuildingDropdown] = useState(false);
  const [showProjectDropdown, setShowProjectDropdown] = useState(false);
  const [showRaNoDropdown, setShowRaNoDropdown] = useState(false);

  const workOrderDropdownRef = useRef(null);
  const buildingDropdownRef = useRef(null);
  const projectDropdownRef = useRef(null);
  const raNoDropdownRef = useRef(null);
  const previewRef = useRef(null);

  const [workOrderOptions, setWorkOrderOptions] = useState([]);
  const [buildingOptions, setBuildingOptions] = useState([]);
  const [projectOptions, setProjectOptions] = useState([]);
  const [raNoOptions, setRaNoOptions] = useState([]);

  const [nestedGroupedData, setNestedGroupedData] = useState({});

  const hasAutoSearched = useRef(false);

  // Load Work Orders on mount
  useEffect(() => {
    fetchWorkOrders();
  }, []);

  // Auto-fill props & auto-search if passed from parent
  useEffect(() => {
    if (propClientName) setClientName(propClientName);
    if (propWorkOrder) setSelectedWorkOrder([propWorkOrder]);
    if (propDepartment) setSelectedProject([propDepartment]);
    if (propRaNo) setSelectedRANo([propRaNo]);

    if (!hasAutoSearched.current && propWorkOrder && propRaNo) {
      setShowTable(true);
      fetchPaintingData();
      hasAutoSearched.current = true;
    }
  }, [propWorkOrder, propDepartment, propRaNo, propClientName]);

  const fetchWorkOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get(`${API_BASE}/work-orders`);
      const sorted = res.data.map(wo => ({ value: wo, label: wo })).sort((a, b) => a.label.localeCompare(b.label));
      setWorkOrderOptions(sorted);
    } catch (err) {
      toast.error("Failed to load Work Orders");
    } finally {
      setLoading(false);
    }
  };

  // Load Buildings
  useEffect(() => {
    if (selectedWorkOrder.length === 0) {
      setBuildingOptions([]);
      setSelectedBuilding([]);
      return;
    }
    const fetchBuildings = async () => {
      try {
        const params = new URLSearchParams();
        selectedWorkOrder.forEach(wo => params.append("workOrders", wo));
        const res = await api.get(`${API_BASE}/buildings?${params}`);
        const sorted = res.data.map(b => ({ value: b, label: b })).sort((a, b) => a.label.localeCompare(b.label));
        setBuildingOptions(sorted);
        setSelectedBuilding(sorted.map(o => o.value));
      } catch (err) {
        toast.error("Failed to load Buildings");
      }
    };
    fetchBuildings();
  }, [selectedWorkOrder]);

  // Load Projects
  useEffect(() => {
    if (selectedWorkOrder.length === 0 || selectedBuilding.length === 0) {
      setProjectOptions([]);
      setSelectedProject([]);
      return;
    }
    const fetchProjects = async () => {
      try {
        const params = new URLSearchParams();
        selectedWorkOrder.forEach(wo => params.append("workOrders", wo));
        selectedBuilding.forEach(b => params.append("buildings", b));
        const res = await api.get(`${API_BASE}/projects?${params}`);
        const sorted = res.data.map(p => ({ value: p, label: p })).sort((a, b) => a.label.localeCompare(b.label));
        setProjectOptions(sorted);
        setSelectedProject(sorted.map(o => o.value));
      } catch (err) {
        toast.error("Failed to load Projects");
      }
    };
    fetchProjects();
  }, [selectedWorkOrder, selectedBuilding]);

  // Load RA Nos
  useEffect(() => {
    if (selectedWorkOrder.length === 0) {
      setRaNoOptions([]);
      return;
    }
    const fetchRaNos = async () => {
      try {
        const params = new URLSearchParams();
        selectedWorkOrder.forEach(wo => params.append("workOrders", wo));
        const res = await api.get(`${API_BASE}/ra-nos?${params}`);
        const sorted = res.data.map(r => ({ value: r, label: r })).sort((a, b) => a.label.localeCompare(b.label));
        setRaNoOptions(sorted);
      } catch (err) {
        toast.error("Failed to load RA Nos");
      }
    };
    fetchRaNos();
  }, [selectedWorkOrder]);

  // Fetch main data
  const fetchPaintingData = async () => {
    if (selectedWorkOrder.length === 0 || selectedRANo.length === 0) {
      toast.warning("Please select Work Order and RA No");
      return;
    }

    try {
      setTableLoading(true);
      const params = new URLSearchParams();
      selectedWorkOrder.forEach(wo => params.append("workOrders", wo));
      selectedRANo.forEach(ra => params.append("raNos", ra));

      const res = await api.get(`${API_BASE}/data?${params}`);
      const rawData = res.data;

      const grouped = {};
      rawData.forEach(item => {
        const wo = item.workOrder || "Unknown";
        const key = `${item.drawingNo}_${item.markNo}`;
        if (!grouped[wo]) grouped[wo] = {};
        if (!grouped[wo][key]) {
          grouped[wo][key] = {
            drawingNo: item.drawingNo,
            markNo: item.markNo,
            markWeight: parseFloat(item.markWeight || 0),
            markQty: parseFloat(item.markQty || 0),
          };
        }
      });

      setNestedGroupedData(grouped);

      const totalGroups = Object.values(grouped).reduce((sum, wo) => sum + Object.keys(wo).length, 0);
      toast.success(`Loaded ${rawData.length} records (${totalGroups} unique items)`);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load painting data");
    } finally {
      setTableLoading(false);
    }
  };

  const handleShowTable = () => {
    fetchPaintingData();
    setShowTable(true);
  };

  const handleClearSearch = () => {
    setShowTable(false);
    setSelectedWorkOrder([]);
    setSelectedBuilding([]);
    setSelectedProject([]);
    setSelectedRANo([]);
    setNestedGroupedData({});
    setWorkOrderSearch("");
    setBuildingSearch("");
    setProjectSearch("");
    setRaNoSearch("");
    hasAutoSearched.current = false;
  };

  const canShowSearchButton = () => selectedWorkOrder.length > 0 && selectedRANo.length > 0;

  const getActiveFilters = () => {
    const filters = [];
    if (clientName) filters.push({ label: "Client Name", value: clientName });
    if (selectedWorkOrder.length) filters.push({ label: "Work Order", value: selectedWorkOrder.join(", ") });
    if (selectedBuilding.length) filters.push({ label: "Building", value: selectedBuilding.join(", ") });
    if (selectedProject.length) filters.push({ label: "Project", value: selectedProject.join(", ") });
    if (selectedRANo.length) filters.push({ label: "RA No", value: selectedRANo.join(", ") });
    return filters;
  };

  const handlePreview = () => setShowPreview(true);

  const handlePrint = async () => {
    if (!previewRef.current) return;
    setIsPdfGenerating(true);
    toast.info("Generating PDF...");

    try {
      const content = previewRef.current.querySelector(".print-content");
      const canvas = await html2canvas(content, { scale: 2, useCORS: true, backgroundColor: "#ffffff" });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pdfWidth - 20;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 10;

      pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight;
      }

      pdf.save(`Painting-Report-${reportDate}-${selectedWorkOrder.join("-")}.pdf`);
      toast.success("PDF downloaded!");
    } catch (err) {
      toast.error("PDF generation failed");
    } finally {
      setIsPdfGenerating(false);
    }
  };

  const generateReportHTML = () => {
    const tableRows = generateTableBodyHTML();
    const grandTotal = Object.values(nestedGroupedData).reduce((sum, wo) => {
      return sum + Object.values(wo).reduce((s, i) => s + i.markWeight * i.markQty, 0);
    }, 0).toFixed(3);

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Painting Billing Report</title>
        <style>
          @page { size: A4; margin: 15mm; }
          body { font-family: Arial, sans-serif; margin:0; padding:0; color:#000; font-size:11.5px; line-height:1.5; }
          .print-content { padding:10mm; }
          .report-header { text-align:center; border-bottom:3px solid #0ea5e9; padding-bottom:10px; margin-bottom:16px; }
          .report-title { font-size:22px; font-weight:800; margin:0; text-transform:uppercase; }
          .report-subtitle { font-size:15px; color:#6b7280; margin-top:4px; }
          .project-info { background:#f9fafb; padding:12px; border-radius:6px; border:1.5px solid #e5e7eb; margin:14px 0; font-size:11px; }
          .info-row { display:flex; margin-bottom:6px; }
          .info-label { font-weight:700; width:135px; text-transform:uppercase; font-size:10.5px; }
          .info-value { font-weight:600; }
          table { width:100%; border-collapse:collapse; margin:16px 0; font-size:10.5px; }
          th { background:#1f2937; color:white; padding:8px 5px; text-align:center; font-size:9.5px; text-transform:uppercase; }
          td { padding:6px 4px; border:1px solid #e5e7eb; text-align:center; }
          tbody tr:nth-child(even) { background:#f9fafb; }
          .total-row { background:white !important; font-weight:bold; border-top:3px solid #0ea5e9; }
          .signature-section { margin-top:40px; text-align:center; border-top:3px solid #0ea5e9; padding-top:20px; }
          .company-name { font-size:15px; font-weight:700; margin-bottom:30px; text-transform:uppercase; }
          .signature-line { border-bottom:2px solid #000; width:180px; margin:30px auto 8px; }
        </style>
      </head>
      <body>
        <div class="print-content">
          <div class="report-header">
            <h1 class="report-title">BILLING REPORT PAINTING</h1>
            <p class="report-subtitle">Bellary Infrastructure Pvt Ltd</p>
          </div>
          <div class="project-info">
            <div class="info-row"><span class="info-label">Client Name:</span><span class="info-value">${clientName || "Not Selected"}</span></div>
            <div class="info-row"><span class="info-label">Name of Work:</span><span class="info-value">${nameOfWork || "Painting of Steel Structures"}</span></div>
            <div class="info-row"><span class="info-label">Building:</span><span class="info-value">${selectedBuilding.join(", ") || "Not Selected"}</span></div>
            <div class="info-row"><span class="info-label">Project:</span><span class="info-value">${selectedProject.join(", ") || "Not Selected"}</span></div>
            <div class="info-row"><span class="info-label">RA No:</span><span class="info-value">${selectedRANo.join(", ") || "Not Selected"}</span></div>
            <div class="info-row"><span class="info-label">Work Order & Date:</span><span class="info-value">${selectedWorkOrder.join(", ")} Dt. ${reportDate}</span></div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Drawing No</th>
                <th>Mark No</th>
                <th>Mark Wgt (MT)</th>
                <th>Mark Qty</th>
                <th>Total Weight (MT)</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>${tableRows}</tbody>
          </table>
          ${grandTotal > 0 ? `
            <div style="text-align:right; font-size:14px; font-weight:bold; margin-top:10px;">
              <span>TOTAL WEIGHT: </span><span style="color:#0ea5e9;">${grandTotal} MT</span>
            </div>
          ` : ""}
          <div class="signature-section">
            <div class="company-name">For Bellary Infrastructure Pvt Ltd</div>
            <div class="signature-line"></div>
            <div>Authorized Signature</div>
          </div>
        </div>
      </body>
      </html>
    `;
  };

  const generateTableBodyHTML = () => {
    if (Object.keys(nestedGroupedData).length === 0) {
      return `<tr><td colspan="6" style="text-align:center; padding:30px; color:#888;">No data available</td></tr>`;
    }

    let html = "";
    Object.keys(nestedGroupedData).forEach(wo => {
      Object.keys(nestedGroupedData[wo]).forEach(key => {
        const item = nestedGroupedData[wo][key];
        const total = (item.markWeight * item.markQty).toFixed(3);
        html += `
          <tr>
            <td>${item.drawingNo || ""}</td>
            <td>${item.markNo || ""}</td>
            <td>${item.markWeight.toFixed(3)}</td>
            <td>${item.markQty}</td>
            <td>${total}</td>
            <td></td>
          </tr>
        `;
      });
    });
    return html;
  };

  const MultiSelectDropdown = ({
  label, selectedValues, options, onSelectionChange,
  searchTerm, onSearchChange, showDropdown, setShowDropdown, dropdownRef, disabled = false,
}) => {
  const filtered = searchTerm
    ? options.filter(o => o.label.toLowerCase().includes(searchTerm.toLowerCase()))
    : options;

  const handleOptionChange = (value) => {
    if (selectedValues.includes(value)) {
      onSelectionChange(selectedValues.filter(v => v !== value));
    } else {
      onSelectionChange([...selectedValues, value]);
    }
    setShowDropdown(false);
    onSearchChange("");
  };

  return (
    <div className={`measurement-work-order-group ${disabled ? "disabled" : ""}`} ref={dropdownRef}>
      <label>{label}</label>
      <div className="measurement-multi-select-wrapper">
        <div
          className="measurement-multi-select-display"
          onClick={() => { if (!disabled) { setShowDropdown(!showDropdown); if (showDropdown) onSearchChange(""); } }}
          tabIndex={0}
        >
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
                onChange={e => onSearchChange(e.target.value)}
                onClick={e => e.stopPropagation()}
                className="measurement-search-input"
                autoFocus
              />
            </div>
            <label className="measurement-multi-select-option">
              <input
                type="checkbox"
                checked={selectedValues.length === filtered.length && filtered.length > 0}
                onChange={() => { onSelectionChange(selectedValues.length === filtered.length ? [] : filtered.map(o => o.value)); setShowDropdown(false); onSearchChange(""); }}
              />
              <span>Select All</span>
            </label>
            {filtered.map(opt => (
              <label key={opt.value} className="measurement-multi-select-option">
                <input
                  type="checkbox"
                  checked={selectedValues.includes(opt.value)}
                  onChange={() => handleOptionChange(opt.value)}
                />
                <span>{opt.label}</span>
              </label>
            ))}
            {filtered.length === 0 && searchTerm && <div className="measurement-no-options">No options found</div>}
          </div>
        )}
      </div>
    </div>
  );
};

  useEffect(() => {
  const handler = (e) => {
    if (workOrderDropdownRef.current && !workOrderDropdownRef.current.contains(e.target)) {
      setShowWorkOrderDropdown(false); setWorkOrderSearch("");
    }
    if (buildingDropdownRef.current && !buildingDropdownRef.current.contains(e.target)) {
      setShowBuildingDropdown(false); setBuildingSearch("");
    }
    if (projectDropdownRef.current && !projectDropdownRef.current.contains(e.target)) {
      setShowProjectDropdown(false); setProjectSearch("");
    }
    if (raNoDropdownRef.current && !raNoDropdownRef.current.contains(e.target)) {
      setShowRaNoDropdown(false); setRaNoSearch("");
    }
  };
  document.addEventListener("mousedown", handler);
  return () => document.removeEventListener("mousedown", handler);
}, []);

  const renderTableBody = () => {
    if (Object.keys(nestedGroupedData).length === 0) {
      return (
        <tr>
          <td colSpan={6} className="measurement-no-data">
            <div className="measurement-no-data-content">
              <Calendar className="measurement-no-data-icon" />
              <span>No data available</span>
            </div>
          </td>
        </tr>
      );
    }

    const rows = [];
    Object.keys(nestedGroupedData).forEach(wo => {
      Object.keys(nestedGroupedData[wo]).forEach(key => {
        const item = nestedGroupedData[wo][key];
        const total = (item.markWeight * item.markQty).toFixed(3);
        rows.push(
          <tr key={key}>
            <td>{item.drawingNo}</td>
            <td>{item.markNo}</td>
            <td>{item.markWeight.toFixed(3)}</td>
            <td>{item.markQty}</td>
            <td>{total}</td>
            <td></td>
          </tr>
        );
      });
    });

    const grandTotal = Object.values(nestedGroupedData).reduce((sum, wo) => {
      return sum + Object.values(wo).reduce((s, i) => s + i.markWeight * i.markQty, 0);
    }, 0);

    if (grandTotal > 0) {
      rows.push(
        <tr key="total" style={{ background: "white", fontWeight: "bold", borderTop: "3px solid #0ea5e9" }}>
          <td colSpan={4} style={{ textAlign: "right", padding: "15px" }}>TOTAL:</td>
          <td style={{ padding: "15px", color: "#0ea5e9" }}>{grandTotal.toFixed(3)}</td>
          <td></td>
        </tr>
      );
    }

    return rows;
  };

  const PreviewModal = () => (
    <div className="measurement-preview-modal-overlay no-print">
      <div className="measurement-preview-modal-content" ref={previewRef}>
        <div className="measurement-preview-modal-header no-print">
          <h3>Painting Billing Report - Preview</h3>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              className="measurement-preview-download-btn"
              onClick={handlePrint}
              disabled={isPdfGenerating}
            >
              <Download size={14} /> {isPdfGenerating ? "Generating..." : "Download PDF"}
            </button>
            <button className="measurement-preview-close-btn" onClick={() => setShowPreview(false)}>
              ×
            </button>
          </div>
        </div>
        <div
          className="measurement-preview-content"
          dangerouslySetInnerHTML={{ __html: generateReportHTML() }}
        />
      </div>
    </div>
  );

  return (
    <>
      <div className="measurement-reports-container">
        <div className="measurement-report-detail-view">
          <div className="measurement-report-detail-header">
            <button className="measurement-back-button" onClick={onBack}>
              <ArrowLeft size={16} />
              <span>Back to Reports</span>
            </button>
            <div className="measurement-report-detail-title">
              <div className="measurement-report-icon blue">
                <RiBrushFill size={28} />
              </div>
              <h2>Painting Report</h2>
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
                    <X size={12} /> Clear
                  </button>
                )}
                {showTable && Object.keys(nestedGroupedData).length > 0 && (
                  <button className="measurement-preview-btn" onClick={handlePreview}>
                    <Eye size={12} /> Preview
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
                  {getActiveFilters().map((f, i) => (
                    <div key={i} className="measurement-filter-tag">
                      <span className="measurement-filter-label">{f.label}:</span>
                      <span className="measurement-filter-value">{f.value}</span>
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
                    <span>Loading data...</span>
                  </div>
                ) : (
                  <>
                    <div className="measurement-table-wrapper">
                      <table className="measurement-data-table">
                        <thead>
                          <tr>
                            <th>Drawing No</th>
                            <th>Mark No</th>
                            <th>Mark Wgt (MT)</th>
                            <th>Mark Qty</th>
                            <th>Total Weight (MT)</th>
                            <th>Remarks</th>
                          </tr>
                        </thead>
                        <tbody>{renderTableBody()}</tbody>
                      </table>
                    </div>

                    {Object.keys(nestedGroupedData).length > 0 && (
                      <div className="measurement-additional-section">
                        <div className="measurement-form-row">
                          <div className="measurement-input-group">
                            <label>Work Name</label>
                            <input
                              type="text"
                              placeholder="Enter work name"
                              value={nameOfWork}
                              onChange={e => setNameOfWork(e.target.value)}
                              className="measurement-text-input"
                            />
                          </div>
                          <div className="measurement-input-group">
                            <label>Date</label>
                            <input
                              type="date"
                              value={reportDate}
                              onChange={e => setReportDate(e.target.value)}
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
      </div>

      <ToastContainer position="top-right" autoClose={3000} />
      {showPreview && <PreviewModal />}
    </>
  );
};

export default ReportTemplatePainting;