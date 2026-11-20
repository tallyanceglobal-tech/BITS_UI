import { useState, useEffect, useRef } from "react";
import { ChevronDown, Search, X, Filter, ArrowLeft, Eye, Download } from "lucide-react";
import { PiTargetDuotone } from "react-icons/pi";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import api from "../config/apiinstance.js";
import "../ReportsNewComponent/reportdesignorder.css";
import API_NATURAL from "../config/api.js";

const API_BASE_URL = `${API_NATURAL.MAIN_API}`;

const ReportTemplateTargetReport = ({ onBack }) => {
  const previewContentRef = useRef(null);

  const [showTable, setShowTable] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [reportDate, setReportDate] = useState(new Date().toISOString().split("T")[0]);
  const [nameOfWork, setNameOfWork] = useState("");
  const [selectedWorkOrder, setSelectedWorkOrder] = useState([]);
  const [selectedClient, setSelectedClient] = useState("");
  const [selectedTargetLevel, setSelectedTargetLevel] = useState("");
  const [targetData, setTargetData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);

  const [isWorkOrderOpen, setIsWorkOrderOpen] = useState(false);
  const [isClientOpen, setIsClientOpen] = useState(false);
  const [isTargetLevelOpen, setIsTargetLevelOpen] = useState(false);

  const [clientOptions, setClientOptions] = useState([]);
  const [workOrderOptions, setWorkOrderOptions] = useState([]);
  const [tableLoading, setTableLoading] = useState(false);

  const dropdownRef = useRef(null);
  const clientDropdownRef = useRef(null);
  const targetDropdownRef = useRef(null);

  const targetLevelOptions = [
    { value: "Missed Target", label: "Missed Target" },
    { value: "Near By 5 days", label: "Near By 5 days" },
    { value: "Near By 15 days", label: "Near By 15 days" },
    { value: "Near By 30 Days", label: "Near By 30 Days" }
  ];

  const targetLevelMap = {
    "Missed Target": "MISSED",
    "Near By 5 days": "NEAR5",
    "Near By 15 days": "NEAR15",
    "Near By 30 Days": "NEAR30"
  };

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const res = await api.get(`${API_BASE_URL}/api/V2.0/drawingstatus/plantLocations`);
        const locations = res.data || [];
        setClientOptions(locations.map(loc => ({ value: loc, label: loc })));
      } catch (err) {
        console.error("Failed to load clients:", err);
      }
    };
    fetchClients();
  }, []);

  useEffect(() => {
    const fetchWorkOrders = async () => {
      if (!selectedClient) {
        setWorkOrderOptions([]);
        setSelectedWorkOrder([]);
        return;
      }
      try {
        const res = await api.get(
          `${API_BASE_URL}/api/V2.0/drawingstatus/workOrders?plantLocation=${encodeURIComponent(selectedClient)}`
        );
        const workOrders = res.data || [];
        const formatted = workOrders.map(wo => ({ value: wo, label: wo }));
        setWorkOrderOptions(formatted);
      } catch (err) {
        console.error("Failed to load work orders:", err);
        setWorkOrderOptions([]);
      }
    };
    fetchWorkOrders();
  }, [selectedClient]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setIsWorkOrderOpen(false);
      if (clientDropdownRef.current && !clientDropdownRef.current.contains(event.target)) setIsClientOpen(false);
      if (targetDropdownRef.current && !targetDropdownRef.current.contains(event.target)) setIsTargetLevelOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toFixedThree = (value) => {
    const num = Number.parseFloat(value);
    return isNaN(num) ? "0.000" : num.toFixed(3);
  };

  const getActiveFilters = () => {
    const filters = [];
    if (selectedClient) filters.push({ label: "Client Name", value: selectedClient });
    if (selectedWorkOrder.length > 0) filters.push({ label: "Work Order", value: selectedWorkOrder.join(", ") });
    if (selectedTargetLevel) filters.push({ label: "Target Level", value: selectedTargetLevel });
    return filters;
  };

  const handleMultiSelectChange = (value, current, setter) => {
    const opts = workOrderOptions;
    if (value === "select-all") {
      setter(current.length === opts.length ? [] : opts.map(o => o.value));
    } else {
      setter(current.includes(value) ? current.filter(v => v !== value) : [...current, value]);
    }
  };

  const handleShowTable = async () => {
    if (!selectedClient || selectedWorkOrder.length === 0 || !selectedTargetLevel) return;

    const token = localStorage.getItem("authToken");
    if (!token) {
      alert("No authentication token found. Please login.");
      return;
    }

    setTableLoading(true);
    setShowTable(true);
    setIsWorkOrderOpen(false);
    setIsClientOpen(false);
    setIsTargetLevelOpen(false);
    setTargetData([]);

    try {
      let allData = [];
      const mappedTargetLevel = targetLevelMap[selectedTargetLevel];

      for (const wo of selectedWorkOrder) {
        const encodedWo = btoa(wo);
        const woRes = await api.get(`${API_BASE_URL}/api/V2.0/getworkorder/base64/${encodedWo}`);
        const orderId = woRes.data?.orderId;
        if (!orderId) continue;

        const reportRes = await api.get(
          `${API_BASE_URL}/api/V2.0/targetdateapi?orderId=${orderId}&targetLevel=${mappedTargetLevel}`
        );
        const reportItems = reportRes.data || [];
        allData = [...allData, ...reportItems];
      }

      const processedData = allData.map((dto, idx) => ({
        serNo: idx + 1,
        buildingName: dto.buildingName || "N/A",
        drawingNo: dto.drawingNo || "N/A",
        markNo: dto.markNo || "N/A",
        markWeight: dto.markWeight || 0,
        markQty: dto.markQty || 0,
        totalMarkWeight: dto.totalMarkWeight || 0,
        drawingReceivedDate: dto.drawingReceivedDate || "-",
        targetDate: dto.targetDate || "-",
        balanceTime: dto.balanceStatus || "-"
      }));

      setTargetData(processedData);
      setCurrentPage(1);
    } catch (error) {
      console.error("=== TARGET REPORT FULL ERROR ===");
      console.error(error);
      let errorMsg = "Failed to load target data.";
      if (error.response?.status === 401) {
        errorMsg = "401 Unauthorized - Token rejected by server. Try logging out and back in.";
      } else if (error.response?.data?.message) {
        errorMsg += `\nServer message: ${error.response.data.message}`;
      }
      alert(errorMsg);
      setTargetData([]);
    } finally {
      setTableLoading(false);
    }
  };

  const handleClearSearch = () => {
    setShowTable(false);
    setTargetData([]);
    setSelectedWorkOrder([]);
    setSelectedClient("");
    setSelectedTargetLevel("");
    setCurrentPage(1);
  };

  const handlePreview = () => setShowPreview(true);

  const handleDownloadPDF = async () => {
    const element = previewContentRef.current;
    if (!element) return;
    try {
      const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: "#ffffff", logging: false });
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
        position = heightLeft - imgHeight + 10;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight;
      }
      pdf.save(`Target-Report-${reportDate}.pdf`);
    } catch (error) {
      console.error("PDF generation failed:", error);
    }
  };

  const generateReportHTML = () => {
    const markWeightTotal = targetData.reduce((s, d) => s + (parseFloat(d.markWeight) || 0), 0);
    const markQtyTotal = targetData.reduce((s, d) => s + (Number(d.markQty) || 0), 0);
    const totalMarkWeightTotal = targetData.reduce((s, d) => s + (parseFloat(d.totalMarkWeight) || 0), 0);

    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Target Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: white; color: #000; }
    .report-header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #0ea5e9; padding-bottom: 20px; }
    .report-title { font-size: 28px; font-weight: 800; color: #1f2937; margin: 0 0 10px 0; text-transform: uppercase; letter-spacing: 2px; }
    .report-subtitle { font-size: 18px; color: #6b7280; margin: 0; font-weight: 600; }
    .project-info { margin-bottom: 30px; background: #f9fafb; padding: 20px; border-radius: 8px; border: 2px solid #e5e7eb; }
    .info-row { display: flex; margin-bottom: 12px; align-items: center; font-size: 14px; }
    .info-row:last-child { margin-bottom: 0; }
    .info-label { font-weight: 700; color: #1f2937; min-width: 180px; text-transform: uppercase; letter-spacing: 0.5px; font-size: 13px; }
    .info-value { color: #374151; font-weight: 600; flex: 1; }
    .table-container { overflow-x: auto; margin-bottom: 30px; border-radius: 8px; border: 2px solid #e5e7eb; }
    table { width: 100%; border-collapse: collapse; min-width: 1400px; background: white; font-size: 12px; }
    th { background: linear-gradient(135deg, #1f2937, #111827); color: white; padding: 12px 8px; text-align: center; border: 1px solid #374151; font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; }
    td { padding: 10px 8px; border: 1px solid #e5e7eb; font-size: 11px; text-align: center; white-space: nowrap; font-weight: 500; }
    tbody tr:nth-child(even) { background: #f9fafb; }
    .signature-section { text-align: center; margin-top: 60px; border-top: 3px solid #0ea5e9; padding-top: 30px; page-break-inside: avoid; }
    .company-name { font-size: 18px; font-weight: 700; color: #1f2937; margin-bottom: 40px; text-transform: uppercase; letter-spacing: 1px; }
    .signature-line { margin: 40px auto 10px auto; border-bottom: 2px solid #1f2937; width: 200px; }
    .signature-text { font-size: 14px; color: #6b7280; font-style: italic; font-weight: 500; }
    @page { margin: 10mm; size: A4; }
    @media print { body { margin: 0; } }
  </style>
</head>
<body>
  <div class="report-header">
    <h1 class="report-title">TARGET REPORT</h1>
    <p class="report-subtitle">Bellary Infrastructure Pvt Ltd</p>
  </div>
  <div class="project-info">
    ${getActiveFilters().map(f => `<div class="info-row"><span class="info-label">${f.label}:</span><span class="info-value">${f.value}</span></div>`).join("")}
    <div class="info-row"><span class="info-label">Name of Work:</span><span class="info-value">${nameOfWork || "Target Tracking for Steel Structures"}</span></div>
    <div class="info-row"><span class="info-label">Date:</span><span class="info-value">${reportDate}</span></div>
  </div>
  <div class="table-container">
    <table>
      <thead>
        <tr>
          <th>SL.NO</th>
          <th>Building Name</th>
          <th>Drawing No</th>
          <th>Mark No</th>
          <th>Mark Weight</th>
          <th>Mark Qty</th>
          <th>Total Mark Weight</th>
          <th>Drawing Received Date</th>
          <th>Target Date</th>
          <th>Balance Time</th>
        </tr>
      </thead>
      <tbody>
        ${targetData.length > 0 ? targetData.map(row => `
          <tr>
            <td>${row.serNo}</td>
            <td>${row.buildingName}</td>
            <td>${row.drawingNo}</td>
            <td>${row.markNo}</td>
            <td>${toFixedThree(row.markWeight)}</td>
            <td>${row.markQty}</td>
            <td>${toFixedThree(row.totalMarkWeight)}</td>
            <td>${row.drawingReceivedDate}</td>
            <td>${row.targetDate}</td>
            <td>${row.balanceTime}</td>
          </tr>`).join("") + 
          `<tr style="background-color: white; font-weight: bold; border-top: 3px solid #0ea5e9;">
            <td colspan="4" style="text-align: right; padding: 15px; font-size: 14px;">TOTAL:</td>
            <td style="padding: 15px; font-size: 14px; color: #0ea5e9;">${toFixedThree(markWeightTotal)}</td>
            <td style="padding: 15px; font-size: 14px; color: #0ea5e9;">${markQtyTotal}</td>
            <td style="padding: 15px; font-size: 14px; color: #0ea5e9;">${toFixedThree(totalMarkWeightTotal)}</td>
            <td colspan="3" style="padding: 15px; font-size: 14px; color: #0ea5e9;"></td>
          </tr>` : `
          <tr><td colspan="10" style="text-align: center; padding: 40px; color: #6b7280;">No matching data found for selected filters</td></tr>`}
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
    <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.8)", zIndex: 9999, display: "flex", justifyContent: "center", alignItems: "center" }}>
      <div style={{ position: "relative", background: "white", padding: "20px", borderRadius: "8px", maxHeight: "90vh", overflow: "auto", width: "95%", maxWidth: "1100px" }}>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginBottom: "10px" }}>
          <button onClick={handleDownloadPDF} style={{ padding: "8px 16px", background: "#0ea5e9", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px" }}>
            <Download size={16} /> Download PDF
          </button>
          <button onClick={() => setShowPreview(false)} style={{ width: "36px", height: "36px", background: "#ef4444", color: "white", border: "none", borderRadius: "50%", cursor: "pointer", fontSize: "20px" }}>x</button>
        </div>
        <div ref={previewContentRef} style={{ padding: "20px", background: "white" }} dangerouslySetInnerHTML={{ __html: generateReportHTML() }} />
      </div>
    </div>
  );

  const handleDropdownKeyDown = (e, type) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (type === "client") setIsClientOpen(prev => !prev);
      else if (type === "workOrder") setIsWorkOrderOpen(prev => !prev);
      else if (type === "target") setIsTargetLevelOpen(prev => !prev);
    } else if (e.key === "Escape") {
      e.preventDefault();
      if (type === "client") setIsClientOpen(false);
      else if (type === "workOrder") setIsWorkOrderOpen(false);
      else if (type === "target") setIsTargetLevelOpen(false);
    }
  };

  const paginatedData = targetData.slice((currentPage - 1) * 10, currentPage * 10);
  const totalPages = Math.ceil(targetData.length / 10);
  const markWeightTotal = targetData.reduce((s, d) => s + (parseFloat(d.markWeight) || 0), 0);
  const markQtyTotal = targetData.reduce((s, d) => s + (Number(d.markQty) || 0), 0);
  const totalMarkWeightTotal = targetData.reduce((s, d) => s + (parseFloat(d.totalMarkWeight) || 0), 0);

  return (
    <div className="material_rose_tiger_lition">
      <div className="material_rose_deer_lition">
        <div className="material_rose_panther_lition">
          <button className="material_rose_fox_lition" onClick={onBack}>
            <ArrowLeft size={20} style={{ color: "#fff" }} />
            <span>Back to Reports</span>
          </button>
          <div className="material_rose_bear_lition">
            <div className="material_rose_wolf_lition"><PiTargetDuotone /></div>
            <h2>Target Report</h2>
          </div>
        </div>

        <div className="material_rose_lion_lition">
          <div className="material_rose_zebra_lition">

            <div className="material_rose_giraffe_lition">
              <label htmlFor="clientName">Client Name</label>
              <div className="material_rose_monkey_lition" ref={clientDropdownRef}>
                <div className="material_rose_cheetah_lition" onClick={() => setIsClientOpen(prev => !prev)} onKeyDown={(e) => handleDropdownKeyDown(e, "client")} tabIndex={0} style={{ cursor: "pointer" }}>
                  {selectedClient || "Select client..."}
                  <ChevronDown className="material_rose_snake_lition" />
                </div>
                {isClientOpen && (
                  <div className="material_rose_leopard_lition">
                    {clientOptions.map(opt => (
                      <label key={opt.value} className="material_rose_jaguar_lition">
                        <input type="radio" name="client" checked={selectedClient === opt.value}
                          onChange={() => { setSelectedClient(opt.value); setIsClientOpen(false); }}
                          onMouseDown={e => e.stopPropagation()}
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="material_rose_giraffe_lition">
              <label htmlFor="workOrder">Select Work Order</label>
              <div className="material_rose_monkey_lition" ref={dropdownRef}>
                <div className="material_rose_cheetah_lition"
                  onClick={() => setIsWorkOrderOpen(prev => !prev)}
                  onKeyDown={(e) => handleDropdownKeyDown(e, "workOrder")}
                  tabIndex={0}
                  style={{ cursor: "pointer" }}
                >
                  {selectedWorkOrder.length === 0 ? "Choose work order..." : `${selectedWorkOrder.length} selected`}
                  <ChevronDown className="material_rose_snake_lition" />
                </div>
                {isWorkOrderOpen && (
                  <div className="material_rose_leopard_lition">
                    <label className="material_rose_jaguar_lition">
                      <input type="checkbox" checked={selectedWorkOrder.length === workOrderOptions.length}
                        onChange={() => handleMultiSelectChange("select-all", selectedWorkOrder, setSelectedWorkOrder)}
                        onMouseDown={e => e.stopPropagation()} />
                      <span>Select All</span>
                    </label>
                    {workOrderOptions.map(opt => (
                      <label key={opt.value} className="material_rose_jaguar_lition">
                        <input type="checkbox" checked={selectedWorkOrder.includes(opt.value)}
                          onChange={() => handleMultiSelectChange(opt.value, selectedWorkOrder, setSelectedWorkOrder)}
                          onMouseDown={e => e.stopPropagation()} />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="material_rose_giraffe_lition">
              <label htmlFor="targetLevel">Target Level</label>
              <div className="material_rose_monkey_lition" ref={targetDropdownRef}>
                <div className="material_rose_cheetah_lition" onClick={() => setIsTargetLevelOpen(prev => !prev)} onKeyDown={(e) => handleDropdownKeyDown(e, "target")} tabIndex={0} style={{ cursor: "pointer" }}>
                  {selectedTargetLevel || "Select target level..."}
                  <ChevronDown className="material_rose_snake_lition" />
                </div>
                {isTargetLevelOpen && (
                  <div className="material_rose_leopard_lition">
                    {targetLevelOptions.map(opt => (
                      <label key={opt.value} className="material_rose_jaguar_lition">
                        <input type="radio" name="target" checked={selectedTargetLevel === opt.value}
                          onChange={() => { setSelectedTargetLevel(opt.value); setIsTargetLevelOpen(false); }}
                          onMouseDown={e => e.stopPropagation()}
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="material_rose_crocodile_lition">
              <button className="material_rose_rhino_lition" onClick={handleShowTable} disabled={!selectedClient || selectedWorkOrder.length === 0 || !selectedTargetLevel || tableLoading}>
                <Search size={14} /> Search
              </button>
              {showTable && <button className="material_rose_hippo_lition" onClick={handleClearSearch}><X size={14} /> Clear</button>}
              {showTable && targetData.length > 0 && <button className="material_rose_kangaroo_lition" onClick={handlePreview}><Eye size={14} /> Preview</button>}
            </div>
          </div>

          {showTable && getActiveFilters().length > 0 && (
            <div className="material_rose_wolverine_lition">
              <div className="material_rose_eagle_lition_filters"><Filter size={16} /><span>Active Filters</span></div>
              <div className="material_rose_hawk_lition_filters">
                {getActiveFilters().map((f, i) => (
                  <div key={i} className="material_rose_lynx_lition">
                    <span className="material_rose_cheetah_lition_filter">{f.label}:</span>
                    <span className="material_rose_jaguar_lition_filter">{f.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {showTable && (
            <div className="material_rose_koala_lition">
              {tableLoading ? (
                <div style={{ textAlign: "center", padding: "40px", color: "#6b7280" }}>Loading target data...</div>
              ) : (
                <>
                  <div className="material_rose_kangaroo_lition_table">
                    <table className="material_rose_koala_lition_table">
                      <thead>
                        <tr>
                          <th>SL.NO</th>
                          <th>Building Name</th>
                          <th>Drawing No</th>
                          <th>Mark No</th>
                          <th>Mark Weight</th>
                          <th>Mark Qty</th>
                          <th>Total Mark Weight</th>
                          <th>Drawing Received Date</th>
                          <th>Target Date</th>
                          <th>Balance Time</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedData.length > 0 ? (
                          paginatedData.map((row, i) => (
                            <tr key={i}>
                              <td>{row.serNo}</td>
                              <td>{row.buildingName}</td>
                              <td>{row.drawingNo}</td>
                              <td>{row.markNo}</td>
                              <td>{toFixedThree(row.markWeight)}</td>
                              <td>{row.markQty}</td>
                              <td>{toFixedThree(row.totalMarkWeight)}</td>
                              <td>{row.drawingReceivedDate}</td>
                              <td>{row.targetDate}</td>
                              <td>{row.balanceTime}</td>
                            </tr>
                          ))
                        ) : (
                          <tr><td colSpan={10} className="material_rose_panda_lition"><div className="material_rose_flamingo_lition"><span>No matching data found for selected filters</span></div></td></tr>
                        )}
                        {targetData.length > 0 && (
                          <tr className="material_rose_total_lition">
                            <td colSpan="4"><strong>TOTAL</strong></td>
                            <td><strong>{toFixedThree(markWeightTotal)}</strong></td>
                            <td><strong>{markQtyTotal}</strong></td>
                            <td><strong>{toFixedThree(totalMarkWeightTotal)}</strong></td>
                            <td colSpan="3"></td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {targetData.length > 10 && (
                    <div style={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      gap: "6px",
                      marginTop: "25px",
                      flexWrap: "wrap"
                    }}>
                      <button 
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                        style={{
                          padding: "8px 14px",
                          backgroundColor: currentPage === 1 ? "#e2e8f0" : "#ffffff",
                          color: "#334155",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          cursor: currentPage === 1 ? "not-allowed" : "pointer",
                          fontSize: "14px"
                        }}
                      >
                        Prev
                      </button>
                      {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNum) => (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          style={{
                            padding: "8px 14px",
                            backgroundColor: currentPage === pageNum ? "#0ea5e9" : "#ffffff",
                            color: currentPage === pageNum ? "#ffffff" : "#334155",
                            border: "1px solid #cbd5e1",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontWeight: currentPage === pageNum ? "600" : "400",
                            minWidth: "36px"
                          }}
                        >
                          {pageNum}
                        </button>
                      ))}
                      <button 
                        onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                        disabled={currentPage === totalPages}
                        style={{
                          padding: "8px 14px",
                          backgroundColor: currentPage === totalPages ? "#e2e8f0" : "#ffffff",
                          color: "#334155",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          cursor: currentPage === totalPages ? "not-allowed" : "pointer",
                          fontSize: "14px"
                        }}
                      >
                        Next
                      </button>
                    </div>
                  )}

                  {targetData.length > 0 && (
                    <div className="material_rose_additional_lition">
                      <div className="material_rose_form_lition">
                        <div className="material_rose_input_lition">
                          <label>Name of Work</label>
                          <input type="text" placeholder="Enter work name" value={nameOfWork} onChange={e => setNameOfWork(e.target.value)} className="material_rose_text_lition" />
                        </div>
                        <div className="material_rose_input_lition">
                          <label>Date</label>
                          <input type="date" value={reportDate} onChange={e => setReportDate(e.target.value)} className="material_rose_date_lition" />
                        </div>
                      </div>
                      <div className="material_rose_signature_lition">
                        <div className="material_rose_company_lition">For Bellary Infrastructure Pvt Ltd</div>
                        <div className="material_rose_signature_line_lition"></div>
                        <div className="material_rose_signature_text_lition">Authorized Signature</div>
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
    </div>
  );
};

export default ReportTemplateTargetReport;