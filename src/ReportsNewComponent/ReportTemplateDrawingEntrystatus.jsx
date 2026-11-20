import { useState, useEffect, useRef } from "react";
import { PenTool, ChevronDown, Search, X, Filter, ArrowLeft, Eye, Download } from "lucide-react";
import jsPDF from 'jspdf';
import "../ReportsNewComponent/reportdesignorder.css";
import api from "../config/apiinstance";
import API_NATURAL from "../config/api";
import html2canvas from "html2canvas";

const DrawingsStatusReport = ({ onBack }) => {
  const API_BASE = `${API_NATURAL.MAIN_API}/api/V2.0/drawingstatus`;
  const REPORT_API = `${API_NATURAL.MAIN_API}/api/V2.0/drawingstatusquerybasedapi`;

  const [loading, setLoading] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [reportDate, setReportDate] = useState(new Date().toISOString().split("T")[0]);

  const [plantLocationOptions, setPlantLocationOptions] = useState([]);
  const [selectedPlantLocations, setSelectedPlantLocations] = useState([]);
  const [workOrderOptions, setWorkOrderOptions] = useState([]);
  const [selectedWorkOrders, setSelectedWorkOrders] = useState([]);
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [selectedDepartments, setSelectedDepartments] = useState([]);
  const [buildingNameOptions, setBuildingNameOptions] = useState([]);
  const [selectedBuildingNames, setSelectedBuildingNames] = useState([]);
  const [serviceDescriptionOptions, setServiceDescriptionOptions] = useState([]);
  const [selectedServiceDescriptions, setSelectedServiceDescriptions] = useState([]);

  const [reportData, setReportData] = useState([]);
  const [totals, setTotals] = useState({ totalMarkQty: 0, totalMarkWeight: 0, totalMarkWeightSum: 0, perServiceTotals: {} });
  const [pagination, setPagination] = useState({ currentPage: 0, totalPages: 0, totalElements: 0, pageSize: 10 });
  const [openDropdown, setOpenDropdown] = useState(null);

  const plantRef = useRef(null);
  const workOrderRef = useRef(null);
  const projectRef = useRef(null);
  const buildingRef = useRef(null);
  const serviceRef = useRef(null);

  useEffect(() => { fetchPlantLocations(); }, []);

  useEffect(() => {
    if (selectedPlantLocations.length > 0) fetchWorkOrders();
    else { setWorkOrderOptions([]); setSelectedWorkOrders([]); resetLowerFilters(); }
  }, [selectedPlantLocations]);

  useEffect(() => {
    if (selectedWorkOrders.length > 0) autoPopulateLowerFields();
    else resetLowerFilters();
  }, [selectedWorkOrders]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      const refs = [plantRef, workOrderRef, projectRef, buildingRef, serviceRef];
      const isInside = refs.some(ref => ref.current && ref.current.contains(e.target));
      if (!isInside) setOpenDropdown(null);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchPlantLocations = async () => {
    try {
      const res = await api.get(`${API_BASE}/plantLocations`);
      if (res) setPlantLocationOptions(res.data.map(loc => ({ value: loc, label: loc })));
    } catch (err) { console.error("Failed to fetch plant locations", err); }
  };

  const fetchWorkOrders = async () => {
    if (selectedPlantLocations.length === 0) return;
    setLoading(true);
    try {
      const promises = selectedPlantLocations.map(pl =>
        api.get(`${API_BASE}/workOrders?plantLocation=${encodeURIComponent(pl)}`).then(res => res ? res.data : []).catch(() => [])
      );
      const results = await Promise.all(promises);
      setWorkOrderOptions([...new Set(results.flat())].map(wo => ({ value: wo, label: wo })));
    } catch { setWorkOrderOptions([]); } finally { setLoading(false); }
  };

  const autoPopulateLowerFields = async () => {
    if (selectedWorkOrders.length === 0) return;
    const firstWO = selectedWorkOrders[0];
    try {
      const res = await api.get(`${API_BASE}/departments?workOrder=${encodeURIComponent(firstWO)}`);
      if (res) { const deps = res.data; setDepartmentOptions(deps.map(d => ({ value: d, label: d }))); setSelectedDepartments(deps); }
    } catch {}
    try {
      const res = await api.get(`${API_BASE}/buildingNames?workOrder=${encodeURIComponent(firstWO)}`);
      if (res) { const buildings = res.data; setBuildingNameOptions(buildings.map(b => ({ value: b, label: b }))); setSelectedBuildingNames(buildings); }
    } catch {}
    try {
      const res = await api.get(`${API_BASE}/services?workOrder=${encodeURIComponent(firstWO)}`);
      if (res) { const uniqueServices = [...new Set(res.data.map(row => row[0]).filter(Boolean))]; setServiceDescriptionOptions(uniqueServices.map(s => ({ value: s, label: s }))); setSelectedServiceDescriptions(uniqueServices); }
    } catch {}
  };

  const resetLowerFilters = () => {
    setDepartmentOptions([]); setSelectedDepartments([]);
    setBuildingNameOptions([]); setSelectedBuildingNames([]);
    setServiceDescriptionOptions([]); setSelectedServiceDescriptions([]);
  };

  const handleMultiSelectChange = (value, current, setter, options) => {
    if (value === "select-all") {
      setter(current.length === options.length ? [] : options.map(o => o.value));
    } else {
      setter(current.includes(value) ? current.filter(v => v !== value) : [...current, value]);
    }
    setOpenDropdown(null);
  };

  const fetchReportData = async (page = 0) => {
    if (!selectedPlantLocations.length || !selectedWorkOrders.length || !selectedServiceDescriptions.length) return;
    setTableLoading(true);
    try {
      const params = new URLSearchParams();
      selectedPlantLocations.forEach(pl => params.append("plantLocation", pl));
      selectedWorkOrders.forEach(wo => params.append("workOrder", wo));
      selectedServiceDescriptions.forEach(sd => params.append("serviceDescs", sd));
      params.append("page", page);
      params.append("size", pagination.pageSize);
      const res = await api.get(`${REPORT_API}?${params.toString()}`);
      if (res) {
        const data = res.data;
        const processedData = data.content.map(item => ({
          ...item,
          markWeight: (item.markWeight / 1000 || 0).toFixed(3),
          totalMarkWeight: (item.totalMarkWeight / 1000 || 0).toFixed(3),
          drawingstatusdto: item.drawingstatusdto.map(status => ({ ...status, totalmarkwgt: (status.totalmarkwgt / 1000 || 0).toFixed(3) }))
        }));
        setReportData(processedData || []);
        setTotals(calculateTotals(processedData));
        setPagination({ currentPage: data.currentPage, totalPages: data.totalPages, totalElements: data.totalElements, pageSize: data.pageSize });
        setShowTable(true);
      }
    } catch (err) { console.error("Failed to search report", err); } finally { setTableLoading(false); }
  };

  const calculateTotals = (data) => {
    const t = { totalMarkQty: 0, totalMarkWeight: 0, totalMarkWeightSum: 0, perServiceTotals: {} };
    selectedServiceDescriptions.forEach(svc => { t.perServiceTotals[svc] = { qty: 0, wgt: 0 }; });
    data.forEach(row => {
      t.totalMarkQty += row.markQty || 0;
      t.totalMarkWeight += parseFloat(row.markWeight) || 0;
      t.totalMarkWeightSum += parseFloat(row.totalMarkWeight) || 0;
      selectedServiceDescriptions.forEach(svc => {
        const status = row.drawingstatusdto.find(s => s.dataModule === svc) || { markqty: 0, totalmarkwgt: 0 };
        t.perServiceTotals[svc].qty += status.markqty || 0;
        t.perServiceTotals[svc].wgt += parseFloat(status.totalmarkwgt) || 0;
      });
    });
    return t;
  };

  const handleSearch = () => { setOpenDropdown(null); fetchReportData(0); };
  const handlePageChange = (newPage) => { if (newPage >= 0 && newPage < pagination.totalPages) fetchReportData(newPage); };
  const canShowSearch = () => selectedPlantLocations.length > 0 && selectedWorkOrders.length > 0 && selectedDepartments.length > 0 && selectedBuildingNames.length > 0 && selectedServiceDescriptions.length > 0;
  const safe = (val) => (val ?? 0);

  const getActiveFilters = () => {
    const f = [];
    if (selectedPlantLocations.length) f.push({ label: "Client Name", value: selectedPlantLocations.join(", ") });
    if (selectedWorkOrders.length) f.push({ label: "Work Order", value: selectedWorkOrders.join(", ") });
    if (selectedBuildingNames.length) f.push({ label: "Building Name", value: selectedBuildingNames.join(", ") });
    if (selectedDepartments.length) f.push({ label: "Project Name", value: selectedDepartments.join(", ") });
    if (selectedServiceDescriptions.length) f.push({ label: "Service Description", value: selectedServiceDescriptions.join(", ") });
    return f;
  };

 // NEW - same approach as MaterialReconciliation
const generatePDF = async () => {
    const element = document.querySelector(".material_rose_preview_inner_lition");
    if (!element) {
      console.error("Preview element not found");
      return;
    }
    try {
      element.style.height = "auto";
      element.style.overflow = "visible";

      const canvas = await html2canvas(element, {
        scale: 3,
        useCORS: true,
        logging: false,
        scrollX: 0,
        scrollY: 0,
        windowHeight: element.scrollHeight,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pageWidth - 20;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 10;

      pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
      heightLeft -= pageHeight - 20;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight + 10;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
        heightLeft -= pageHeight - 20;
      }

      pdf.save(`Drawings-Status-Report-${reportDate}.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);
    } finally {
      element.style.height = "";
      element.style.overflow = "";
    }
  };

  const generateReportHTML = () => {
    return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Drawings Status Report</title><style>body{font-family:Arial,sans-serif;margin:20px;background:#fff;color:#000}.report-header{text-align:center;margin-bottom:30px;border-bottom:3px solid #0ea5e9;padding-bottom:20px}.report-title{font-size:28px;font-weight:800;color:#1f2937;margin:0 0 10px 0;text-transform:uppercase;letter-spacing:2px}.report-subtitle{font-size:18px;color:#6b7280;margin:0;font-weight:600}.project-info{margin-bottom:30px;background:#f9fafb;padding:20px;border-radius:8px;border:2px solid #e5e7eb}.info-row{display:flex;margin-bottom:12px;align-items:center;font-size:14px}.info-label{font-weight:700;color:#1f2937;min-width:180px;text-transform:uppercase;letter-spacing:.5px;font-size:13px}.info-value{color:#374151;font-weight:600;flex:1}.table-container{overflow-x:auto;margin-bottom:30px;border-radius:8px;border:2px solid #e5e7eb;box-shadow:0 4px 6px rgba(0,0,0,.1)}table{width:100%;border-collapse:collapse;background:#fff;font-size:9px}th{background:linear-gradient(135deg,#1f2937,#111827);color:#fff;padding:6px 3px;text-align:center;border:1px solid #374151;font-weight:600;font-size:8px;text-transform:uppercase;letter-spacing:.3px}th.service-header{background:linear-gradient(135deg,#1e3a8a,#1e40af);font-size:9px;padding:8px}td{padding:4px 3px;border:1px solid #e5e7eb;font-size:8px;text-align:center;white-space:nowrap;font-weight:500}tbody tr:nth-child(even){background:#f9fafb}.signature-section{text-align:center;margin-top:50px;border-top:3px solid #0ea5e9;padding-top:30px}.company-name{font-size:18px;font-weight:700;color:#1f2937;margin-bottom:40px;text-transform:uppercase;letter-spacing:1px}.signature-line{margin:40px auto 10px auto;border-bottom:2px solid #1f2937;width:200px}.signature-text{font-size:14px;color:#6b7280;font-style:italic;font-weight:500}</style></head><body><div class="report-header"><h1 class="report-title">DRAWINGS STATUS REPORT</h1><p class="report-subtitle">Company Name</p></div><div class="project-info">${getActiveFilters().map(f => `<div class="info-row"><span class="info-label">${f.label}:</span><span class="info-value">${f.value}</span></div>`).join("")}<div class="info-row"><span class="info-label">Date:</span><span class="info-value">${reportDate}</span></div></div><div class="table-container"><table><thead><tr><th rowSpan="2">Drawing No</th><th rowSpan="2">Mark No</th><th rowSpan="2">Mark Qty</th><th rowSpan="2">Mark Weight (MT)</th><th rowSpan="2">Total Mark Weight (MT)</th>${selectedServiceDescriptions.map(svc => `<th colSpan="2" class="service-header">${svc}</th>`).join("")}</tr><tr>${selectedServiceDescriptions.map(() => `<th>Mark Qty</th><th>Total Mark Wgt (MT)</th>`).join("")}</tr></thead><tbody>${reportData.map(r => `<tr><td>${r.drawingNo || "-"}</td><td>${r.markNo || "-"}</td><td>${safe(r.markQty)}</td><td>${safe(r.markWeight)}</td><td>${safe(r.totalMarkWeight)}</td>${selectedServiceDescriptions.map(svc => { const s = r.drawingstatusdto?.find(x => x.dataModule === svc) || {}; return `<td>${safe(s.markqty)}</td><td>${safe(s.totalmarkwgt)}</td>`; }).join("")}</tr>`).join("")}<tr style="background:#e0f2fe;font-weight:bold;border-top:3px solid #0ea5e9"><td colspan="2" style="text-align:right;padding:10px;font-size:11px">TOTAL:</td><td style="padding:10px;font-size:11px;color:#0ea5e9">${totals.totalMarkQty}</td><td style="padding:10px;font-size:11px;color:#0ea5e9">${totals.totalMarkWeight.toFixed(3)}</td><td style="padding:10px;font-size:11px;color:#0ea5e9">${totals.totalMarkWeightSum.toFixed(3)}</td>${selectedServiceDescriptions.map(svc => { const t = totals.perServiceTotals[svc] || { qty: 0, wgt: 0 }; return `<td style="padding:10px;font-size:11px;color:#0ea5e9">${t.qty}</td><td style="padding:10px;font-size:11px;color:#0ea5e9">${t.wgt.toFixed(3)}</td>`; }).join("")}</tr></tbody></table></div><div class="signature-section"><div class="company-name">For Company Name</div><div class="signature-line"></div><div class="signature-text">Authorized Signature</div></div></body></html>`;
  };

  const DropdownMenu = ({ type, selected, setter, options }) => (
    <div
      style={{ position: "absolute", top: "100%", left: 0, right: 0, zIndex: 9999, background: "white", border: "1px solid #e2e8f0", borderRadius: "8px", boxShadow: "0 10px 25px -5px rgba(0,0,0,0.12)", maxHeight: "280px", overflowY: "auto", marginTop: "4px" }}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <label style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px 12px", cursor: "pointer", borderBottom: "1px solid #f0f0f0", fontWeight: "600", color: "#374151", fontSize: "13px", position: "sticky", top: 0, background: "white" }}>
        <input type="checkbox" checked={selected.length === options.length && options.length > 0} onChange={() => handleMultiSelectChange("select-all", selected, setter, options)} style={{ width: "15px", height: "15px", accentColor: "#4f46e5" }} />
        <span>Select All</span>
      </label>
      {options.length > 0 ? options.map(opt => (
        <label key={opt.value} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "9px 12px", cursor: "pointer", borderBottom: "1px solid #f7f7f7", fontSize: "13px", color: "#374151", backgroundColor: selected.includes(opt.value) ? "#eef2ff" : "transparent" }}>
          <input type="checkbox" checked={selected.includes(opt.value)} onChange={() => handleMultiSelectChange(opt.value, selected, setter, options)} style={{ width: "15px", height: "15px", accentColor: "#4f46e5" }} />
          <span>{opt.label}</span>
        </label>
      )) : (
        <div style={{ padding: "16px", textAlign: "center", color: "#9ca3af", fontStyle: "italic", fontSize: "13px" }}>No options found</div>
      )}
    </div>
  );

  const renderDropdown = (label, type, selected, setter, options, ref) => (
    <div className="material_rose_giraffe_lition" ref={ref}>
      <label>{label}</label>
      <div className="material_rose_monkey_lition" style={{ position: "relative" }}>
        <div
          className="material_rose_cheetah_lition"
          onClick={() => setOpenDropdown(openDropdown === type ? null : type)}
          style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", border: `1px solid ${openDropdown === type ? "#4f46e5" : "#e2e8f0"}`, borderRadius: "8px", cursor: "pointer", background: "white", boxShadow: openDropdown === type ? "0 0 0 3px rgba(79,70,229,0.15)" : "0 1px 3px rgba(0,0,0,0.06)", transition: "all 0.15s", userSelect: "none" }}
        >
          <span style={{ fontSize: "13px", color: selected.length === 0 ? "#9ca3af" : "#1f2937", fontWeight: selected.length > 0 ? "500" : "400" }}>
            {selected.length === 0 ? `Select ${label}...` : `${selected.length} selected`}
          </span>
          <ChevronDown style={{ width: "16px", height: "16px", color: "#6b7280", transform: openDropdown === type ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }} />
        </div>
        {openDropdown === type && <DropdownMenu type={type} selected={selected} setter={setter} options={options} />}
      </div>
    </div>
  );

  const PreviewModal = () => (
    <div className="material_rose_preview_lition">
      <div className="material_rose_preview_content_lition">
        <div className="material_rose_preview_header_lition">
          <h3 className="material_rose_preview_title_lition">Drawings Status Report - Preview</h3>
          <div style={{ display: "flex", gap: "8px" }}>
            <button className="material_rose_preview_download_lition" onClick={generatePDF}>
              <Download size={14} /> Print / Download PDF
            </button>
            <button className="material_rose_preview_close_lition" onClick={() => setShowPreview(false)}>×</button>
          </div>
        </div>
        <div className="material_rose_preview_inner_lition">
          <div dangerouslySetInnerHTML={{ __html: generateReportHTML() }} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="material_rose_tiger_lition">
      <div className="material_rose_deer_lition">
        <div className="material_rose_panther_lition">
          <button className="material_rose_fox_lition" onClick={onBack}>
            <ArrowLeft size={20} /> Back to Reports
          </button>
          <div className="material_rose_bear_lition">
            <div className="material_rose_wolf_lition green"><PenTool /></div>
            <h2>Drawings Status</h2>
          </div>
        </div>

        <div className="material_rose_lion_lition">
          <div className="material_rose_zebra_lition">
            {renderDropdown("Client Name", "plant", selectedPlantLocations, setSelectedPlantLocations, plantLocationOptions, plantRef)}
            {renderDropdown("Work Order", "workOrder", selectedWorkOrders, setSelectedWorkOrders, workOrderOptions, workOrderRef)}
            {renderDropdown("Project Name", "project", selectedDepartments, setSelectedDepartments, departmentOptions, projectRef)}
            {renderDropdown("Building Name", "building", selectedBuildingNames, setSelectedBuildingNames, buildingNameOptions, buildingRef)}
            {renderDropdown("Service Description", "service", selectedServiceDescriptions, setSelectedServiceDescriptions, serviceDescriptionOptions, serviceRef)}

            <div className="material_rose_crocodile_lition">
              <button className="material_rose_rhino_lition" onClick={handleSearch} disabled={!canShowSearch() || tableLoading}>
                <Search size={14} /> Search
              </button>
              {showTable && (
                <button className="material_rose_hippo_lition" onClick={() => { setShowTable(false); setReportData([]); }}>
                  <X size={14} /> Clear
                </button>
              )}
              {showTable && reportData.length > 0 && (
                <button className="material_rose_kangaroo_lition" onClick={() => setShowPreview(true)}>
                  <Eye size={14} /> Preview
                </button>
              )}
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
                <div className="material_rose_octopus_lition">
                  <div className="material_rose_jellyfish_lition"></div>
                  <span>Loading data...</span>
                </div>
              ) : reportData.length > 0 ? (
                <>
                  <div className="material_rose_kangaroo_lition_table">
                    <table className="material_rose_koala_lition_table">
                      <thead>
                        <tr>
                          <th rowSpan="2">Drawing No</th>
                          <th rowSpan="2">Mark No</th>
                          <th rowSpan="2">Mark Qty</th>
                          <th rowSpan="2">Mark Weight (MT)</th>
                          <th rowSpan="2">Total Mark Weight (MT)</th>
                          {selectedServiceDescriptions.map(svc => (<th key={svc} colSpan="2" className="service-header">{svc}</th>))}
                        </tr>
                        <tr>
                          {selectedServiceDescriptions.map((svc) => (<><th key={`${svc}-qty`}>Mark Qty</th><th key={`${svc}-wgt`}>Total Mark Wgt (MT)</th></>))}
                        </tr>
                      </thead>
                      <tbody>
                        {reportData.map((row, idx) => (
                          <tr key={idx} className="material_rose_data_row_hover">
                            <td>{row.drawingNo || "-"}</td>
                            <td>{row.markNo || "-"}</td>
                            <td>{safe(row.markQty)}</td>
                            <td>{safe(row.markWeight)}</td>
                            <td>{safe(row.totalMarkWeight)}</td>
                            {selectedServiceDescriptions.map(svc => { const status = row.drawingstatusdto?.find(s => s.dataModule === svc) || {}; return (<><td key={`${idx}-${svc}-qty`}>{safe(status.markqty)}</td><td key={`${idx}-${svc}-wgt`}>{safe(status.totalmarkwgt)}</td></>); })}
                          </tr>
                        ))}
                        <tr className="material_rose_total_lition" style={{ background: "#e0f2fe" }}>
                          <td colSpan="2"><strong>TOTAL</strong></td>
                          <td><strong>{totals.totalMarkQty}</strong></td>
                          <td><strong>{totals.totalMarkWeight.toFixed(3)}</strong></td>
                          <td><strong>{totals.totalMarkWeightSum.toFixed(3)}</strong></td>
                          {selectedServiceDescriptions.map(svc => { const t = totals.perServiceTotals[svc] || { qty: 0, wgt: 0 }; return (<><td key={`total-${svc}-qty`}><strong>{t.qty}</strong></td><td key={`total-${svc}-wgt`}><strong>{t.wgt.toFixed(3)}</strong></td></>); })}
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div style={{ marginTop: "16px", display: "flex", justifyContent: "center", gap: "12px", alignItems: "center", background: "#f0f0f0", padding: "12px", borderRadius: "8px", boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}>
                    <button style={{ padding: "8px 16px", background: "#0ea5e9", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontWeight: "600" }} onClick={() => handlePageChange(pagination.currentPage - 1)} disabled={pagination.currentPage === 0 || tableLoading}>Previous</button>
                    {Array.from({ length: pagination.totalPages }, (_, i) => (
                      <button key={i} style={{ padding: "8px 12px", background: pagination.currentPage === i ? "#0ea5e9" : "#fff", color: pagination.currentPage === i ? "#fff" : "#333", border: "1px solid #ccc", borderRadius: "4px", cursor: "pointer", fontWeight: "600" }} onClick={() => handlePageChange(i)} disabled={tableLoading}>{i + 1}</button>
                    ))}
                    <button style={{ padding: "8px 16px", background: "#0ea5e9", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontWeight: "600" }} onClick={() => handlePageChange(pagination.currentPage + 1)} disabled={pagination.currentPage >= pagination.totalPages - 1 || tableLoading}>Next</button>
                  </div>

                  <div className="material_rose_additional_lition">
                    <div className="material_rose_form_lition">
                      <div className="material_rose_input_lition">
                        <label>Date</label>
                        <input type="date" value={reportDate} onChange={(e) => setReportDate(e.target.value)} className="material_rose_date_lition" />
                      </div>
                    </div>
                    <div className="material_rose_signature_lition">
                      <div className="material_rose_company_lition">For Company Name</div>
                      <div className="material_rose_signature_line_lition"></div>
                      <div className="material_rose_signature_text_lition">Authorized Signature</div>
                    </div>
                  </div>
                </>
              ) : (
                <div>No data found for selected filters</div>
              )}
            </div>
          )}
        </div>
      </div>
      {showPreview && <PreviewModal />}
    </div>
  );
};

export default DrawingsStatusReport;