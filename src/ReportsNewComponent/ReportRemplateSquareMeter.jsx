import { useState, useEffect } from "react";
import { Eye, Filter, ArrowLeft, Download } from "lucide-react";
import { VscReport } from "react-icons/vsc";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import "../ReportsNewComponent/Reportemplatethree.css";
import API_NATURAL from "../config/api";
import { FaCloudDownloadAlt } from "react-icons/fa";

const ReportTemplateSquareMeterOriginal = ({ onBack, clientName, workOrder, serviceDescription, raNo }) => {
  const [tableLoading, setTableLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [squareMeterData, setSquareMeterData] = useState([]);
  const [nestedGroupedSquareMeterData, setNestedGroupedSquareMeterData] = useState({});
  const [nameOfWork, setNameOfWork] = useState("Fabrication and Square Meter of Steel Structures");
  const [reportDate, setReportDate] = useState(new Date().toISOString().split("T")[0]); // Default to current date

  const reportBoxes = [
    {
      id: "billing-square-meter-original",
      title: "Billing Report Square Meter Original",
      icon: <VscReport />,
      color: "blue",
    },
  ];

  const currentReport = reportBoxes[0]; // Always use the first report box

  useEffect(() => {
    if (workOrder && raNo) {
      fetchSquareMeterData();
    }
  }, [workOrder, raNo]);

  const fetchSquareMeterData = async () => {
    try {
      setTableLoading(true);
      const squareMeterEntries = [];
      const nestedGroupedData = {};
      const decodedWorkOrder = atob(workOrder);

      console.log(`Fetching data for workOrder: ${decodedWorkOrder}, raNo: ${raNo}`);
      const response = await axios.get(
        `${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getSquareMeterEntriesByWorkOrderAndRaNoreport/details`,
        {
          params: { workOrder: decodedWorkOrder, raNo },
        }
      );
      console.log(`Raw API Response for workOrder ${decodedWorkOrder}, raNo ${raNo}:`, response.data);

      if (Array.isArray(response.data) && response.data.length > 0) {
        // Group by drawing_no and mark_no
        const groupedByDrawingMark = response.data.reduce((acc, entry, index) => {
          const key = `${entry.drawing_no || "-"}_${entry.mark_no || "-"}`;
          const eachMarkLength = parseFloat(entry.each_mark_length) || 0;
          const markQty = parseInt(entry.mark_qty, 10) || 1;

          if (!acc[key]) {
            acc[key] = {
              drawingNo: entry.drawing_no || "-",
              markNo: entry.mark_no || "-",
              totalEachMarkLength: 0,
              markQty: markQty,
              remarks: entry.remarks || "",
              workOrder: atob(entry.work_order || workOrder),
              raNo: entry.ra_no || raNo,
              count: 0,
            };
          }
          acc[key].totalEachMarkLength += eachMarkLength;
          acc[key].count += 1;

          console.log(`Entry ${index + 1}: drawing_no=${entry.drawing_no}, mark_no=${entry.mark_no}, each_mark_length=${entry.each_mark_length}, parsed_each_mark_length=${eachMarkLength}, mark_qty=${entry.mark_qty}, parsed_mark_qty=${markQty}`);
          return acc;
        }, {});

        console.log("Grouped Data:", groupedByDrawingMark);

        const workOrderData = Object.values(groupedByDrawingMark).map((group, index) => ({
          slNo: index + 1,
          drawingNo: group.drawingNo,
          markNo: group.markNo,
          eachMarkLength: group.totalEachMarkLength,
          markQty: group.markQty,
          totalMarkLength: group.totalEachMarkLength * group.markQty,
          remarks: group.remarks,
          workOrder: group.workOrder,
          raNo: group.raNo,
        }));

        console.log("Processed workOrderData:", workOrderData);

        if (!nestedGroupedData[workOrder]) {
          nestedGroupedData[workOrder] = {};
        }
        workOrderData.forEach((item) => {
          const drawingMarkKey = `${item.drawingNo}_${item.markNo}_${item.eachMarkLength}`;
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
        squareMeterEntries.push(...workOrderData);
      } else {
        console.warn(`No data returned for workOrder: ${decodedWorkOrder}, raNo: ${raNo}`);
      }

      setSquareMeterData(squareMeterEntries);
      setNestedGroupedSquareMeterData(nestedGroupedData);

      if (squareMeterEntries.length > 0) {
        toast.success(`Loaded ${squareMeterEntries.length} records`);
      } else {
        toast.warning("No data found for the selected work order and RA number");
      }
    } catch (error) {
      console.error(`Error fetching square meter data for workOrder ${workOrder}, raNo ${raNo}:`, error);
      toast.error(`Failed to fetch data for work order ${atob(workOrder)} and RA ${raNo}`);
      setSquareMeterData([]);
      setNestedGroupedSquareMeterData({});
    } finally {
      setTableLoading(false);
    }
  };

  const calculateGrandTotal = () => {
    let grandTotal = 0;
    const workOrders = Object.keys(nestedGroupedSquareMeterData);
    workOrders.forEach((workOrder) => {
      const workOrderGroups = nestedGroupedSquareMeterData[workOrder];
      const drawingMarkKeys = Object.keys(workOrderGroups);
      drawingMarkKeys.forEach((drawingMarkKey) => {
        const groupData = workOrderGroups[drawingMarkKey].data;
        groupData.forEach((item) => {
          grandTotal += item.totalMarkLength;
        });
      });
    });
    console.log("Calculated Grand Total:", grandTotal);
    return grandTotal;
  };

  const getActiveFilters = () => {
    const filters = [];
    if (clientName) filters.push({ label: "Client Name", value: clientName });
    if (workOrder) filters.push({ label: "Work Order", value: atob(workOrder) });
    if (serviceDescription) filters.push({ label: "Service Description", value: serviceDescription });
    if (raNo) filters.push({ label: "RA No", value: raNo });
    return filters;
  };

  const handlePreview = () => {
    setShowPreview(true);
  };

  const handleDownload = () => {
    const htmlContent = generateReportHTML();
    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Billing-Report-Square-Meter-Original-${reportDate}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Report downloaded successfully!");
  };

  const generateReportHTML = () => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Billing Report Square Meter</title>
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
        
        <h1 class="report-title">Bellary Infrastructure Pvt Ltd</h1>
    </div>
    <div class="project-info">
        <div class="info-row">
            <span class="info-label">Client Name:</span>
            <span class="info-value">${clientName || "Not Selected"}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Service Description:</span>
            <span class="info-value">${serviceDescription || "Not Selected"}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Name of Work:</span>
            <span class="info-value">${nameOfWork || "Fabrication and Square Meter of Steel Structures"}</span>
        </div>
        <div class="info-row">
            <span class="info-label">RA NO:</span>
            <span class="info-value">${raNo || "Not Selected"}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Work Order & Date:</span>
            <span class="info-value">${workOrder ? atob(workOrder) : "Not Selected"} Dt. ${reportDate}</span>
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

  const generateTableBodyHTML = () => {
    if (Object.keys(nestedGroupedSquareMeterData).length === 0) {
      return `<tr><td colspan="6" style="text-align: center; padding: 40px; color: #6b7280;">No data available</td></tr>`;
    }

    let html = "";
    const workOrders = Object.keys(nestedGroupedSquareMeterData);
    workOrders.forEach((workOrder) => {
      const workOrderGroups = nestedGroupedSquareMeterData[workOrder];
      const drawingMarkKeys = Object.keys(workOrderGroups);
      drawingMarkKeys.forEach((drawingMarkKey) => {
        const groupData = workOrderGroups[drawingMarkKey].data;
        if (groupData.length > 0) {
          const item = groupData[0];
          html += `
            <tr>
                <td>${item.drawingNo}</td>
                <td>${item.markNo}</td>
                <td>${item.eachMarkLength.toFixed(2)}</td>
                <td>${item.markQty}</td>
                <td>${item.totalMarkLength.toFixed(2)}</td>
                <td>${item.remarks}</td>
            </tr>
          `;
        }
      });
    });

    if (Object.keys(nestedGroupedSquareMeterData).length > 0) {
      const grandTotal = calculateGrandTotal();
      html += `
        <tr style="background-color: white; font-weight: bold; border-top: 3px solid #0ea5e9;">
            <td colspan="4" style="text-align: right; padding: 15px; font-size: 14px; font-weight: bold;">TOTAL:</td>
            <td style="padding: 15px; font-size: 14px; font-weight: bold; color: #0ea5e9;">${grandTotal.toFixed(2)}</td>
            <td style="padding: 15px;"></td>
        </tr>
      `;
    }

    return html;
  };

  const renderGroupedTableBody = () => {
    if (Object.keys(nestedGroupedSquareMeterData).length === 0) {
      return (
        <tr>
          <td colSpan="6" className="measurement-no-data">
            <div className="measurement-no-data-content">
              <span>No data available</span>
            </div>
          </td>
        </tr>
      );
    }

    const rows = [];
    const workOrders = Object.keys(nestedGroupedSquareMeterData);
    workOrders.forEach((workOrder) => {
      const workOrderGroups = nestedGroupedSquareMeterData[workOrder];
      const drawingMarkKeys = Object.keys(workOrderGroups);
      drawingMarkKeys.forEach((drawingMarkKey) => {
        const groupData = workOrderGroups[drawingMarkKey].data;
        if (groupData.length > 0) {
          const item = groupData[0];
          rows.push(
            <tr key={`${workOrder}-${drawingMarkKey}`}>
              <td>{item.drawingNo}</td>
              <td>{item.markNo}</td>
              <td>{item.eachMarkLength.toFixed(2)}</td>
              <td>{item.markQty}</td>
              <td>{item.totalMarkLength.toFixed(2)}</td>
              <td>{item.remarks}</td>
            </tr>
          );
        }
      });
    });

    if (Object.keys(nestedGroupedSquareMeterData).length > 0) {
      const grandTotal = calculateGrandTotal();
      rows.push(
        <tr
          key="grand-total"
          style={{ backgroundColor: "white", fontWeight: "bold", borderTop: "3px solid #0ea5e9" }}
        >
          <td colSpan="4" style={{ textAlign: "right", padding: "15px", fontSize: "14px", fontWeight: "bold" }}>
            TOTAL:
          </td>
          <td style={{ padding: "15px", fontSize: "14px", fontWeight: "bold", color: "#0ea5e9" }}>
            {grandTotal.toFixed(2)}
          </td>
          <td style={{ padding: "15px" }}></td>
        </tr>
      );
    }

    return rows;
  };

  const PreviewModal = () => (
    <div className="measurement-preview-modal-overlay">
      <div className="measurement-preview-modal-content">
        <div className="measurement-preview-modal-header">
          <h3 className="measurement-preview-modal-title">Billing Report Square Meter - Preview</h3>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <button className="measurement-preview-download-btn" onClick={handleDownload}>
              <FaCloudDownloadAlt size={14} />
              Print
            </button>
            <button className="measurement-preview-close-btn" onClick={() => setShowPreview(false)}>
              ×
            </button>
          </div>
        </div>
        <div className="measurement-preview-content">
          <div className="measurement-preview-report-header">
        
            <h1 className="measurement-preview-report-title">Bellary Infrastructure Pvt Ltd</h1>
          </div>
          <div className="measurement-preview-project-info">
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">Client Name:</span>
              <span className="measurement-preview-info-value">{clientName || "Not Selected"}</span>
            </div>
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">Service Description:</span>
              <span className="measurement-preview-info-value">{serviceDescription || "Not Selected"}</span>
            </div>
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">Name of Work:</span>
              <span className="measurement-preview-info-value">
                {nameOfWork || "Fabrication and Square Meter of Steel Structures"}
              </span>
            </div>
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">RA NO:</span>
              <span className="measurement-preview-info-value">{raNo || "Not Selected"}</span>
            </div>
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">Work Order & Date:</span>
              <span className="measurement-preview-info-value">
                {workOrder ? atob(workOrder) : "Not Selected"} Dt. {reportDate}
              </span>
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
            <div className={`measurement-report-icon ${currentReport.color}`}>{currentReport.icon}</div>
            <h2>Square Meter Report Original</h2>
          </div>
        </div>
        <div className="measurement-detail-section">
          {getActiveFilters().length > 0 && (
            <div className="measurement-active-filters">
              <div className="measurement-filters-header">
                <Filter size={14} />
                <span>Filters</span>
                <button className="measurement-preview-btn" onClick={handlePreview}>
                  <Eye size={12} />
                  Preview
                </button>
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
          )}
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
                        <th>Each Mark Length</th>
                        <th>Mark Qty</th>
                        <th>Total Mark Length</th>
                        <th>Remarks</th>
                      </tr>
                    </thead>
                    <tbody>{renderGroupedTableBody()}</tbody>
                  </table>
                </div>
                {Object.keys(nestedGroupedSquareMeterData).length > 0 && (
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
                          disabled
                        />
                      </div>
                      <div className="measurement-input-group">
                        <label>Date</label>
                        <input
                          type="text"
                          value={reportDate}
                          onChange={(e) => setReportDate(e.target.value)}
                          className="measurement-date-input"
                          disabled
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

export default ReportTemplateSquareMeterOriginal;