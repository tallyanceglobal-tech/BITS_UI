// src/ReportsNewComponent/ReportTemplateInchMeterAlignmentOriginal.js
import { useState, useEffect } from "react";
import { Calendar, Eye, Download, Printer } from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { ArrowLeft } from "lucide-react";
import { VscReport } from "react-icons/vsc";
import "../ReportsNewComponent/Reportemplatethree.css"; 
import API_CONFIG from "../config/api"


const API_NATURAL = {
  API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL: `${API_CONFIG.MAIN_API}/api/V2.0`,
};

 
const ReportTemplateInchMeterAlignmentOriginal = ({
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

  // Hi me: Fetch inch meter alignment data from inch_meter_alignment_module
  const fetchInchMeterData = async () => {
    try {
      setLoading(true);
      const inchMeterEntries = [];
      const nestedGroupedData = {};

      try {
        const response = await axios.get(
          `${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/searchInchMeterAlignmentModules/details`,
          {
            params: { workOrder, raNo },
          }
        );
        if (Array.isArray(response.data)) {
          // Hi me: Group data by drawing_no and mark_no, summing total_volume for each_mark_length
          const groupedByDrawingMark = response.data.reduce((acc, entry) => {
            const key = `${entry.drawingNo || "-"}_${entry.markNo || "-"}`;
            if (!acc[key]) {
              acc[key] = {
                drawingNo: entry.drawingNo || "-",
                markNo: entry.markNo || "-",
                eachMarkLength: 0,
                markQty: Number(entry.markQty) || 1,
                totalMarkLength: 0,
                remarks: entry.remarks || "",
                workOrder: workOrder,
                raNo: entry.raNo,
                entries: [],
              };
            }
            acc[key].eachMarkLength += parseFloat(entry.totalVolume) || 0;
            acc[key].entries.push(entry);
            return acc;
          }, {});

          // Hi me: Calculate total_mark_length after summing each_mark_length
          Object.values(groupedByDrawingMark).forEach((group) => {
            group.totalMarkLength = group.eachMarkLength * group.markQty;
          });

          // Hi me: Prepare table data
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

          if (!nestedGroupedData[workOrder]) {
            nestedGroupedData[workOrder] = {};
          }
          workOrderData.forEach((item) => {
            const drawingMarkKey = `${item.drawingNo}_${item.markNo}`;
            if (!nestedGroupedData[workOrder][drawingMarkKey]) {
              nestedGroupedData[workOrder][drawingMarkKey] = {
                drawingNo: item.drawingNo,
                markNo: item.markNo,
                eachMarkLength: item.eachMarkLength,
                data: [],
              };
            }
            nestedGroupedData[workOrder][drawingMarkKey].data.push(item);
          });
          inchMeterEntries.push(...workOrderData);
        }
      } catch (error) {
        console.error(`Error fetching inch meter alignment data for work order ${workOrder} and RA ${raNo}:`, error);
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
      console.error("Error fetching inch meter alignment data:", error);
      toast.error("Failed to fetch inch meter alignment data");
      setInchMeterData([]);
      setNestedGroupedInchMeterData({});
    } finally {
      setLoading(false);
    }
  };

  // Hi me: Fetch data on component mount based on props
  useEffect(() => {
    if (workOrder && raNo) {
      fetchInchMeterData();
    }
  }, [workOrder, raNo]);

  // Hi me: Get active filters to display selected options
  const getActiveFilters = () => {
    const filters = [];
    if (clientName) filters.push({ label: "Client Name", value: clientName });
    if (workOrder) filters.push({ label: "Work Order", value: workOrder });
    if (department) filters.push({ label: "Department", value: department });
    if (serviceDescription) filters.push({ label: "Service Description", value: serviceDescription });
    if (raNo) filters.push({ label: "RA No", value: raNo });
    return filters;
  };

  // Hi me: Handle preview button click
  const handlePreview = () => {
    setShowPreview(true);
  };

  // Hi me: Handle download functionality
  const handleDownload = () => {
    const htmlContent = generateReportHTML();
    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Billing-Report-Inch-Meter-Alignment-${reportDate}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Report downloaded successfully!");
  };

  // Hi me: Handle print functionality to open print dialog with exact preview design
  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    printWindow.document.write(generateReportHTML());
    printWindow.document.close();
    printWindow.focus();
    // Ensure print dialog opens immediately
    printWindow.addEventListener("load", () => {
      printWindow.print();
      // Close the window after printing (user can cancel print dialog)
      printWindow.addEventListener("afterprint", () => {
        printWindow.close();
      });
    });
    toast.success("Opening print dialog...");
  };

  // Hi me: Generate HTML for download and print with provided CSS classes
  const generateReportHTML = () => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Billing Report Inch Meter Alignment</title>
    <style>
        body { 
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; 
            margin: 40px; 
            background: #ffffff; 
            color: #1f2937; 
            line-height: 1.6; 
        }
        .measurement-preview-report-header { 
            text-align: center; 
            margin-bottom: 1rem; 
            border-bottom: 2px solid #0ea5e9; 
            padding-bottom: 1rem; 
        }
        .measurement-preview-report-title { 
            font-size: 1.3rem; 
            font-weight: 800; 
            color: #1f2937; 
            margin: 0 0 0.25rem 0; 
            text-transform: uppercase; 
            letter-spacing: 1px; 
        }
        .measurement-preview-report-subtitle { 
            font-size: 0.9rem; 
            color: #6b7280; 
            margin: 0; 
            font-weight: 600; 
        }
        .measurement-preview-project-info { 
            margin-bottom: 1rem; 
            background: #f9fafb; 
            padding: 1rem; 
            border-radius: 8px; 
            border: 1px solid #e5e7eb; 
        }
        .measurement-preview-info-row { 
            display: flex; 
            margin-bottom: 0.5rem; 
            align-items: center; 
            font-size: 0.8rem; 
        }
        .measurement-preview-info-row:last-child { 
            margin-bottom: 0; 
        }
        .measurement-preview-info-label { 
            font-weight: 700; 
            color: #1f2937; 
            min-width: 120px; 
            text-transform: uppercase; 
            letter-spacing: 0.5px; 
            font-size: 0.75rem; 
        }
        .measurement-preview-info-value { 
            color: #374151; 
            font-weight: 600; 
            flex: 1; 
        }
        .measurement-preview-table-container { 
            overflow-x: auto; 
            margin-bottom: 1rem; 
            border-radius: 8px; 
            border: 1px solid #e5e7eb; 
        }
        .measurement-preview-table { 
            width: 100%; 
            border-collapse: collapse; 
            min-width: 1200px; 
            background: white; 
            font-size: 0.7rem; 
        }
        .measurement-preview-table th { 
            background: linear-gradient(135deg, #1f2937, #111827); 
            color: white; 
            padding: 0.5rem 0.25rem; 
            text-align: center; 
            border: 1px solid #374151; 
            font-weight: 600; 
            font-size: 0.65rem; 
            text-transform: uppercase; 
            letter-spacing: 0.5px; 
        }
        .measurement-preview-table td { 
            padding: 0.4rem 0.25rem; 
            border: 1px solid #e5e7eb; 
            font-size: 0.65rem; 
            text-align: center; 
            white-space: nowrap; 
            font-weight: 500; 
        }
        .measurement-preview-table tbody tr:nth-child(even) { 
            background: #f9fafb; 
        }
        .measurement-total-row { 
            background: linear-gradient(135deg, #0ea5e9, #0284c7) !important; 
            font-weight: 700 !important; 
            border-top: 3px solid #0ea5e9; 
            color: white !important; 
        }
        .measurement-total-row td { 
            font-weight: 700; 
            color: white !important; 
            border-bottom: 3px solid #0ea5e9; 
            background: linear-gradient(135deg, #0ea5e9, #0284c7) !important; 
        }
        .measurement-preview-signature { 
            text-align: center; 
            margin-top: 2rem; 
            border-top: 2px solid #0ea5e9; 
            padding-top: 1rem; 
        }
        .measurement-preview-signature-company { 
            font-size: 1rem; 
            font-weight: 700; 
            color: #1f2937; 
            margin-bottom: 2rem; 
            text-transform: uppercase; 
            letter-spacing: 1px; 
        }
        .measurement-preview-signature-line { 
            margin: 2rem auto 0.5rem auto; 
            border-bottom: 1px solid #1f2937; 
            width: 150px; 
        }
        .measurement-preview-signature-text { 
            font-size: 0.8rem; 
            color: #6b7280; 
            font-style: italic; 
            font-weight: 500; 
        }
        @media print {
            body { 
                margin: 0; 
                padding: 0;
                background: #ffffff;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
            .measurement-preview-table { 
                font-size: 10px; 
            }
            .measurement-preview-table th, 
            .measurement-preview-table td { 
                padding: 0.5rem 0.25rem; 
                font-size: 10px; 
            }
            .measurement-total-row, 
            .measurement-total-row td { 
                background: linear-gradient(135deg, #0ea5e9, #0284c7) !important; 
                color: white !important; 
            }
            .measurement-preview-table th { 
                background: linear-gradient(135deg, #1f2937, #111827) !important; 
                color: white !important; 
            }
        }
    </style>
</head>
<body>
    <div class="measurement-preview-report-header">
        <h1 class="measurement-preview-report-title">BILLING REPORT INCH METER ALIGNMENT</h1>
        <p class="measurement-preview-report-subtitle">Bellary Infrastructure Pvt Ltd</p>
    </div>
    <div class="measurement-preview-project-info">
        ${clientName ? `<div class="measurement-preview-info-row"><span class="measurement-preview-info-label">Client Name:</span><span class="measurement-preview-info-value">${clientName}</span></div>` : ""}
        <div class="measurement-preview-info-row">
            <span class="measurement-preview-info-label">Service Description:</span>
            <span class="measurement-preview-info-value">${serviceDescription || "Not Selected"}</span>
        </div>
        <div class="measurement-preview-info-row">
            <span class="measurement-preview-info-label">Name of Work:</span>
            <span class="measurement-preview-info-value">${nameOfWork || "Alignment and Inch Meter of Steel Structures"}</span>
        </div>
        <div class="measurement-preview-info-row">
            <span class="measurement-preview-info-label">Department:</span>
            <span class="measurement-preview-info-value">${department || "Not Selected"}</span>
        </div>
        <div class="measurement-preview-info-row">
            <span class="measurement-preview-info-label">RA NO:</span>
            <span class="measurement-preview-info-value">${raNo || "Not Selected"}</span>
        </div>
        <div class="measurement-preview-info-row">
            <span class="measurement-preview-info-label">Work Order & Date:</span>
            <span class="measurement-preview-info-value">${workOrder} Dt. ${reportDate}</span>
        </div>
    </div>
    <div class="measurement-preview-table-container">
        <table class="measurement-preview-table">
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
    <div class="measurement-preview-signature">
        <div class="measurement-preview-signature-company">For Bellary Infrastructure Pvt Ltd</div>
        <div class="measurement-preview-signature-line"></div>
        <div class="measurement-preview-signature-text">Authorized Signature</div>
    </div>
</body>
</html>
    `;
  };

  // Hi me: Generate table body HTML for download with corrected number formatting
  const generateTableBodyHTML = () => {
    if (Object.keys(nestedGroupedInchMeterData).length === 0) {
      return `<tr><td colspan="6" class="measurement-no-data"><div class="measurement-no-data-content"><svg class="measurement-no-data-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2h12a2 2 0 012 2v16a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2zm6 2a8 8 0 100 16 8 8 0 000-16zm0 12a4 4 0 110-8 4 4 0 010 8zm-4-4h8"/></svg><span>No data available</span></div></td></tr>`;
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
      const formattedGrandTotal = Number(grandTotal).toFixed(3).replace(/\.?0+$/, "");
      html += `
        <tr class="measurement-total-row">
            <td colspan="4" style="text-align: right; padding: 0.4rem 0.25rem;">TOTAL:</td>
            <td>${formattedGrandTotal}</td>
            <td></td>
        </tr>
      `;
    }

    return html;
  };

  // Hi me: Calculate grand total for Total Mark Length with corrected number handling
  const calculateGrandTotal = () => {
    let grandTotal = 0;
    const workOrders = Object.keys(nestedGroupedInchMeterData);
    workOrders.forEach((workOrder) => {
      const workOrderGroups = nestedGroupedInchMeterData[workOrder];
      const drawingMarkKeys = Object.keys(workOrderGroups);
      drawingMarkKeys.forEach((drawingMarkKey) => {
        const groupData = workOrderGroups[drawingMarkKey].data;
        groupData.forEach((item) => {
          grandTotal += parseFloat(item.totalMarkLength) || 0;
        });
      });
    });
    return grandTotal;
  };

  // Hi me: Render table body for the UI with corrected number formatting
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
          const eachMarkLength = Number(item.eachMarkLength).toFixed(3).replace(/\.?0+$/, "");
          const totalMarkLength = Number(item.totalMarkLength).toFixed(3).replace(/\.?0+$/, "");
          rows.push(
            <tr key={`${item.workOrder}_${item.drawingNo}_${item.markNo}`}>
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

    if (rows.length > 0) {
      const grandTotal = calculateGrandTotal();
      const formattedGrandTotal = Number(grandTotal).toFixed(3).replace(/\.?0+$/, "");
      rows.push(
        <tr key="grand-total" className="measurement-total-row">
          <td colSpan="4" style={{ textAlign: "right", padding: "0.4rem 0.25rem" }}>
            TOTAL:
          </td>
          <td>{formattedGrandTotal}</td>
          <td></td>
        </tr>
      );
    }

    return rows;
  };

  return (
    <div className="measurement-reports-container">
      <ToastContainer />
      {loading && (
        <div className="measurement-loading">
          <div className="measurement-loading-spinner"></div>
          <span>Loading...</span>
        </div>
      )}

      {/* Hi me: Filters section showing selected options */}
      <div className="measurement-report-detail-view">
        <div className="measurement-report-detail-header">
          <button className="measurement-back-button" onClick={onBack}>
            <ArrowLeft size={16} />
            Back
          </button>
          <div className="measurement-report-detail-title">
            <VscReport className="measurement-report-icon" />
            <h2>BILLING REPORT INCH METER ALIGNMENT</h2>
          </div>
        </div>
        <div className="measurement-detail-section">
          <div className="measurement-filter-section">
            <div className="measurement-active-filters">
              <div className="measurement-filters-header">
                
                <span>Active Filters</span>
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
            <div className="measurement-button-group">
              <div className="measurement-input-group">
                <label className="measurement-work-order-group">Name of Work</label>
                <input
                  type="text"
                  value={nameOfWork}
                  onChange={(e) => setNameOfWork(e.target.value)}
                  placeholder="Enter name of work"
                  className="measurement-text-input"
                />
              </div>
              <div className="measurement-input-group">
                <label className="measurement-work-order-group">Report Date</label>
                <input
                  type="date"
                  value={reportDate}
                  onChange={(e) => setReportDate(e.target.value)}
                  className="measurement-date-input"
                />
              </div>
              <button className="measurement-preview-btn" onClick={handlePreview}>
                <Eye size={16} />
                Preview
              </button>
              <button className="measurement-search-btn" onClick={handleDownload}>
                <Download size={16} />
                Download
              </button>
            </div>
          </div>
          <div className="measurement-table-section">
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
          </div>
        </div>
      </div>

      {/* Hi me: Preview popup */}
      {showPreview && (
        <div className="measurement-preview-modal-overlay">
          <div className="measurement-preview-modal-content">
            <div className="measurement-preview-modal-header">
              <h2 className="measurement-preview-modal-title">BILLING REPORT INCH METER ALIGNMENT</h2>
              <div style={{ display: "flex", gap: "10px" }}>
                <button className="measurement-preview-download-btn" onClick={handlePrint}>
                  <Printer size={16} />
                  Print
                </button>
                <button className="measurement-preview-close-btn" onClick={() => setShowPreview(false)}>
                  ×
                </button>
              </div>
            </div>
            <div className="measurement-preview-content" dangerouslySetInnerHTML={{ __html: generateReportHTML() }} />
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportTemplateInchMeterAlignmentOriginal;