import { useState, useEffect, useRef } from "react";
import { ChevronDown, Search, X, Filter, ArrowLeft, Eye, Download } from "lucide-react";
import { VscListUnordered } from "react-icons/vsc";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import api from "../config/apiinstance.js";
import "../ReportsNewComponent/reportdesignorder.css";
import API_NATURAL from "../config/api.js";

const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`;

const ReportTemplateOrderStatusReport = ({ onBack }) => {
  const previewContentRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [reportDate, setReportDate] = useState(new Date().toISOString().split("T")[0]);
  const [nameOfWork, setNameOfWork] = useState("");
  const [selectedWorkOrder, setSelectedWorkOrder] = useState([]);
  const [workOrderOptions, setWorkOrderOptions] = useState([]);
  const [orderStatusData, setOrderStatusData] = useState([]);
  const [raNumbers, setRaNumbers] = useState([]);
  const [orderStatusTotals, setOrderStatusTotals] = useState({
    workOrderQtyTotal: 0,
    totalCompletionQtyTotal: 0,
    balanceQtyTotal: 0,
  });
  const [isWorkOrderOpen, setIsWorkOrderOpen] = useState(false);
  const dropdownRef = useRef(null);

  const [clientOptions, setClientOptions] = useState([]);
  const [selectedClient, setSelectedClient] = useState("");
  const [isClientOpen, setIsClientOpen] = useState(false);
  const clientDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsWorkOrderOpen(false);
      }
      if (clientDropdownRef.current && !clientDropdownRef.current.contains(event.target)) {
        setIsClientOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toFixedThree = (value) => {
    const num = Number.parseFloat(value);
    return isNaN(num) ? "0.000" : num.toFixed(3);
  };

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const res = await api.get(`${API_BASE_URL}/drawingstatus/plantLocations`);
        const locations = res.data || [];
        setClientOptions(locations.map(loc => ({ value: loc, label: loc })));
      } catch (err) {
        console.error("Failed to load clients:", err);
      }
    };
    fetchClients();
  }, []);

  useEffect(() => {
    let isCurrent = true;
    const fetchWorkOrders = async () => {
      if (!selectedClient) {
        if (isCurrent) {
          setWorkOrderOptions([]);
          setSelectedWorkOrder([]);
        }
        return;
      }
      try {
        setLoading(true);
        const res = await api.get(
          `${API_BASE_URL}/drawingstatus/workOrders?plantLocation=${encodeURIComponent(selectedClient)}`
        );
        const workOrders = res.data || [];
        const formatted = workOrders.map(wo => ({ value: wo, label: wo }));
        if (isCurrent) setWorkOrderOptions(formatted);
      } catch (err) {
        if (isCurrent) setWorkOrderOptions([]);
      } finally {
        if (isCurrent) setLoading(false);
      }
    };
    fetchWorkOrders();
    return () => { isCurrent = false };
  }, [selectedClient]);

  const processOrderStatusData = async (selectedWorkOrders) => {
    try {
      setTableLoading(true);
      setOrderStatusData([]);
      setRaNumbers([]);
      setOrderStatusTotals({ workOrderQtyTotal: 0, totalCompletionQtyTotal: 0, balanceQtyTotal: 0 });

      const allData = [];
      const uniqueRas = new Set();

      for (const wo of selectedWorkOrders) {
        const res = await api.get(
          `${API_BASE_URL}/orderstatusreport?plantLocation=${encodeURIComponent(selectedClient)}&workOrder=${encodeURIComponent(wo)}`
        );
        const dtos = res.data || [];
        dtos.forEach(dto => {
          Object.keys(dto.raValues || {}).forEach(ra => uniqueRas.add(ra));
          allData.push(dto);
        });
      }

      const sortedRas = [...uniqueRas].sort((a, b) => {
        const na = parseInt(a.replace("RA.", ""));
        const nb = parseInt(b.replace("RA.", ""));
        return na - nb;
      });

      const workOrderQtyTotal = allData.reduce((s, d) => s + (d.qty || 0), 0);
      const totalCompletionQtyTotal = allData.reduce((s, d) => s + (d.totalCompletionQty || 0), 0);
      const balanceQtyTotal = allData.reduce((s, d) => s + (d.balanceQty || 0), 0);

      setOrderStatusData(allData);
      setRaNumbers(sortedRas);
      setOrderStatusTotals({
        workOrderQtyTotal,
        totalCompletionQtyTotal,
        balanceQtyTotal,
      });
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setTableLoading(false);
    }
  };

  const resetAllStates = () => {
    setSelectedWorkOrder([]);
    setSelectedClient("");
    setOrderStatusData([]);
    setOrderStatusTotals({ workOrderQtyTotal: 0, totalCompletionQtyTotal: 0, balanceQtyTotal: 0 });
    setRaNumbers([]);
    setShowPreview(false);
    setNameOfWork("");
    setReportDate(new Date().toISOString().split("T")[0]);
    setIsWorkOrderOpen(false);
    setIsClientOpen(false);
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
    if (!selectedWorkOrder.length || !selectedClient) return;
    setShowTable(true);
    setIsWorkOrderOpen(false);
    setIsClientOpen(false);
    await processOrderStatusData(selectedWorkOrder);
  };

  const handleClearSearch = () => {
    setShowTable(false);
    resetAllStates();
    setTableLoading(false);
  };

  const getActiveFilters = () => {
    const filters = [];
    if (selectedClient) filters.push({ label: "Client Name", value: selectedClient });
    if (selectedWorkOrder.length > 0) filters.push({ label: "Work Order", value: selectedWorkOrder.join(", ") });
    return filters;
  };

  const handlePreview = () => { setShowPreview(true); setIsWorkOrderOpen(false); setIsClientOpen(false); };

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
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight;
      }

      pdf.save(`Order-Status-Report-${reportDate}.pdf`);
    } catch (error) {
      console.error("PDF generation failed:", error);
    }
  };

  const renderRaCell = (value) => toFixedThree(value);

  const generateReportHTML = () => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Status Report</title>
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
    table { width: 100%; border-collapse: collapse; min-width: 1200px; background: white; font-size: 12px; }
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
    <h1 class="report-title">ORDER STATUS REPORT</h1>
    <p class="report-subtitle">Bellary Infrastructure Pvt Ltd</p>
  </div>
  <div class="project-info">
    ${getActiveFilters().map(f => `<div class="info-row"><span class="info-label">${f.label}:</span><span class="info-value">${f.value}</span></div>`).join("")}
    <div class="info-row"><span class="info-label">Name of Work:</span><span class="info-value">${nameOfWork || "Order Status for Steel Structures"}</span></div>
    <div class="info-row"><span class="info-label">Date:</span><span class="info-value">${reportDate}</span></div>
  </div>
  <div class="table-container">
    <table>
      <thead>
        <tr>
          <th>SL.NO</th>
          <th>Service Code</th>
          <th>Service Description</th>
          <th>UOM</th>
          <th>Work Order Qty</th>
          ${raNumbers.map(ra => `<th>${ra}</th>`).join("")}
          <th>Total Completion Qty</th>
          <th>Balance Quantity</th>
        </tr>
      </thead>
      <tbody>
        ${orderStatusData.length > 0 ? orderStatusData.map(row => `
          <tr>
            <td>${row.serNo || "-"}</td>
            <td>${row.serviceCode || "-"}</td>
            <td>${row.serviceDesc || "-"}</td>
            <td>${row.uom || "-"}</td>
            <td>${toFixedThree(row.qty)}</td>
            ${raNumbers.map(ra => `<td>${toFixedThree(row.raValues?.[ra] || 0)}</td>`).join("")}
            <td>${toFixedThree(row.totalCompletionQty)}</td>
            <td>${toFixedThree(row.balanceQty)}</td>
          </tr>`).join("") + 
          `<tr style="background-color: white; font-weight: bold; border-top: 3px solid #0ea5e9;">
            <td colspan="4" style="text-align: right; padding: 15px; font-size: 14px;">TOTAL:</td>
            <td style="padding: 15px; font-size: 14px; color: #0ea5e9;">${toFixedThree(orderStatusTotals.workOrderQtyTotal)}</td>
            ${raNumbers.map(ra => {
              const sum = orderStatusData.reduce((s, r) => s + (r.raValues?.[ra] || 0), 0);
              return `<td style="padding: 15px; font-size: 14px; color: #0ea5e9;">${toFixedThree(sum)}</td>`;
            }).join("")}
            <td style="padding: 15px; font-size: 14px; color: #0ea5e9;">${toFixedThree(orderStatusTotals.totalCompletionQtyTotal)}</td>
            <td style="padding: 15px; font-size: 14px; color: #0ea5e9;">${toFixedThree(orderStatusTotals.balanceQtyTotal)}</td>
          </tr>` : `
          <tr><td colspan="${5 + raNumbers.length}" style="text-align: center; padding: 40px; color: #6b7280;">No data available</td></tr>`}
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
      <div style={{ position: "relative", background: "white", padding: "20px", borderRadius: "8px", maxHeight: "90vh", overflow: "auto" }}>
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
      type === "client" ? setIsClientOpen(prev => !prev) : setIsWorkOrderOpen(prev => !prev);
    } else if (e.key === "Escape") {
      e.preventDefault();
      type === "client" ? setIsClientOpen(false) : setIsWorkOrderOpen(false);
    }
  };

  return (
    <div className="material_rose_tiger_lition">
      <div className="material_rose_deer_lition">
        <div className="material_rose_panther_lition">
          <button className="material_rose_fox_lition" onClick={onBack}>
            <ArrowLeft size={20} style={{ color: "#fff" }} />
            <span>Back to Reports</span>
          </button>
          <div className="material_rose_bear_lition">
            <div className="material_rose_wolf_lition"><VscListUnordered /></div>
            <h2>Order Status</h2>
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
                  onClick={() => !loading && selectedClient && setIsWorkOrderOpen(prev => !prev)}
                  onKeyDown={(e) => handleDropdownKeyDown(e, "workOrder")}
                  tabIndex={0}
                  style={{ cursor: loading || !selectedClient ? "not-allowed" : "pointer", opacity: !selectedClient ? 0.6 : 1 }}
                >
                  {selectedWorkOrder.length === 0 ? "Choose work order..." : `${selectedWorkOrder.length} selected`}
                  <ChevronDown className="material_rose_snake_lition" />
                </div>
                {isWorkOrderOpen && !loading && selectedClient && (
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

            <div className="material_rose_crocodile_lition">
              <button className="material_rose_rhino_lition" onClick={handleShowTable} disabled={!selectedWorkOrder.length || !selectedClient || loading}>
                <Search size={14} /> Search
              </button>
              {showTable && <button className="material_rose_hippo_lition" onClick={handleClearSearch}><X size={14} /> Clear</button>}
              {showTable && orderStatusData.length > 0 && <button className="material_rose_kangaroo_lition" onClick={handlePreview}><Eye size={14} /> Preview</button>}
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
                <div className="material_rose_octopus_lition"><div className="material_rose_jellyfish_lition"></div><span>Loading data...</span></div>
              ) : (
                <>
                  <div className="material_rose_kangaroo_lition_table">
                    <table className="material_rose_koala_lition_table">
                      <thead>
                        <tr>
                          <th>SL.NO</th>
                          <th>Service Code</th>
                          <th>Service Description</th>
                          <th>UOM</th>
                          <th>Work Order Qty</th>
                          {raNumbers.map(ra => <th key={ra}>{ra}</th>)}
                          <th>Total Completion Qty</th>
                          <th>Balance Quantity</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orderStatusData.length > 0 ? (
                          <>
                            {orderStatusData.map((row, i) => (
                              <tr key={i}>
                                <td>{row.serNo || "-"}</td>
                                <td>{row.serviceCode || "-"}</td>
                                <td>{row.serviceDesc || "-"}</td>
                                <td>{row.uom || "-"}</td>
                                <td>{toFixedThree(row.qty)}</td>
                                {raNumbers.map(ra => (
                                  <td key={ra}>{renderRaCell(row.raValues?.[ra] || 0)}</td>
                                ))}
                                <td>{toFixedThree(row.totalCompletionQty)}</td>
                                <td>{toFixedThree(row.balanceQty)}</td>
                              </tr>
                            ))}
                            <tr className="material_rose_total_lition">
                              <td colSpan="4"><strong>TOTAL</strong></td>
                              <td><strong>{toFixedThree(orderStatusTotals.workOrderQtyTotal)}</strong></td>
                              {raNumbers.map(ra => {
                                const sum = orderStatusData.reduce((s, r) => s + (r.raValues?.[ra] || 0), 0);
                                return <td key={ra}><strong>{toFixedThree(sum)}</strong></td>;
                              })}
                              <td><strong>{toFixedThree(orderStatusTotals.totalCompletionQtyTotal)}</strong></td>
                              <td><strong>{toFixedThree(orderStatusTotals.balanceQtyTotal)}</strong></td>
                            </tr>
                          </>
                        ) : (
                          <tr><td colSpan={5 + raNumbers.length} className="material_rose_panda_lition"><div className="material_rose_flamingo_lition"><span>No data available. Check backend or filters.</span></div></td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  {orderStatusData.length > 0 && (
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

export default ReportTemplateOrderStatusReport;