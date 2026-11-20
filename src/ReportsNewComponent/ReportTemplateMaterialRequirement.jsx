import { useState, useEffect, useRef } from "react";
import { Package2, ChevronDown, Search, X, Filter, ArrowLeft, Eye, Download } from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import "../ReportsNewComponent/reportdesignorder.css";
import api from "../config/apiinstance";
import API_NATURAL from "../config/api";

const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`;

const ReportTemplateMaterialRequirementReport = ({ onBack }) => {
  const [loading, setLoading] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [reportDate, setReportDate] = useState(new Date().toISOString().split("T")[0]);
  const [nameOfWork, setNameOfWork] = useState("");
  const [workOrderSearchInput, setWorkOrderSearchInput] = useState("");
  const [openDropdown, setOpenDropdown] = useState(null);
  const dropdownRef = useRef(null);
  const printRef = useRef(null);

  const [clientNameOptions, setClientNameOptions] = useState([]);
  const [selectedClientName, setSelectedClientName] = useState([]);

  const [selectedWorkOrder, setSelectedWorkOrder] = useState([]);
  const [selectedBuildingName, setSelectedBuildingName] = useState([]);
  const [selectedProjectName, setSelectedProjectName] = useState([]);
  const [workOrderOptions, setWorkOrderOptions] = useState([]);
  const [buildingNameOptions, setBuildingNameOptions] = useState([]);
  const [projectNameOptions, setProjectNameOptions] = useState([]);

  const [materialRequirementData, setMaterialRequirementData] = useState([]);
  const [materialRequirementTotals, setMaterialRequirementTotals] = useState({
    totalDrawingWeight: 0,
    totalScrapVisible: 0,
    totalScrapInvisible: 0,
    grandTotal: 0,
    totalNetReceived: 0,
    totalBalance: 0,
  });

  useEffect(() => {
    fetchClientNames();
  }, []);

  useEffect(() => {
    if (selectedClientName.length > 0) {
      fetchWorkOrdersByClient();
    } else {
      setWorkOrderOptions([]);
      setSelectedWorkOrder([]);
    }
  }, [selectedClientName]);

  useEffect(() => {
    if (selectedWorkOrder.length > 0) {
      autoPopulateFields();
    } else {
      setBuildingNameOptions([]);
      setProjectNameOptions([]);
      setSelectedBuildingName([]);
      setSelectedProjectName([]);
    }
  }, [selectedWorkOrder]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchClientNames = async () => {
    try {
      const response = await api.get(`${API_BASE_URL}/drawingstatus/plantLocations`);
      const data = response.data;
      const formatted = data.map((loc) => ({
        value: loc,
        label: loc || "Unknown",
      }));
      setClientNameOptions(formatted);
    } catch (e) {
      console.error("Failed to search client names", e);
    }
  };

  const fetchWorkOrdersByClient = async () => {
    if (selectedClientName.length === 0) return;
    try {
      const promises = selectedClientName.map((client) =>
        api.get(`${API_BASE_URL}/drawingstatus/workOrders?plantLocation=${encodeURIComponent(client)}`)
          .then((res) => (res ? res.data : []))
          .catch(() => [])
      );
      const results = await Promise.all(promises);
      const allWOs = results.flat();
      const uniqueWOs = [...new Set(allWOs)];
      const formatted = uniqueWOs.map((wo) => ({ value: wo, label: wo }));
      setWorkOrderOptions(formatted);
    } catch (e) {
      console.error("Failed to search work orders by client", e);
      setWorkOrderOptions([]);
    }
  };

  const autoPopulateFields = async () => {
    const buildingSet = new Set();
    const projectSet = new Set();

    for (const wo of selectedWorkOrder) {
      try {
        const buildingRes = await api.get(`${API_BASE_URL}/drawingstatus/buildingNames?workOrder=${encodeURIComponent(wo)}`);
        const buildings = buildingRes.data || [];
        buildings.forEach((n) => n && buildingSet.add(n));
      } catch {}

      try {
        const deptRes = await api.get(`${API_BASE_URL}/drawingstatus/departments?workOrder=${encodeURIComponent(wo)}`);
        const depts = deptRes.data || [];
        depts.forEach((d) => d && projectSet.add(d));
      } catch {}
    }

    const bOpts = Array.from(buildingSet).map((v) => ({ value: v, label: v }));
    const pOpts = Array.from(projectSet).map((v) => ({ value: v, label: v }));

    setBuildingNameOptions(bOpts);
    setSelectedBuildingName(bOpts.map((o) => o.value));
    setProjectNameOptions(pOpts);
    setSelectedProjectName(pOpts.map((o) => o.value));
  };

  const fetchWorkOrderDetails = async (workOrder) => {
    const strategies = [
      `${API_BASE_URL}/getworkorder/base64/${btoa(workOrder)}`,
      `${API_BASE_URL}/getworkorder/number/${encodeURIComponent(workOrder)}`,
      `${API_BASE_URL}/getworkorder/search/${workOrder.replace(/\//g, "_SLASH_").replace(/\\/g, "_BACKSLASH_")}`,
    ];
    for (const url of strategies) {
      try {
        const r = await api.get(url);
        if (r) return r.data;
      } catch {}
    }
    return null;
  };

  const processMaterialRequirementData = async (workOrders) => {
    setTableLoading(true);
    const sectionMap = new Map();
    let totals = {
      totalDrawingWeight: 0,
      totalScrapVisible: 0,
      totalScrapInvisible: 0,
      grandTotal: 0,
      totalNetReceived: 0,
      totalBalance: 0,
    };

    for (const wo of workOrders) {
      const details = await fetchWorkOrderDetails(wo);
      const orderId = details?.orderId;
      if (!orderId) continue;

      try {
        const res = await api.get(`${API_BASE_URL}/materialrequirementapi?orderId=${orderId}`);
        const dtos = res.data || [];
        dtos.forEach((dto) => {
          if (dto.sectionName === "GRAND TOTAL") return;
          const sec = dto.sectionName;
          if (!sectionMap.has(sec)) {
            sectionMap.set(sec, {
              sectionName: sec,
              totalDrawingWeightMt: 0,
              scrapAllowanceVisibleMt: 0,
              scrapAllowanceInvisibleMt: 0,
              totalRequirementMt: 0,
              netReceivedQtyMt: 0,
              balanceQtyMt: 0,
            });
          }
          const cur = sectionMap.get(sec);
          cur.totalDrawingWeightMt += dto.totalDrawingWeightMt || 0;
          cur.scrapAllowanceVisibleMt += dto.scrapAllowanceVisibleMt || 0;
          cur.scrapAllowanceInvisibleMt += dto.scrapAllowanceInvisibleMt || 0;
          cur.totalRequirementMt += dto.totalRequirementMt || 0;
          cur.netReceivedQtyMt += dto.netReceivedQtyMt || 0;
          cur.balanceQtyMt += dto.balanceQtyMt || 0;
        });
      } catch (error) {
        console.error("Error fetching material requirement:", error);
      }
    }

    const rows = Array.from(sectionMap.values()).sort((a, b) => a.sectionName.localeCompare(b.sectionName));

    rows.forEach((r) => {
      totals.totalDrawingWeight += r.totalDrawingWeightMt;
      totals.totalScrapVisible += r.scrapAllowanceVisibleMt;
      totals.totalScrapInvisible += r.scrapAllowanceInvisibleMt;
      totals.grandTotal += r.totalRequirementMt;
      totals.totalNetReceived += r.netReceivedQtyMt;
      totals.totalBalance += r.balanceQtyMt;
    });

    setMaterialRequirementData(rows);
    setMaterialRequirementTotals(totals);
    setTableLoading(false);
  };

  const resetAllStates = () => {
    setSelectedClientName([]);
    setSelectedWorkOrder([]);
    setSelectedBuildingName([]);
    setSelectedProjectName([]);
    setWorkOrderOptions([]);
    setBuildingNameOptions([]);
    setProjectNameOptions([]);
    setMaterialRequirementData([]);
    setMaterialRequirementTotals({
      totalDrawingWeight: 0,
      totalScrapVisible: 0,
      totalScrapInvisible: 0,
      grandTotal: 0,
      totalNetReceived: 0,
      totalBalance: 0,
    });
    setShowPreview(false);
    setNameOfWork("");
    setReportDate(new Date().toISOString().split("T")[0]);
    setWorkOrderSearchInput("");
    setOpenDropdown(null);
  };

  const handleMultiSelectChange = (value, current, setter, type) => {
    const opts =
      type === "client"
        ? clientNameOptions
        : type === "workOrder"
        ? filteredWorkOrders
        : type === "building"
        ? buildingNameOptions
        : projectNameOptions;

    if (value === "select-all") {
      setter(current.length === opts.length ? [] : opts.map((o) => o.value));
    } else {
      setter(current.includes(value) ? current.filter((v) => v !== value) : [...current, value]);
    }
  };

  const handleShowTable = () => {
    if (!selectedClientName.length || !selectedWorkOrder.length || !selectedProjectName.length || !selectedBuildingName.length) return;
    setShowTable(true);
    processMaterialRequirementData(selectedWorkOrder);
  };

  const handleClearSearch = () => {
    setShowTable(false);
    resetAllStates();
    setTableLoading(false);
  };

  const getActiveFilters = () => {
    const f = [];
    if (selectedClientName.length)
      f.push({ label: "Client Name", value: selectedClientName.join(", ") });
    if (selectedWorkOrder.length)
      f.push({ label: "Work Order", value: selectedWorkOrder.join(", ") });
    if (selectedBuildingName.length)
      f.push({ label: "Building Name", value: selectedBuildingName.join(", ") });
    if (selectedProjectName.length)
      f.push({ label: "Project Name", value: selectedProjectName.join(", ") });
    return f;
  };

  const handleDownloadPDF = async () => {
    const element = printRef.current;
    const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: "#ffffff" });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const imgWidth = 190;
    const pageHeight = 277;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 10;

    pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(`Material-Requirement-Report-${reportDate}.pdf`);
  };

  const handleDownload = () => {
    const htmlContent = generateReportHTML();
    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Material-Requirement-Report-${reportDate}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const generateReportHTML = () => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Material Requirement Report</title>
  <style>
    body{font-family:Arial,sans-serif;margin:20px;background:#fff;color:#000}
    .report-header{text-align:center;margin-bottom:30px;border-bottom:3px solid #0ea5e9;padding-bottom:20px}
    .report-title{font-size:28px;font-weight:800;color:#1f2937;margin:0 0 10px;text-transform:uppercase;letter-spacing:2px}
    .report-subtitle{font-size:18px;color:#6b7280;margin:0;font-weight:600}
    .project-info{margin-bottom:30px;background:#f9fafb;padding:20px;border-radius:8px;border:2px solid #e5e7eb}
    .info-row{display:flex;margin-bottom:12px;align-items:center;font-size:14px}
    .info-label{font-weight:700;color:#1f2937;min-width:180px;text-transform:uppercase;letter-spacing:.5px;font-size:13px}
    .info-value{color:#374151;font-weight:600;flex:1}
    .table-container{overflow-x:auto;margin-bottom:30px;border-radius:8px;border:2px solid #e5e7eb;box-shadow:0 4px 6px rgba(0,0,0,.1)}
    table{width:100%;border-collapse:collapse;min-width:1000px;background:#fff;font-size:12px}
    th{background:linear-gradient(135deg,#1f2937,#111827);color:#fff;padding:12px 8px;text-align:center;border:1px solid #374151;font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:.5px}
    td{padding:10px 8px;border:1px solid #e5e7eb;font-size:11px;text-align:center;white-space:nowrap;font-weight:500}
    tbody tr:nth-child(even){background:#f9fafb}
    tbody tr:hover{background:#f3f4f6}
    .signature-section{text-align:center;margin-top:50px;border-top:3px solid #0ea5e9;padding-top:30px}
    .company-name{font-size:18px;font-weight:700;color:#1f2937;margin-bottom:40px;text-transform:uppercase;letter-spacing:1px}
    .signature-line{margin:40px auto 10px;width:200px;border-bottom:2px solid #1f2937}
    .signature-text{font-size:14px;color:#6b7280;font-style:italic;font-weight:500}
    @media print{body{margin:0}.table-container{box-shadow:none}}
  </style>
</head>
<body>
  <div class="report-header">
    <h1 class="report-title">MATERIAL REQUIREMENT REPORT</h1>
    <p class="report-subtitle">Bellary Infrastructure Pvt Ltd</p>
  </div>
  <div class="project-info">
    ${getActiveFilters().map(f => `
      <div class="info-row">
        <span class="info-label">${f.label}:</span>
        <span class="info-value">${f.value}</span>
      </div>`).join("")}
    <div class="info-row">
      <span class="info-label">Name of Work:</span>
      <span class="info-value">${nameOfWork || "Material Requirement for Steel Structures"}</span>
    </div>
    <div class="info-row">
      <span class="info-label">Date:</span>
      <span class="info-value">${reportDate}</span>
    </div>
  </div>
  <div class="table-container">
    <table>
      <thead>
        <tr>
          <th>Section Name</th>
          <th>Total Drawing Weight</th>
          <th>Scrap Visible</th>
          <th>Scrap Invisible</th>
          <th>Total Requirement</th>
          <th>Total Net Received</th>
          <th>Balance Requirement</th>
        </tr>
      </thead>
      <tbody>
        ${materialRequirementData.map(r => `
          <tr>
            <td>${r.sectionName || "-"}</td>
            <td>${r.totalDrawingWeightMt.toFixed(3)}</td>
            <td>${r.scrapAllowanceVisibleMt.toFixed(3)}</td>
            <td>${r.scrapAllowanceInvisibleMt.toFixed(3)}</td>
            <td>${r.totalRequirementMt.toFixed(3)}</td>
            <td>${r.netReceivedQtyMt.toFixed(3)}</td>
            <td>${r.balanceQtyMt.toFixed(3)}</td>
          </tr>`).join("")}
        <tr style="background:#fff;font-weight:bold;border-top:3px solid #0ea5e9;">
          <td style="text-align:right;padding:15px;font-size:14px;">TOTAL:</td>
          <td style="padding:15px;font-size:14px;color:#0ea5e9;">${materialRequirementTotals.totalDrawingWeight.toFixed(3)}</td>
          <td style="padding:15px;font-size:14px;color:#0ea5e9;">${materialRequirementTotals.totalScrapVisible.toFixed(3)}</td>
          <td style="padding:15px;font-size:14px;color:#0ea5e9;">${materialRequirementTotals.totalScrapInvisible.toFixed(3)}</td>
          <td style="padding:15px;font-size:14px;color:#0ea5e9;">${materialRequirementTotals.grandTotal.toFixed(3)}</td>
          <td style="padding:15px;font-size:14px;color:#0ea5e9;">${materialRequirementTotals.totalNetReceived.toFixed(3)}</td>
          <td style="padding:15px;font-size:14px;color:#0ea5e9;">${materialRequirementTotals.totalBalance.toFixed(3)}</td>
        </tr>
      </tbody>
    </table>
  </div>
  <div class="signature-section">
    <div class="company-name">For Bellary Infrastructure Pvt Ltd</div>
    <div class="signature-line"></div>
    <div class="signature-text">Authorized Signature</div>
  </div>
</body>
</html>`;
  };

  const PreviewModal = () => (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 99999 }}>
      <div style={{ background: "white", width: "95%", maxWidth: "1200px", maxHeight: "90vh", overflow: "auto", borderRadius: "12px", boxShadow: "0 20px 50px rgba(0,0,0,0.3)" }}>
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #eee", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "600" }}>Material Requirement Report - Preview</h3>
          <div style={{ display: "flex", gap: "8px" }}>
            <button onClick={handleDownloadPDF} style={{ padding: "8px 14px", background: "#0ea5e9", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}>
              <Download size={14} /> Download PDF
            </button>
            {/* <button onClick={handleDownload} style={{ padding: "8px 14px", background: "#6b7280", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}>HTML</button> */}
            <button onClick={() => setShowPreview(false)} style={{ padding: "8px 12px", background: "#e5e7eb", color: "#374151", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "18px" }}>×</button>
          </div>
        </div>
        <div ref={printRef} style={{ padding: "30px", background: "white" }}>
          <div style={{ textAlign: "center", marginBottom: "20px" }}>
            <h1 style={{ fontSize: "28px", fontWeight: "800", color: "#1f2937", margin: "0 0 8px", textTransform: "uppercase" }}>MATERIAL REQUIREMENT REPORT</h1>
            <p style={{ fontSize: "16px", color: "#6b7280", margin: 0 }}>Bellary Infrastructure Pvt Ltd</p>
          </div>
          <div style={{ background: "#f9fafb", padding: "16px", borderRadius: "8px", marginBottom: "20px", border: "1px solid #e5e7eb" }}>
            {getActiveFilters().map((f, i) => (
              <div key={i} style={{ display: "flex", marginBottom: "8px", fontSize: "14px" }}>
                <span style={{ fontWeight: "700", minWidth: "140px", textTransform: "uppercase", fontSize: "12px" }}>{f.label}:</span>
                <span style={{ fontWeight: "600" }}>{f.value}</span>
              </div>
            ))}
            <div style={{ display: "flex", marginBottom: "8px", fontSize: "14px" }}>
              <span style={{ fontWeight: "700", minWidth: "140px", textTransform: "uppercase", fontSize: "12px" }}>Name of Work:</span>
              <span style={{ fontWeight: "600" }}>{nameOfWork || "Material Requirement for Steel Structures"}</span>
            </div>
            <div style={{ display: "flex", fontSize: "14px" }}>
              <span style={{ fontWeight: "700", minWidth: "140px", textTransform: "uppercase", fontSize: "12px" }}>Date:</span>
              <span style={{ fontWeight: "600" }}>{reportDate}</span>
            </div>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "900px", fontSize: "12px" }}>
              <thead>
                <tr>
                  <th style={{ background: "linear-gradient(135deg,#1f2937,#111827)", color: "white", padding: "10px 8px", border: "1px solid #374151", fontWeight: "600", fontSize: "11px", textTransform: "uppercase" }}>Section Name</th>
                  <th style={{ background: "linear-gradient(135deg,#1f2937,#111827)", color: "white", padding: "10px 8px", border: "1px solid #374151", fontWeight: "600", fontSize: "11px", textTransform: "uppercase" }}>Total Drawing Weight</th>
                  <th style={{ background: "linear-gradient(135deg,#1f2937,#111827)", color: "white", padding: "10px 8px", border: "1px solid #374151", fontWeight: "600", fontSize: "11px", textTransform: "uppercase" }}>Scrap Visible</th>
                  <th style={{ background: "linear-gradient(135deg,#1f2937,#111827)", color: "white", padding: "10px 8px", border: "1px solid #374151", fontWeight: "600", fontSize: "11px", textTransform: "uppercase" }}>Scrap Invisible</th>
                  <th style={{ background: "linear-gradient(135deg,#1f2937,#111827)", color: "white", padding: "10px 8px", border: "1px solid #374151", fontWeight: "600", fontSize: "11px", textTransform: "uppercase" }}>Total Requirement</th>
                  <th style={{ background: "linear-gradient(135deg,#1f2937,#111827)", color: "white", padding: "10px 8px", border: "1px solid #374151", fontWeight: "600", fontSize: "11px", textTransform: "uppercase" }}>Total Net Received</th>
                  <th style={{ background: "linear-gradient(135deg,#1f2937,#111827)", color: "white", padding: "10px 8px", border: "1px solid #374151", fontWeight: "600", fontSize: "11px", textTransform: "uppercase" }}>Balance Requirement</th>
                </tr>
              </thead>
              <tbody>
                {materialRequirementData.map((r, i) => (
                  <tr key={i} style={{ background: i % 2 === 0 ? "#f9fafb" : "white" }}>
                    <td style={{ padding: "8px", border: "1px solid #e5e7eb", textAlign: "center" }}>{r.sectionName || "-"}</td>
                    <td style={{ padding: "8px", border: "1px solid #e5e7eb", textAlign: "center" }}>{r.totalDrawingWeightMt.toFixed(3)}</td>
                    <td style={{ padding: "8px", border: "1px solid #e5e7eb", textAlign: "center" }}>{r.scrapAllowanceVisibleMt.toFixed(3)}</td>
                    <td style={{ padding: "8px", border: "1px solid #e5e7eb", textAlign: "center" }}>{r.scrapAllowanceInvisibleMt.toFixed(3)}</td>
                    <td style={{ padding: "8px", border: "1px solid #e5e7eb", textAlign: "center" }}>{r.totalRequirementMt.toFixed(3)}</td>
                    <td style={{ padding: "8px", border: "1px solid #e5e7eb", textAlign: "center" }}>{r.netReceivedQtyMt.toFixed(3)}</td>
                    <td style={{ padding: "8px", border: "1px solid #e5e7eb", textAlign: "center" }}>{r.balanceQtyMt.toFixed(3)}</td>
                  </tr>
                ))}
                <tr style={{ background: "white", fontWeight: "bold", borderTop: "3px solid #0ea5e9" }}>
                  <td style={{ textAlign: "right", padding: "12px", fontSize: "14px" }}>TOTAL:</td>
                  <td style={{ padding: "12px", fontSize: "14px", color: "#0ea5e9" }}>{materialRequirementTotals.totalDrawingWeight.toFixed(3)}</td>
                  <td style={{ padding: "12px", fontSize: "14px", color: "#0ea5e9" }}>{materialRequirementTotals.totalScrapVisible.toFixed(3)}</td>
                  <td style={{ padding: "12px", fontSize: "14px", color: "#0ea5e9" }}>{materialRequirementTotals.totalScrapInvisible.toFixed(3)}</td>
                  <td style={{ padding: "12px", fontSize: "14px", color: "#0ea5e9" }}>{materialRequirementTotals.grandTotal.toFixed(3)}</td>
                  <td style={{ padding: "12px", fontSize: "14px", color: "#0ea5e9" }}>{materialRequirementTotals.totalNetReceived.toFixed(3)}</td>
                  <td style={{ padding: "12px", fontSize: "14px", color: "#0ea5e9" }}>{materialRequirementTotals.totalBalance.toFixed(3)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div style={{ textAlign: "center", marginTop: "40px", borderTop: "3px solid #0ea5e9", paddingTop: "20px" }}>
            <div style={{ fontSize: "18px", fontWeight: "700", color: "#1f2937", marginBottom: "30px", textTransform: "uppercase" }}>For Bellary Infrastructure Pvt Ltd</div>
            <div style={{ width: "200px", margin: "0 auto 8px", borderBottom: "2px solid #1f2937" }}></div>
            <div style={{ fontSize: "14px", color: "#6b7280", fontStyle: "italic" }}>Authorized Signature</div>
          </div>
        </div>
      </div>
    </div>
  );

  const filteredWorkOrders = workOrderOptions.filter((o) =>
    o.label.toLowerCase().includes(workOrderSearchInput.toLowerCase())
  );

  return (
    <div className="material_rose_tiger_lition">
      <div className="material_rose_deer_lition">
        <div className="material_rose_panther_lition">
          <button className="material_rose_fox_lition" onClick={onBack}>
            <ArrowLeft size={20} style={{ color: "#333" }} />
            <span style={{ color: "#333" }}>Back to Reports</span>
          </button>
          <div className="material_rose_bear_lition">
            <div className="material_rose_wolf_lition orange">
              <Package2 />
            </div>
            <h2>Material Requirement</h2>
          </div>
        </div>

        <div className="material_rose_lion_lition">
          <div className="material_rose_zebra_lition" ref={dropdownRef}>
            <style jsx>{`
              .dropdown-header {
                background: linear-gradient(135deg, #1f2937, #111827) !important;
                color: white !important;
                padding: 10px 12px;
                border-radius: 6px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                cursor: pointer;
                font-size: 14px;
                font-weight: 500;
              }
              .dropdown-header:hover {
                background: linear-gradient(135deg, #374151, #1f2937) !important;
              }
            `}</style>

            <div className="material_rose_giraffe_lition" style={{ position: "relative" }}>
              <label>Select Client Name</label>
              <div className="material_rose_monkey_lition">
                <div onClick={() => setOpenDropdown(openDropdown === "client" ? null : "client")} className="dropdown-header">
                  {selectedClientName.length === 0 ? "Choose client..." : `${selectedClientName.length} selected`}
                  <ChevronDown size={16} />
                </div>
                {openDropdown === "client" && (
                  <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "#1e293b", border: "1px solid #ccc", borderRadius: "6px", maxHeight: "250px", overflowY: "auto", zIndex: 10003, boxShadow: "0 12px 30px rgba(0,0,0,0.2)", marginTop: "4px" }}>
                    <label style={{ padding: "8px 12px", display: "block", cursor: "pointer" }}>
                      <input type="checkbox" checked={selectedClientName.length === clientNameOptions.length && clientNameOptions.length > 0}
                        onChange={() => handleMultiSelectChange("select-all", selectedClientName, setSelectedClientName, "client")} style={{ marginRight: "8px" }} />
                      Select All
                    </label>
                    {clientNameOptions.map((opt) => (
                      <label key={opt.value} style={{ padding: "6px 12px", display: "block", cursor: "pointer" }}>
                        <input type="checkbox" checked={selectedClientName.includes(opt.value)}
                          onChange={() => handleMultiSelectChange(opt.value, selectedClientName, setSelectedClientName, "client")} style={{ marginRight: "8px" }} />
                        {opt.label}
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="material_rose_giraffe_lition" style={{ position: "relative" }}>
              <label>Select Work Order</label>
              <div className="material_rose_monkey_lition">
                <div onClick={() => setOpenDropdown(openDropdown === "workOrder" ? null : "workOrder")} className="dropdown-header">
                  {selectedWorkOrder.length === 0 ? "Choose work order..." : `${selectedWorkOrder.length} selected`}
                  <ChevronDown size={16} />
                </div>
                {openDropdown === "workOrder" && (
                  <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "#1e293b", border: "1px solid #ccc", borderRadius: "6px", maxHeight: "280px", overflowY: "auto", zIndex: 10002, boxShadow: "0 12px 30px rgba(0,0,0,0.2)", marginTop: "4px" }}>
                    <div style={{ padding: "8px", borderBottom: "1px solid #eee" }}>
                      <input type="text" placeholder="Search..." value={workOrderSearchInput} onChange={(e) => setWorkOrderSearchInput(e.target.value)} onClick={(e) => e.stopPropagation()} style={{ width: "100%", padding: "6px 8px", border: "1px solid #ddd", borderRadius: "4px" }} />
                    </div>
                    <label style={{ padding: "8px 12px", display: "block", cursor: "pointer" }}>
                      <input type="checkbox" checked={selectedWorkOrder.length === filteredWorkOrders.length && filteredWorkOrders.length > 0}
                        onChange={() => handleMultiSelectChange("select-all", selectedWorkOrder, setSelectedWorkOrder, "workOrder")} style={{ marginRight: "8px" }} />
                      Select All
                    </label>
                    {filteredWorkOrders.map((opt) => (
                      <label key={opt.value} style={{ padding: "6px 12px", display: "block", cursor: "pointer" }}>
                        <input type="checkbox" checked={selectedWorkOrder.includes(opt.value)}
                          onChange={() => handleMultiSelectChange(opt.value, selectedWorkOrder, setSelectedWorkOrder, "workOrder")} style={{ marginRight: "8px" }} />
                        {opt.label}
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="material_rose_giraffe_lition" style={{ position: "relative" }}>
              <label>Select Building Name</label>
              <div className="material_rose_monkey_lition">
                <div onClick={() => setOpenDropdown(openDropdown === "building" ? null : "building")} className="dropdown-header">
                  {selectedBuildingName.length === 0 ? "Choose building..." : `${selectedBuildingName.length} selected`}
                  <ChevronDown size={16} />
                </div>
                {openDropdown === "building" && (
                  <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "#1e293b", border: "1px solid #ccc", borderRadius: "6px", maxHeight: "250px", overflowY: "auto", zIndex: 10001, boxShadow: "0 12px 30px rgba(0,0,0,0.2)", marginTop: "4px" }}>
                    <label style={{ padding: "8px 12px", display: "block", cursor: "pointer" }}>
                      <input type="checkbox" checked={selectedBuildingName.length === buildingNameOptions.length && buildingNameOptions.length > 0}
                        onChange={() => handleMultiSelectChange("select-all", selectedBuildingName, setSelectedBuildingName, "building")} style={{ marginRight: "8px" }} />
                      Select All
                    </label>
                    {buildingNameOptions.map((opt) => (
                      <label key={opt.value} style={{ padding: "6px 12px", display: "block", cursor: "pointer" }}>
                        <input type="checkbox" checked={selectedBuildingName.includes(opt.value)}
                          onChange={() => handleMultiSelectChange(opt.value, selectedBuildingName, setSelectedBuildingName, "building")} style={{ marginRight: "8px" }} />
                        {opt.label}
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="material_rose_giraffe_lition" style={{ position: "relative" }}>
              <label>Select Project Name</label>
              <div className="material_rose_monkey_lition">
                <div onClick={() => setOpenDropdown(openDropdown === "project" ? null : "project")} className="dropdown-header">
                  {selectedProjectName.length === 0 ? "Choose project..." : `${selectedProjectName.length} selected`}
                  <ChevronDown size={16} />
                </div>
                {openDropdown === "project" && (
                  <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "#1e293b", border: "1px solid #ccc", borderRadius: "6px", maxHeight: "250px", overflowY: "auto", zIndex: 10000, boxShadow: "0 12px 30px rgba(0,0,0,0.2)", marginTop: "4px" }}>
                    <label style={{ padding: "8px 12px", display: "block", cursor: "pointer" }}>
                      <input type="checkbox" checked={selectedProjectName.length === projectNameOptions.length && projectNameOptions.length > 0}
                        onChange={() => handleMultiSelectChange("select-all", selectedProjectName, setSelectedProjectName, "project")} style={{ marginRight: "8px" }} />
                      Select All
                    </label>
                    {projectNameOptions.map((opt) => (
                      <label key={opt.value} style={{ padding: "6px 12px", display: "block", cursor: "pointer" }}>
                        <input type="checkbox" checked={selectedProjectName.includes(opt.value)}
                          onChange={() => handleMultiSelectChange(opt.value, selectedProjectName, setSelectedProjectName, "project")} style={{ marginRight: "8px" }} />
                        {opt.label}
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="material_rose_crocodile_lition">
              <button className="material_rose_rhino_lition" onClick={handleShowTable}
                disabled={!selectedClientName.length || !selectedWorkOrder.length || !selectedProjectName.length || !selectedBuildingName.length}>
                <Search size={14} /> Search
              </button>
              {showTable && <button className="material_rose_hippo_lition" onClick={handleClearSearch}><X size={14} /> Clear</button>}
              {showTable && materialRequirementData.length > 0 && (
                <button className="material_rose_kangaroo_lition" onClick={() => setShowPreview(true)}>
                  <Eye size={14} /> Preview
                </button>
              )}
            </div>
          </div>

          {showTable && getActiveFilters().length > 0 && (
            <div className="material_rose_wolverine_lition">
              <div className="material_rose_eagle_lition_filters"><Filter size={16} /> Active Filters</div>
              <div className="material_rose_hawk_lition_filters">
                {getActiveFilters().map((f, i) => (
                  <div key={i} className="material_rose_lynx_lition">
                    <span className="material_rose_cheetah_lition_filter">{f.label}:</span>
                    <span className="material_rose_jaguar_lition_filter">{f.value}</span>
                  </div>
                ))}
              </div>
              <div className="material_rose_lynx_lition">
                <span className="material_rose_jaguar_lition_filter">UOM: MT</span>
              </div>
            </div>
          )}

          {showTable && (
            <div className="material_rose_koala_lition">
              {tableLoading ? (
                <div style={{ textAlign: "center", padding: "40px", fontSize: "16px",color:'#ffffff' }}>Loading data...</div>
              ) : (
                <>
                  <div style={{ overflowX: "auto", marginBottom: "20px" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "1000px", fontSize: "12px" }}>
                      <thead>
                        <tr>
                          <th style={{ background: "linear-gradient(135deg,#1f2937,#111827)", color: "white", padding: "10px 8px", textAlign: "center", border: "1px solid #374151" }}>Section Name</th>
                          <th style={{ background: "linear-gradient(135deg,#1f2937,#111827)", color: "white", padding: "10px 8px", textAlign: "center", border: "1px solid #374151" }}>Total Drawing Weight</th>
                          <th style={{ background: "linear-gradient(135deg,#1f2937,#111827)", color: "white", padding: "10px 8px", textAlign: "center", border: "1px solid #374151" }}>Scrap Visible</th>
                          <th style={{ background: "linear-gradient(135deg,#1f2937,#111827)", color: "white", padding: "10px 8px", textAlign: "center", border: "1px solid #374151" }}>Scrap Invisible</th>
                          <th style={{ background: "linear-gradient(135deg,#1f2937,#111827)", color: "white", padding: "10px 8px", textAlign: "center", border: "1px solid #374151" }}>Total Requirement</th>
                          <th style={{ background: "linear-gradient(135deg,#1f2937,#111827)", color: "white", padding: "10px 8px", textAlign: "center", border: "1px solid #374151" }}>Total Net Received</th>
                          <th style={{ background: "linear-gradient(135deg,#1f2937,#111827)", color: "white", padding: "10px 8px", textAlign: "center", border: "1px solid #374151" }}>Balance Requirement</th>
                        </tr>
                      </thead>
                      <tbody>
                        {materialRequirementData.map((r, i) => (
                          <tr key={i} style={{ background: i % 2 === 0 ? "#f9fafb" : "white" }}>
                            <td style={{ padding: "8px", border: "1px solid #e5e7eb", textAlign: "center", backgroundColor: '#374151', color: '#ffffff' }}>{r.sectionName || "-"}</td>
                            <td style={{ padding: "8px", border: "1px solid #e5e7eb", textAlign: "center", backgroundColor: '#374151', color: '#ffffff' }}>{r.totalDrawingWeightMt.toFixed(3)}</td>
                            <td style={{ padding: "8px", border: "1px solid #e5e7eb", textAlign: "center", backgroundColor: '#374151', color: '#ffffff' }}>{r.scrapAllowanceVisibleMt.toFixed(3)}</td>
                            <td style={{ padding: "8px", border: "1px solid #e5e7eb", textAlign: "center", backgroundColor: '#374151', color: '#ffffff' }}>{r.scrapAllowanceInvisibleMt.toFixed(3)}</td>
                            <td style={{ padding: "8px", border: "1px solid #e5e7eb", textAlign: "center", backgroundColor: '#374151', color: '#ffffff' }}>{r.totalRequirementMt.toFixed(3)}</td>
                            <td style={{ padding: "8px", border: "1px solid #e5e7eb", textAlign: "center", backgroundColor: '#374151', color: '#ffffff' }}>{r.netReceivedQtyMt.toFixed(3)}</td>
                            <td style={{ padding: "8px", border: "1px solid #e5e7eb", textAlign: "center", backgroundColor: '#374151', color: '#ffffff' }}>{r.balanceQtyMt.toFixed(3)}</td>
                          </tr>
                        ))}
                        <tr style={{ background: "white", fontWeight: "bold", borderTop: "3px solid #0ea5e9" }}>
                          <td style={{ textAlign: "right", padding: "12px", fontSize: "14px" }}>TOTAL:</td>
                          <td style={{ padding: "12px", fontSize: "14px", color: "#0ea5e9" }}>{materialRequirementTotals.totalDrawingWeight.toFixed(3)}</td>
                          <td style={{ padding: "12px", fontSize: "14px", color: "#0ea5e9" }}>{materialRequirementTotals.totalScrapVisible.toFixed(3)}</td>
                          <td style={{ padding: "12px", fontSize: "14px", color: "#0ea5e9" }}>{materialRequirementTotals.totalScrapInvisible.toFixed(3)}</td>
                          <td style={{ padding: "12px", fontSize: "14px", color: "#0ea5e9" }}>{materialRequirementTotals.grandTotal.toFixed(3)}</td>
                          <td style={{ padding: "12px", fontSize: "14px", color: "#0ea5e9" }}>{materialRequirementTotals.totalNetReceived.toFixed(3)}</td>
                          <td style={{ padding: "12px", fontSize: "14px", color: "#0ea5e9" }}>{materialRequirementTotals.totalBalance.toFixed(3)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div style={{ display: "flex", gap: "20px", marginTop: "20px", flexWrap: "wrap" }}>
                    <div>
                      <label style={{ display: "block", marginBottom: "8px", fontWeight: "600",color:'#ffffff' }}>Name of Work</label>
                      <input type="text" placeholder="Enter the Name of Work" value={nameOfWork} onChange={(e) => setNameOfWork(e.target.value)} style={{ padding: "10px", width: "300px", border: "1px solid #ccc", borderRadius: "6px" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", marginBottom: "8px", fontWeight: "600",color:'#ffffff' }}>Date</label>
                      <input type="date" value={reportDate} onChange={(e) => setReportDate(e.target.value)} style={{ padding: "10px", border: "1px solid #ccc", borderRadius: "6px" }} />
                    </div>
                  </div>

                  <div style={{ textAlign: "center", marginTop: "40px", borderTop: "3px solid #0ea5e9", paddingTop: "20px" }}>
                    <div style={{ fontSize: "18px", fontWeight: "700", color: "#ffffff", marginBottom: "30px", textTransform: "uppercase" }}>For Bellary Infrastructure Pvt Ltd</div>
                    <div style={{ width: "200px", margin: "0 auto 8px", borderBottom: "2px solid #1f2937" }}></div>
                    <div style={{ fontSize: "14px", color: "#ffffff", fontStyle: "italic" }}>Authorized Signature</div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {showPreview && <PreviewModal />}
    </div>
  );
};

export default ReportTemplateMaterialRequirementReport;