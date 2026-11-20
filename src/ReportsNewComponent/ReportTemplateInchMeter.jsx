// src/ReportsNewComponent/ReportTemplateInchMeterOriginal.js
import { useState, useEffect } from "react";
import { Calendar, Filter, Eye, Download } from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import "../ReportsNewComponent/Reportemplatethree.css"; 
 
import { ChevronDown, Search, X, ArrowLeft,} from "lucide-react";
import { VscReport } from "react-icons/vsc";
import API_NATURAL from "../config/api";
 
 

const API_NATURAL = {
  API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL: `${API_NATURAL.MAIN_API}/api/V2.0`,
};

const ReportTemplateInchMeterOriginal = ({
  clientName,
  workOrder,
  department,
  serviceDescription,
  raNo,
  orderId,
  dataModule,
  onBack,
}) => {
  const [loading, setLoading] = useState(false);
  const [inchMeterData, setInchMeterData] = useState([]);
  const [nestedGroupedInchMeterData, setNestedGroupedInchMeterData] = useState({});
  const [showPreview, setShowPreview] = useState(false);
  const [nameOfWork, setNameOfWork] = useState("");
  const [reportDate, setReportDate] = useState(new Date().toISOString().split("T")[0]);

  // Hi gouse: Fetch inch meter data from inch_meter_fab_module with corrected data handling
  const fetchInchMeterData = async () => {
    try {
      setLoading(true);
      const inchMeterEntries = [];
      const nestedGroupedData = {};

      try {
        const decodedWorkOrder = workOrder; // Work order is already decoded in ReportProductionResult
        const response = await axios.get(
          `${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getInchMeterEntriesByWorkOrderAndRaNoreport/details`,
          {
            params: { workOrder: decodedWorkOrder, raNo },
          }
        );
        if (Array.isArray(response.data)) {
          // Hi gouse: Use each_mark_length and total_mark_length directly from API response
          const groupedByDrawingMark = response.data.reduce((acc, entry) => {
            const key = `${entry.drawing_no || "-"}_${entry.mark_no || "-"}`;
            if (!acc[key]) {
              acc[key] = {
                drawingNo: entry.drawing_no || "-",
                markNo: entry.mark_no || "-",
                // Hi gouse: Parse each_mark_length as float
                eachMarkLength: parseFloat(entry.each_mark_length) || 0,
                // Hi gouse: Parse mark_qty as number
                markQty: Number(entry.mark_qty) || 1,
                // Hi gouse: Use total_mark_length from API or calculate if missing
                totalMarkLength: parseFloat(entry.total_mark_length) || (parseFloat(entry.each_mark_length) * Number(entry.mark_qty)) || 0,
                remarks: entry.remarks || "",
                workOrder: decodedWorkOrder,
                raNo: entry.ra_no,
                entries: [],
              };
            }
            acc[key].entries.push(entry);
            return acc;
          }, {});

          // Hi gouse: Prepare table data using API-provided values
          const workOrderData = Object.values(groupedByDrawingMark).map((group, index) => ({
            slNo: index + 1,
            drawingNo: group.drawingNo,
            markNo: group.markNo,
            eachMarkLength: group.eachMarkLength,
            markQty: group.markQty,
            totalMarkLength: group.totalMarkLength,
            remarks: group.remarks,
            workOrder: group.workOrder,
            raNo: group.raNo,
          }));

          if (!nestedGroupedData[decodedWorkOrder]) {
            nestedGroupedData[decodedWorkOrder] = {};
          }
          workOrderData.forEach((item) => {
            const drawingMarkKey = `${item.drawingNo}_${item.markNo}`;
            if (!nestedGroupedData[decodedWorkOrder][drawingMarkKey]) {
              nestedGroupedData[decodedWorkOrder][drawingMarkKey] = {
                drawingNo: item.drawingNo,
                markNo: item.markNo,
                eachMarkLength: item.eachMarkLength,
                data: [],
              };
            }
            nestedGroupedData[decodedWorkOrder][drawingMarkKey].data.push(item);
          });
          inchMeterEntries.push(...workOrderData);
        }
      } catch (error) {
        console.error(`Error fetching inch meter data for work order ${workOrder} and RA ${raNo}:`, error);
        toast.error(`Failed to fetch data for work order ${workOrder} and RA ${raNo}`);
      }

      setInchMeterData(inchMeterEntries);
      setNestedGroupedInchMeterData(nestedGroupedData);

      if (inchMeterEntries.length > 0) {
        toast.success(`Loaded ${inchMeterEntries.length} records`);
      } else {
        toast.warning("No data found for the selected work order and RA number");
      }
    } catch (error) {
      console.error("Error fetching inch meter data:", error);
      toast.error("Failed to fetch inch meter data");
      setInchMeterData([]);
      setNestedGroupedInchMeterData({});
    } finally {
      setLoading(false);
    }
  };

  // Hi gouse: Fetch data on component mount based on props
  useEffect(() => {
    if (workOrder && raNo) {
      fetchInchMeterData();
    }
  }, [workOrder, raNo]);

  // Hi gouse: Get active filters to display selected options
  const getActiveFilters = () => {
    const filters = [];
    if (clientName) filters.push({ label: "Client Name", value: clientName });
    if (workOrder) filters.push({ label: "Work Order", value: workOrder });
    if (department) filters.push({ label: "Department", value: department });
    if (serviceDescription) filters.push({ label: "Service Description", value: serviceDescription });
    if (raNo) filters.push({ label: "RA No", value: raNo });
    return filters;
  };

  // Hi gouse: Handle preview button click
  const handlePreview = () => {
    setShowPreview(true);
  };

  // Hi gouse: Handle download functionality
  const handleDownload = () => {
    const htmlContent = generateReportHTML();
    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Billing-Report-Inch-Meter-${reportDate}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Report downloaded successfully!");
  };

  // Hi gouse: Generate HTML for download with corrected number formatting
  const generateReportHTML = () => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Billing Report Inch Meter</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: white; color: #000; }
        .report-header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #0ea5e9; padding-bottom: 20px; }
        .report-title { font-size: 28px; font-weight: 800; color: #1f2937; margin: 0 0 10px 0; text-transform: uppercase; }
        .report-subtitle { font-size: 18px; color: #6b7280; margin: 0; font-weight: 600; }
        .project-info { margin-bottom: 30px; background: #f9fafb; padding: 20px; border-radius: 8px; border: 2px solid #e5e7eb; }
        .info-row { display: flex; margin-bottom: 12px; align-items: center; font-size: 14px; }
        .info-label { font-weight: 700; color: #1f2937; min-width: 180px; text-transform: uppercase; font-size: 13px; }
        .info-value { color: #374151; font-weight: 600; flex: 1; }
        .table-container { overflow-x: auto; margin-bottom: 30px; border-radius: 8px; border: 2px solid #e5e7eb; }
        table { width: 100%; border-collapse: collapse; min-width: 800px; background: white; font-size: 12px; }
        th { background: linear-gradient(135deg, #1f2937, #111827); color: white; padding: 12px 8px; text-align: center; border: 1px solid #374151; font-weight: 600; font-size: 11px; text-transform: uppercase; }
        td { padding: 10px 8px; border: 1px solid #e5e7eb; font-size: 11px; text-align: center; font-weight: 500; }
        tbody tr:nth-child(even) { background: #f9fafb; }
        tbody tr:hover { background: #f3f4f6; }
        .signature-section { text-align: center; margin-top: 50px; border-top: 3px solid #0ea5e9; padding-top: 30px; }
        .company-name { font-size: 18px; font-weight: 700; color: #1f2937; margin-bottom: 40px; text-transform: uppercase; }
        .signature-line { margin: 40px auto 10px auto; border-bottom: 2px solid #1f2937; width: 200px; }
        .signature-text { font-size: 14px; color: #6b7280; font-style: italic; font-weight: 500; }
    </style>
</head>
<body>
    <div class="report-header">
        <h1 class="report-title">BILLING REPORT INCH METER</h1>
        <p class="report-subtitle">Bellary Infrastructure Pvt Ltd</p>
    </div>
    <div class="project-info">
        ${clientName ? `<div class="info-row"><span class="info-label">Client Name:</span><span class="info-value">${clientName}</span></div>` : ""}
        <div class="info-row">
            <span class="info-label">Service Description:</span>
            <span class="info-value">${serviceDescription || "Not Selected"}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Name of Work:</span>
            <span class="info-value">${nameOfWork || "Fabrication and Inch Meter of Steel Structures"}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Department:</span>
            <span class="info-value">${department || "Not Selected"}</span>
        </div>
        <div class="info-row">
            <span class="info-label">RA NO:</span>
            <span class="info-value">${raNo || "Not Selected"}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Work Order & Date:</span>
            <span class="info-value">${workOrder} Dt. ${reportDate}</span>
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
    `;
  };

  // Hi gouse: Generate table body HTML for download with corrected number formatting
  const generateTableBodyHTML = () => {
    if (Object.keys(nestedGroupedInchMeterData).length === 0) {
      return `<tr><td colspan="6" style="text-align: center; padding: 40px; color: #6b7280;">No data available</td></tr>`;
    }

    let html = "";
    const workOrders = Object.keys(nestedGroupedInchMeterData);
    workOrders.forEach((workOrder) => {
      const workOrderGroups = nestedGroupedInchMeterData[workOrder];
      const drawingMarkKeys = Object.keys(workOrderGroups);
      drawingMarkKeys.forEach((drawingMarkKey) => {
        const groupData = workOrderGroups[drawingMarkKey].data;
        if (groupData.length > 0) {
          const item = groupData[0];
          // Hi gouse: Format numbers to preserve exact API values, removing trailing zeros
          const eachMarkLength = Number(item.eachMarkLength).toFixed(3).replace(/\.?0+$/, "");
          const totalMarkLength = Number(item.totalMarkLength).toFixed(3).replace(/\.?0+$/, "");
          html += `
            <tr>
                <td>${item.drawingNo}</td>
                <td>${item.markNo}</td>
                <td>${eachMarkLength}</td>
                <td>${item.markQty}</td>
                <td>${totalMarkLength}</td>
                <td>${item.remarks}</td>
            </tr>
          `;
        }
      });
    });

    if (Object.keys(nestedGroupedInchMeterData).length > 0) {
      const grandTotal = calculateGrandTotal();
      // Hi gouse: Format grand total to preserve exact value
      const formattedGrandTotal = Number(grandTotal).toFixed(3).replace(/\.?0+$/, "");
      html += `
        <tr style="background-color: white; font-weight: bold; border-top: 3px solid #0ea5e9;">
            <td colspan="4" style="text-align: right; padding: 15px; font-size: 14px; font-weight: bold;">TOTAL:</td>
            <td style="padding: 15px; font-size: 14px; font-weight: bold; color: #0ea5e9;">${formattedGrandTotal}</td>
            <td style="padding: 15px;"></td>
        </tr>
      `;
    }

    return html;
  };

  // Hi gouse: Calculate grand total for Total Mark Length with corrected number handling
  const calculateGrandTotal = () => {
    let grandTotal = 0;
    const workOrders = Object.keys(nestedGroupedInchMeterData);
    workOrders.forEach((workOrder) => {
      const workOrderGroups = nestedGroupedInchMeterData[workOrder];
      const drawingMarkKeys = Object.keys(workOrderGroups);
      drawingMarkKeys.forEach((drawingMarkKey) => {
        const groupData = workOrderGroups[drawingMarkKey].data;
        groupData.forEach((item) => {
          // Hi gouse: Use parseFloat to ensure precision
          grandTotal += parseFloat(item.totalMarkLength) || 0;
        });
      });
    });
    return grandTotal;
  };

  // Hi gouse: Render table body for the UI with corrected number formatting
  const renderGroupedTableBody = () => {
    if (Object.keys(nestedGroupedInchMeterData).length === 0) {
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
    const workOrders = Object.keys(nestedGroupedInchMeterData);
    workOrders.forEach((workOrder) => {
      const workOrderGroups = nestedGroupedInchMeterData[workOrder];
      const drawingMarkKeys = Object.keys(workOrderGroups);
      drawingMarkKeys.forEach((drawingMarkKey) => {
        const groupData = workOrderGroups[drawingMarkKey].data;
        if (groupData.length > 0) {
          const item = groupData[0];
          // Hi gouse: Format numbers to preserve exact API values, removing trailing zeros
          const eachMarkLength = Number(item.eachMarkLength).toFixed(3).replace(/\.?0+$/, "");
          const totalMarkLength = Number(item.totalMarkLength).toFixed(3).replace(/\.?0+$/, "");
          rows.push(
            <tr key={`${workOrder}-${drawingMarkKey}`}>
              <td>{item.drawingNo}</td>
              <td>{item.markNo}</td>
              <td>{eachMarkLength}</td>
              <td>{item.markQty}</td>
              <td>{totalMarkLength}</td>
              <td>{item.remarks}</td>
            </tr>
          );
        }
      });
    });

    if (Object.keys(nestedGroupedInchMeterData).length > 0) {
      const grandTotal = calculateGrandTotal();
      // Hi gouse: Format grand total to preserve exact value
      const formattedGrandTotal = Number(grandTotal).toFixed(3).replace(/\.?0+$/, "");
      rows.push(
        <tr
          key="grand-total"
          style={{ backgroundColor: "white", fontWeight: "bold", borderTop: "3px solid #0ea5e9" }}
        >
          <td colSpan="4" style={{ textAlign: "right", padding: "15px", fontSize: "14px", fontWeight: "bold" }}>
            TOTAL:
          </td>
          <td style={{ padding: "15px", fontSize: "14px", fontWeight: "bold", color: "#0ea5e9" }}>
            {formattedGrandTotal}
          </td>
          <td style={{ padding: "15px" }}></td>
        </tr>
      );
    }

    return rows;
  };

  // Hi gouse: Preview modal component with corrected number formatting
  const PreviewModal = () => (
    <div className="measurement-preview-modal-overlay">
      <div className="measurement-preview-modal-content">
        <div className="measurement-preview-modal-header">
          <h3 className="measurement-preview-modal-title">Billing Report Inch Meter - Preview</h3>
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
            <h1 className="measurement-preview-report-title">BILLING REPORT INCH METER</h1>
            <p className="measurement-preview-report-subtitle">Bellary Infrastructure Pvt Ltd</p>
          </div>
          <div className="measurement-preview-project-info">
            {clientName && (
              <div className="measurement-preview-info-row">
                <span className="measurement-preview-info-label">Client Name:</span>
                <span className="measurement-preview-info-value">{clientName}</span>
              </div>
            )}
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">Service Description:</span>
              <span className="measurement-preview-info-value">{serviceDescription || "Not Selected"}</span>
            </div>
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">Name of Work:</span>
              <span className="measurement-preview-info-value">
                {nameOfWork || "Fabrication and Inch Meter of Steel Structures"}
              </span>
            </div>
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">Department:</span>
              <span className="measurement-preview-info-value">{department || "Not Selected"}</span>
            </div>
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">RA NO:</span>
              <span className="measurement-preview-info-value">{raNo || "Not Selected"}</span>
            </div>
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">Work Order & Date:</span>
              <span className="measurement-preview-info-value">${workOrder} Dt. ${reportDate}</span>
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
  );

  return (
    <div className="measurement-reports-container">
      <div className="measurement-report-detail-view">
        <div className="measurement-report-detail-header">
          <button className="measurement-back-button" onClick={onBack}>
            <ArrowLeft size={16} />
            <span>Back to Reports</span>
          </button>
          <div className="measurement-report-detail-title">
            <div className="measurement-report-icon red">
              <VscReport />
            </div>
            <h2>Inch Meter Report</h2>
          </div>
        </div>
        <div className="measurement-detail-section">
          {/* Hi gouse: Display active filters with Preview button */}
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
              <button className="measurement-preview-btn" onClick={handlePreview}>
                <Eye size={12} />
                Preview
              </button>
            </div>
          </div>
          <div className="measurement-table-section">
            {loading ? (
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
                        <th>Each Mark Length</th>
                        <th>Mark Qty</th>
                        <th>Total Mark Length</th>
                        <th>Remarks</th>
                      </tr>
                    </thead>
                    <tbody>{renderGroupedTableBody()}</tbody>
                  </table>
                </div>
                {Object.keys(nestedGroupedInchMeterData).length > 0 && (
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
        </div>
      </div>
      <ToastContainer />
      {showPreview && <PreviewModal />}
    </div>
  );
};

export default ReportTemplateInchMeterOriginal;