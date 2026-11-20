import { useState, useEffect, useRef } from "react";
import {ChevronDown,Search,X,Calendar,Filter,ArrowLeft,Eye,Download,} from "lucide-react";
import { VscReport } from "react-icons/vsc";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import "../ReportsNewComponent/Reportemplatethree.css";
import API_NATURAL from "../config/api";
import api from "../config/apiinstance";

const API_BASE = (`${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/erection-production/report`);

const ReportTemplateErection = ({
  selectedReportId,
  onBack,
  clientName: propClientName,
  workOrder: propWorkOrder,
  department: propDepartment,
  serviceDescription: propServiceDescription,
  raNo: propRaNo,
  orderId: propOrderId,
  dataModule: propDataModule,
}) => {
  const [currentView, setCurrentView] = useState("detail");
  const [selectedReport, setSelectedReport] = useState(selectedReportId);
  const [loading, setLoading] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [isPdfGenerating, setIsPdfGenerating] = useState(false); // FIXED: Renamed & used

  // Form states
  const [selectedWorkOrder, setSelectedWorkOrder] = useState(propWorkOrder ? [propWorkOrder] : []);
  const [selectedBuilding, setSelectedBuilding] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState(propDepartment ? [propDepartment] : []);
  const [selectedServiceDesc, setSelectedServiceDesc] = useState(propServiceDescription ? [propServiceDescription] : []);
  const [selectedRANo, setSelectedRANo] = useState(propRaNo ? [propRaNo] : []);
  const [reportDate, setReportDate] = useState(new Date().toISOString().split("T")[0]);
  const [nameOfWork, setNameOfWork] = useState("");

  // Search states
  const [workOrderSearch, setWorkOrderSearch] = useState("");
  const [buildingSearch, setBuildingSearch] = useState("");
  const [departmentSearch, setDepartmentSearch] = useState("");
  const [raNoSearch, setRaNoSearch] = useState("");

  // Dropdown visibility
  const [showWorkOrderDropdown, setShowWorkOrderDropdown] = useState(false);
  const [showBuildingDropdown, setShowBuildingDropdown] = useState(false);
  const [showDepartmentDropdown, setShowDepartmentDropdown] = useState(false);
  const [showRaNoDropdown, setShowRaNoDropdown] = useState(false);

  // Refs
  const workOrderDropdownRef = useRef(null);
  const buildingDropdownRef = useRef(null);
  const departmentDropdownRef = useRef(null);
  const raNoDropdownRef = useRef(null);
  const previewRef = useRef(null); // Critical for PDF

  // Options
  const [workOrderOptions, setWorkOrderOptions] = useState([]);
  const [buildingOptions, setBuildingOptions] = useState([]);
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [raNoOptions, setRaNoOptions] = useState([]);

  // Data
  const [erectionData, setErectionData] = useState([]);
  const [nestedGroupedErectionData, setNestedGroupedErectionData] = useState({});

  const hasAutoSearched = useRef(false);

  const reportBoxes = [
    { id: "billing-erection", title: "Billing Report Erection", icon: <VscReport />, color: "red" },
  ];

  // === FETCH WORK ORDERS ===
  useEffect(() => {
    if (selectedReportId) setSelectedReport(selectedReportId);
    fetchWorkOrders();
  }, [selectedReportId]);

  // === INITIALIZE FROM PROPS + AUTO-SEARCH ===
  useEffect(() => {
    if (propWorkOrder) setSelectedWorkOrder([propWorkOrder]);
    if (propDepartment) setSelectedDepartment([propDepartment]);
    if (propServiceDescription) setSelectedServiceDesc([propServiceDescription]);
    if (propRaNo) setSelectedRANo([propRaNo]);

    if (!hasAutoSearched.current && propWorkOrder && propRaNo) {
      setShowTable(true);
      fetchErectionData();
      hasAutoSearched.current = true;
    }
  }, [propWorkOrder, propDepartment, propServiceDescription, propRaNo]);

  const fetchWorkOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get(`${API_BASE}/work-orders`);
      const data = res.data.map(wo => ({ value: wo, label: wo })).sort((a, b) => a.label.localeCompare(b.label));
      setWorkOrderOptions(data);
    } catch (err) {
      toast.error("Failed to load Work Orders");
    } finally {
      setLoading(false);
    }
  };

  // === CASCADING: BUILDINGS + AUTO-SELECT ALL ===
  useEffect(() => {
    if (selectedWorkOrder.length > 0) {
      const fetchBuildings = async () => {
        try {
          const params = new URLSearchParams();
          selectedWorkOrder.forEach(wo => params.append("workOrders", wo));
          const res = await api.get(`${API_BASE}/buildings?${params}`);
          const data = res.data.map(b => ({ value: b, label: b })).sort((a, b) => a.label.localeCompare(b.label));
          setBuildingOptions(data);
          setSelectedBuilding(data.map(d => d.value));
        } catch (err) {
          toast.error("Failed to load Buildings");
        }
      };
      fetchBuildings();
    } else {
      setBuildingOptions([]);
      setSelectedBuilding([]);
    }
  }, [selectedWorkOrder]);

  // === CASCADING: PROJECTS + AUTO-SELECT ALL ===
  useEffect(() => {
    if (selectedWorkOrder.length > 0 && selectedBuilding.length > 0) {
      const fetchProjects = async () => {
        try {
          const params = new URLSearchParams();
          selectedWorkOrder.forEach(wo => params.append("workOrders", wo));
          selectedBuilding.forEach(b => params.append("buildings", b));
          const res = await api.get(`${API_BASE}/projects?${params}`);
          const data = res.data.map(p => ({ value: p, label: p })).sort((a, b) => a.label.localeCompare(b.label));
          setDepartmentOptions(data);
          setSelectedDepartment(data.map(d => d.value));
        } catch (err) {
          toast.error("Failed to load Projects");
        }
      };
      fetchProjects();
    } else {
      setDepartmentOptions([]);
      setSelectedDepartment([]);
    }
  }, [selectedWorkOrder, selectedBuilding]);

  // === CASCADING: RA NOS ===
  useEffect(() => {
    if (selectedWorkOrder.length > 0) {
      const fetchRaNos = async () => {
        try {
          const params = new URLSearchParams();
          selectedWorkOrder.forEach(wo => params.append("workOrders", wo));
          const res = await api.get(`${API_BASE}/ra-nos?${params}`);
          const data = res.data.map(r => ({ value: r, label: r })).sort((a, b) => a.label.localeCompare(b.label));
          setRaNoOptions(data);
        } catch (err) {
          toast.error("Failed to load RA Nos");
        }
      };
      fetchRaNos();
    } else {
      setRaNoOptions([]);
    }
  }, [selectedWorkOrder]);

  // === FETCH REPORT DATA ===
  const fetchErectionData = async () => {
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
        const wo = item.workOrder;
        const key = `${item.drawingNo}_${item.markNo}`;
        if (!grouped[wo]) grouped[wo] = {};
        if (!grouped[wo][key]) {
          grouped[wo][key] = {
            drawingNo: item.drawingNo,
            markNo: item.markNo,
            markWgt: parseFloat(item.markWeight || 0),
            markQty: parseFloat(item.markQty || 0),
            data: []
          };
        }
        grouped[wo][key].data.push(item);
      });

      setNestedGroupedErectionData(grouped);
      setErectionData(rawData);

      const totalRecords = rawData.length;
      const totalGroups = Object.values(grouped).reduce((sum, wo) => sum + Object.keys(wo).length, 0);
      toast.success(`Loaded ${totalRecords} records (${totalGroups} unique Drawing-Mark)`);
    } catch (err) {
      console.error("Fetch error:", err);
      toast.error("Failed to load report data");
    } finally {
      setTableLoading(false);
    }
  };

  const handleShowTable = () => {
    fetchErectionData();
    setShowTable(true);
  };

  const handleClearSearch = () => {
    setShowTable(false);
    setSelectedWorkOrder([]);
    setSelectedBuilding([]);
    setSelectedDepartment([]);
    setSelectedRANo([]);
    setErectionData([]);
    setNestedGroupedErectionData({});
    setWorkOrderSearch("");
    setBuildingSearch("");
    setDepartmentSearch("");
    setRaNoSearch("");
    hasAutoSearched.current = false;
  };

  const canShowSearchButton = () => selectedWorkOrder.length > 0 && selectedRANo.length > 0;

  const getActiveFilters = () => {
    const filters = [];
    if (propClientName) filters.push({ label: "Client Name", value: propClientName });
    if (selectedWorkOrder.length > 0) filters.push({ label: "Work Order", value: selectedWorkOrder.join(", ") });
    if (selectedBuilding.length > 0) filters.push({ label: "Building", value: selectedBuilding.join(", ") });
    if (selectedDepartment.length > 0) filters.push({ label: "Project", value: selectedDepartment.join(", ") });
    if (selectedServiceDesc.length > 0) filters.push({ label: "Service Description", value: selectedServiceDesc.join(", ") });
    if (selectedRANo.length > 0) filters.push({ label: "RA No", value: selectedRANo.join(", ") });
    return filters;
  };

  const handlePreview = () => {
    setShowPreview(true);
  };

  // === FIXED: PRINT → GENERATE & DOWNLOAD PDF (A4, UP TO SIGNATURE) ===
  const handlePrint = async () => {
    if (!previewRef.current) return;

    setIsPdfGenerating(true);
    toast.info("Generating PDF...");

    try {
      const content = previewRef.current.querySelector(".print-content");
      if (!content) throw new Error("Print content not found");

      const canvas = await html2canvas(content, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
        width: content.scrollWidth,
        height: content.scrollHeight,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight() - 20;
      const imgWidth = pdfWidth - 20;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 10;

      pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 10, position + 10, imgWidth, imgHeight);
        heightLeft -= pdfHeight;
      }

      const fileName = `Billing-Report-Erection-${reportDate}-${selectedWorkOrder.join("-")}.pdf`;
      pdf.save(fileName);
      toast.success("PDF downloaded successfully!");
    } catch (err) {
      console.error("PDF Generation Error:", err);
      toast.error("Failed to generate PDF");
    } finally {
      setIsPdfGenerating(false);
    }
  };

  // === GENERATE HTML FOR PREVIEW & PDF ===
  const generateReportHTML = () => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Billing Report Erection</title>
  <style>
    @page { size: A4; margin: 15mm; }
    body { font-family: 'Arial', sans-serif; margin: 0; padding: 0; background: white; color: #000; font-size: 11.5px; line-height: 1.5; }
    .print-content { padding: 10mm; width: 100%; box-sizing: border-box; }
    .report-header { text-align: center; margin-bottom: 16px; border-bottom: 3px solid #0ea5e9; padding-bottom: 10px; }
    .report-title { font-size: 22px; font-weight: 800; color: #1f2937; margin: 0 0 4px 0; text-transform: uppercase; letter-spacing: 1.2px; }
    .report-subtitle { font-size: 15px; color: #6b7280; margin: 0; font-weight: 600; }
    .project-info { margin: 14px 0; background: #f9fafb; padding: 10px; border-radius: 6px; border: 1.5px solid #e5e7eb; font-size: 11px; }
    .info-row { display: flex; margin-bottom: 5px; align-items: center; }
    .info-label { font-weight: 700; color: #1f2937; min-width: 135px; text-transform: uppercase; letter-spacing: 0.4px; font-size: 10.5px; }
    .info-value { color: #374151; font-weight: 600; flex: 1; font-size: 11px; }
    .table-container { margin: 16px 0; border-radius: 6px; border: 1.5px solid #e5e7eb; overflow: hidden; }
    table { width: 100%; border-collapse: collapse; font-size: 10.5px; }
    th { background: linear-gradient(135deg, #1f2937, #111827); color: white; padding: 7px 5px; text-align: center; font-weight: 600; font-size: 9.5px; text-transform: uppercase; letter-spacing: 0.4px; }
    td { padding: 5px 4px; border: 1px solid #e5e7eb; text-align: center; white-space: nowrap; font-weight: 500; }
    tbody tr:nth-child(even) { background: #f9fafb; }
    .total-row { background: white !important; font-weight: bold; border-top: 3px solid #0ea5e9 !important; }
    .total-row td { padding: 9px 5px !important; font-size: 11.5px !important; }
    .signature-section { margin-top: 35px; text-align: center; border-top: 3px solid #0ea5e9; padding-top: 18px; page-break-inside: avoid; }
    .company-name { font-size: 15px; font-weight: 700; color: #1f2937; margin-bottom: 28px; text-transform: uppercase; letter-spacing: 0.8px; }
    .signature-line { margin: 28px auto 6px auto; border-bottom: 2px solid #1f2937; width: 170px; }
    .signature-text { font-size: 11.5px; color: #6b7280; font-style: italic; font-weight: 500; }
    @media print { body, .print-content { margin: 0; padding: 10mm; } .no-print { display: none !important; } }
  </style>
</head>
<body>
  <div class="print-content">
    <div class="report-header">
      <h1 class="report-title">BILLING REPORT ERECTION</h1>
      <p class="report-subtitle">Bellary Infrastructure Pvt Ltd</p>
    </div>
    <div class="project-info">
      <div class="info-row"><span class="info-label">Client Name:</span><span class="info-value">${propClientName || "Not Selected"}</span></div>
      <div class="info-row"><span class="info-label">Service Description:</span><span class="info-value">${selectedServiceDesc.join(", ") || "Not Selected"}</span></div>
      <div class="info-row"><span class="info-label">Name of Work:</span><span class="info-value">${nameOfWork || "Fabrication and Erection of Steel Structures"}</span></div>
      <div class="info-row"><span class="info-label">Building:</span><span class="info-value">${selectedBuilding.join(", ") || "Not Selected"}</span></div>
      <div class="info-row"><span class="info-label">Project:</span><span class="info-value">${selectedDepartment.join(", ") || "Not Selected"}</span></div>
      <div class="info-row"><span class="info-label">RA NO:</span><span class="info-value">${selectedRANo.join(", ") || "Not Selected"}</span></div>
      <div class="info-row"><span class="info-label">Work Order & Date:</span><span class="info-value">${selectedWorkOrder.join(", ")} Dt. ${reportDate}</span></div>
    </div>
    <div class="table-container">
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
          ${generateTableBodyHTML()}
        </tbody>
      </table>
    </div>
    <div class="signature-section">
      <div class="company-name">For Bellary Infrastructure Pvt Ltd</div>
      <div class="signature-line"></div>
      <div class="signature-text">Authorized Signature</div>
    </div>
  </div>
</body>
</html>
    `;
  };

  const generateTableBodyHTML = () => {
    if (Object.keys(nestedGroupedErectionData).length === 0) {
      return `<tr><td colspan="6" style="text-align: center; padding: 28px; color: #6b7280; font-size: 12px;">No data available</td></tr>`;
    }

    let html = "";
    Object.keys(nestedGroupedErectionData).forEach(workOrder => {
      Object.keys(nestedGroupedErectionData[workOrder]).forEach(key => {
        const group = nestedGroupedErectionData[workOrder][key];
        const total = (group.markWgt * group.markQty).toFixed(3);
        html += `
          <tr>
            <td>${group.drawingNo}</td>
            <td>${group.markNo}</td>
            <td>${group.markWgt.toFixed(3)}</td>
            <td>${group.markQty}</td>
            <td>${total}</td>
            <td></td>
          </tr>
        `;
      });
    });

    const grandTotal = calculateGrandTotal();
    if (grandTotal > 0) {
      html += `
        <tr class="total-row">
          <td colspan="4" style="text-align: right; font-weight: bold; color: #1f2937;">TOTAL:</td>
          <td style="font-weight: bold; color: #0ea5e9;">${grandTotal.toFixed(3)}</td>
          <td></td>
        </tr>
      `;
    }

    return html;
  };

  const calculateGrandTotal = () => {
    let total = 0;
    Object.keys(nestedGroupedErectionData).forEach(wo => {
      Object.keys(nestedGroupedErectionData[wo]).forEach(key => {
        const g = nestedGroupedErectionData[wo][key];
        total += g.markWgt * g.markQty;
      });
    });
    return total;
  };

  const MultiSelectDropdown = ({
  label, selectedValues, options, onSelectionChange,
  searchTerm, onSearchChange, type, showDropdown, setShowDropdown, dropdownRef, disabled = false,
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
          tabIndex={disabled ? -1 : 0}
        >
          {selectedValues.length === 0 ? "Select..." : `${selectedValues.length} selected`}
          <ChevronDown className="measurement-select-icon" />
        </div>
        {showDropdown && !disabled && (
          <div className="measurement-multi-select-dropdown" style={{ display: "block" }}>
            <div className="measurement-dropdown-search">
              <input
                type="text"
                placeholder={`Search ${label.toLowerCase()}...`}
                value={searchTerm}
                onChange={e => { e.stopPropagation(); onSearchChange(e.target.value); }}
                className="measurement-search-input"
                onClick={e => e.stopPropagation()}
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
            {filtered.map(option => (
              <label key={option.value} className="measurement-multi-select-option">
                <input
                  type="checkbox"
                  checked={selectedValues.includes(option.value)}
                  onChange={() => handleOptionChange(option.value)}
                />
                <span>{option.label}</span>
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
  const handleClickOutside = (event) => {
    if (workOrderDropdownRef.current && !workOrderDropdownRef.current.contains(event.target)) {
      setShowWorkOrderDropdown(false); setWorkOrderSearch("");
    }
    if (buildingDropdownRef.current && !buildingDropdownRef.current.contains(event.target)) {
      setShowBuildingDropdown(false); setBuildingSearch("");
    }
    if (departmentDropdownRef.current && !departmentDropdownRef.current.contains(event.target)) {
      setShowDepartmentDropdown(false); setDepartmentSearch("");
    }
    if (raNoDropdownRef.current && !raNoDropdownRef.current.contains(event.target)) {
      setShowRaNoDropdown(false); setRaNoSearch("");
    }
  };
  document.addEventListener("mousedown", handleClickOutside);
  return () => document.removeEventListener("mousedown", handleClickOutside);
}, []);

  
  const renderGroupedTableBody = () => {
    if (Object.keys(nestedGroupedErectionData).length === 0) {
      return (
        <tr>
          <td colSpan="6" className="measurement-no-data">
            <div className="measurement-no-data-content">
              <Calendar className="measurement-no-data-icon" />
              <span>No data available</span>
            </div>
          </td>
        </tr>
      );
    }

    const rows = [];
    Object.keys(nestedGroupedErectionData).forEach(wo => {
      Object.keys(nestedGroupedErectionData[wo]).forEach(key => {
        const g = nestedGroupedErectionData[wo][key];
        const total = (g.markWgt * g.markQty).toFixed(3);
        rows.push(
          <tr key={`${wo}-${key}`}>
            <td>{g.drawingNo}</td>
            <td>{g.markNo}</td>
            <td>{g.markWgt.toFixed(3)}</td>
            <td>{g.markQty}</td>
            <td>{total}</td>
            <td></td>
          </tr>
        );
      });
    });

    const grandTotal = calculateGrandTotal();
    if (grandTotal > 0) {
      rows.push(
        <tr key="grand-total" style={{ backgroundColor: "white", fontWeight: "bold", borderTop: "3px solid #0ea5e9" }}>
          <td colSpan="4" style={{ textAlign: "right", padding: "15px", fontSize: "14px", fontWeight: "bold" }}>TOTAL:</td>
          <td style={{ padding: "15px", fontSize: "14px", fontWeight: "bold", color: "#0ea5e9" }}>{grandTotal.toFixed(3)}</td>
          <td></td>
        </tr>
      );
    }

    return rows;
  };

  // === PREVIEW MODAL ===
  const PreviewModal = () => (
    <div className="measurement-preview-modal-overlay no-print">
      <div className="measurement-preview-modal-content" ref={previewRef}>
        <div className="measurement-preview-modal-header no-print">
          <h3 className="measurement-preview-modal-title">Billing Report Erection - Preview</h3>
          <div style={{ display: "flex", gap: "8px" }}>
            <button 
              className="measurement-preview-download-btn" 
              onClick={handlePrint}
              disabled={isPdfGenerating}
            >
              <Download size={14} /> {isPdfGenerating ? "Generating..." : "Print"}
            </button>
            <button className="measurement-preview-close-btn" onClick={() => setShowPreview(false)}>×</button>
          </div>
        </div>
        <div className="measurement-preview-content" dangerouslySetInnerHTML={{ __html: generateReportHTML() }} />
      </div>
    </div>
  );

  const currentReport = reportBoxes.find(box => box.id === selectedReport) || {};

  return (
    <div className="measurement-reports-container">
      <div className="measurement-report-detail-view">
        <div className="measurement-report-detail-header">
          <button className="measurement-back-button" onClick={onBack}>
            <ArrowLeft size={16} />
            <span>Back to Reports</span>
          </button>
          <div className="measurement-report-detail-title">
            <div className={`measurement-report-icon ${currentReport.color}`}>{currentReport.icon}</div>
            <h2>Erection Report</h2>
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
              type="workOrder"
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
              type="building"
              showDropdown={showBuildingDropdown}
              setShowDropdown={setShowBuildingDropdown}
              dropdownRef={buildingDropdownRef}
            />
            <MultiSelectDropdown
              label="Department (Project)"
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
                  <X size={12} /> Clear
                </button>
              )}
              {showTable && Object.keys(nestedGroupedErectionData).length > 0 && (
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
                {getActiveFilters().map((filter, i) => (
                  <div key={i} className="measurement-filter-tag">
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
                          <th>Mark Wgt</th>
                          <th>Mark Qty</th>
                          <th>Total Mark Wgt</th>
                          <th>Remarks</th>
                        </tr>
                      </thead>
                      <tbody>{renderGroupedTableBody()}</tbody>
                    </table>
                  </div>

                  {Object.keys(nestedGroupedErectionData).length > 0 && (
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

      <ToastContainer />
      {showPreview && <PreviewModal />}
    </div>
  );
};

export default ReportTemplateErection;