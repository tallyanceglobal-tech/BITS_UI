// src/ReportsNewComponent/ReportTemplateSquareMeterAlignmentOriginal.js
import { useState, useEffect, useRef } from "react";
import { Calendar, Filter, ArrowLeft, Eye, Download } from "lucide-react";
import { VscReport } from "react-icons/vsc";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Big from "big.js";
import "../ReportsNewComponent/Reportemplatethree.css";

import API_NATURAL from "../config/api";

  const API_NATURAL_ONE = `${API_NATURAL.MAIN_API}/api/V2.0`;

const ReportTemplateSquareMeterAlignmentOriginal = ({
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
  const [tableLoading, setTableLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [squareMeterData, setSquareMeterData] = useState([]);
  const [nestedGroupedSquareMeterData, setNestedGroupedSquareMeterData] = useState({});

  // Form states (for display only, no selection)
  const [reportDate, setReportDate] = useState(new Date().toISOString().split("T")[0]);
  const [nameOfWork, setNameOfWork] = useState("Square Meter Alignment of Steel Structures");

 

  // Report box for header
  const reportBoxes = [
    {
      id: "square-meter-alignment",
      title: "Square Meter Alignment Report",
      icon: <VscReport />,
      color: "blue",
    },
  ];

  // Fetch data on mount
  useEffect(() => {
    const fetchSquareMeterData = async () => {
      if (!orderId || !raNo) {
        console.warn("Missing orderId or raNo:", { orderId, raNo });
        setSquareMeterData([]);
        setNestedGroupedSquareMeterData({});
        toast.warning("Order ID or RA No is missing.", { autoClose: 2500 });
        setTableLoading(false);
        return;
      }
      setTableLoading(true);
      try {
        const url = `${API_NATURAL}/getSquareMeterAlignmentByOrderIdAndRaNo/details?orderId=${encodeURIComponent(
          orderId
        )}&raNo=${encodeURIComponent(raNo)}`;
        console.log("Fetching data from:", url);
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP error: ${response.statusText}`);
        const data = await response.json();
        console.log("Fetched data:", data);

        if (Array.isArray(data) && data.length > 0) {
          // Group data by drawingNo and markNo
          const groupedByDrawingMark = data.reduce((acc, entry) => {
            const key = `${entry.drawingNo || "-"}_${entry.markNo || "-"}`;
            if (!acc[key]) {
              acc[key] = {
                drawingNo: entry.drawingNo || "-",
                markNo: entry.markNo || "-",
                eachMarkLength: new Big(Number(entry.eachMarkLength || 0)).toFixed(2),
                markQty: entry.markQty || 1,
                totalMarkLength: new Big(Number(entry.totalMarkLength || 0)).toFixed(2),
                remarks: entry.remarks || "",
                workOrder: workOrder || "-",
                raNo: raNo || "-",
              };
            }
            return acc;
          }, {});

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

          const nestedGroupedData = {};
          workOrderData.forEach((item) => {
            const workOrderKey = item.workOrder;
            const drawingMarkKey = `${item.drawingNo}_${item.markNo}`;
            if (!nestedGroupedData[workOrderKey]) {
              nestedGroupedData[workOrderKey] = {};
            }
            if (!nestedGroupedData[workOrderKey][drawingMarkKey]) {
              nestedGroupedData[workOrderKey][drawingMarkKey] = {
                drawingNo: item.drawingNo,
                markNo: item.markNo,
                eachMarkLength: item.eachMarkLength,
                data: [],
              };
            }
            nestedGroupedData[workOrderKey][drawingMarkKey].data.push(item);
          });

          setSquareMeterData(workOrderData);
          setNestedGroupedSquareMeterData(nestedGroupedData);

          if (workOrderData.length > 0) {
            toast.success(`Loaded ${workOrderData.length} records`);
          } else {
            toast.warning("No data found for the selected criteria.", { autoClose: 2500 });
          }
        } else {
          setSquareMeterData([]);
          setNestedGroupedSquareMeterData({});
          toast.warning("No data found for the selected criteria.", { autoClose: 2500 });
        }
      } catch (error) {
        console.error("Error fetching Square Meter Alignment data:", error);
        setSquareMeterData([]);
        setNestedGroupedSquareMeterData({});
        toast.error("Unable to load report data. Please try again.", { autoClose: 2500 });
      } finally {
        setTableLoading(false);
      }
    };

    fetchSquareMeterData();
  }, [orderId, raNo, workOrder]);

  const getActiveFilters = () => {
    const filters = [];
    if (clientName) filters.push({ label: "Client Name", value: clientName });
    if (workOrder) filters.push({ label: "Work Order", value: workOrder });
    if (department) filters.push({ label: "Department", value: department });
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
    a.download = `Square-Meter-Alignment-Report-${reportDate}.html`;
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
    <title>Square Meter Alignment Report</title>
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
        table { width: 100%; border-collapse: collapse; min-width: 600px; background: white; font-size: 12px; }
        th { background: linear-gradient(135deg, #1f2937, #111827); color: white; padding: 12px 8px; text-align: center; border: 1px solid #374151; font-weight: 600; font-size: 11px; text-transform: uppercase; }
        td { padding: 10px 8px; border: 1px solid #e5e7eb; font-size: 11px; text-align: center; font-weight: 500; }
        tbody tr:nth-child(even) { background: #f9fafb; }
        tbody tr:hover { background: #f3f4f6; }
        .footer-info { margin-top: 20px; padding: 15px; background: #f9fafb; border-radius: 8px; border: 2px solid #e5e7eb; }
        .signature-section { text-align: center; margin-top: 50px; border-top: 3px solid #0ea5e9; padding-top: 30px; }
        .company-name { font-size: 18px; font-weight: 700; color: #1f2937; margin-bottom: 40px; text-transform: uppercase; }
        .signature-line { margin: 40px auto 10px auto; border-bottom: 2px solid #1f2937; width: 200px; }
        .signature-text { font-size: 14px; color: #6b7280; font-style: italic; font-weight: 500; }
    </style>
</head>
<body>
    <div class="report-header">
        <h1 class="report-title">SQUARE METER ALIGNMENT REPORT</h1>
        <p class="report-subtitle">Bellary Infrastructure Pvt Ltd</p>
    </div>
    <div class="project-info">
        ${clientName ? `<div class="info-row"><span class="info-label">Client Name:</span><span class="info-value">${clientName}</span></div>` : ""}
        <div class="info-row">
            <span class="info-label">Service Description:</span>
            <span class="info-value">${serviceDescription || "Not Selected"}</span>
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
            <span class="info-label">Work Order:</span>
            <span class="info-value">${workOrder || "Not Selected"}</span>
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
    <div class="footer-info">
        <div class="info-row">
            <span class="info-label">Name of Work:</span>
            <span class="info-value">${nameOfWork || "Square Meter Alignment of Steel Structures"}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Date:</span>
            <span class="info-value">${reportDate}</span>
        </div>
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
                <td>${item.eachMarkLength}</td>
                <td>${item.markQty}</td>
                <td>${item.totalMarkLength}</td>
                <td>${item.remarks}</td>
            </tr>
          `;
        }
      });
    });

    return html;
  };

  const renderGroupedTableBody = () => {
    if (Object.keys(nestedGroupedSquareMeterData).length === 0) {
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
              <td>{item.eachMarkLength}</td>
              <td>{item.markQty}</td>
              <td>{item.totalMarkLength}</td>
              <td>{item.remarks}</td>
            </tr>
          );
        }
      });
    });

    return rows;
  };

  const PreviewModal = () => (
    <div className="measurement-preview-modal-overlay">
      <div className="measurement-preview-modal-content">
        <div className="measurement-preview-modal-header">
          <h3 className="measurement-preview-modal-title">Square Meter Alignment Report - Preview</h3>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <button
              className="measurement-preview-download-btn"
              onClick={handleDownload}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 16px",
                background: "linear-gradient(135deg, #10b981, #059669)",
                color: "white",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "600",
                transition: "all 0.3s ease",
                boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
              }}
              onMouseEnter={(e) => (e.target.style.transform = "scale(1.05)")}
              onMouseLeave={(e) => (e.target.style.transform = "scale(1)")}
            >
              <Download size={14} />
              Download
            </button>
            <button
              className="measurement-preview-close-btn"
              onClick={() => setShowPreview(false)}
              style={{
                display: "flex",
                alignItems: "center",
                padding: "8px",
                background: "#ef4444",
                color: "white",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "600",
                transition: "all 0.3s ease",
                boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
              }}
              onMouseEnter={(e) => (e.target.style.transform = "scale(1.05)")}
              onMouseLeave={(e) => (e.target.style.transform = "scale(1)")}
            >
              ×
            </button>
          </div>
        </div>
        <div className="measurement-preview-content">
          <div className="measurement-preview-report-header">
            <h1 className="measurement-preview-report-title">SQUARE METER ALIGNMENT REPORT</h1>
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
              <span className="measurement-preview-info-label">Department:</span>
              <span className="measurement-preview-info-value">{department || "Not Selected"}</span>
            </div>
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">RA NO:</span>
              <span className="measurement-preview-info-value">{raNo || "Not Selected"}</span>
            </div>
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">Work Order:</span>
              <span className="measurement-preview-info-value">{workOrder || "Not Selected"}</span>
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
          <div className="measurement-preview-footer-info">
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">Name of Work:</span>
              <span className="measurement-preview-info-value">
                {nameOfWork || "Square Meter Alignment of Steel Structures"}
              </span>
            </div>
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">Date:</span>
              <span className="measurement-preview-info-value">{reportDate}</span>
            </div>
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
      <ToastContainer />
      <div className="measurement-report-detail-view">
        <div className="measurement-report-detail-header">
          <button
            className="measurement-back-button"
            onClick={onBack}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "8px 16px",
              background: "linear-gradient(135deg, #6b7280, #4b5563)",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "600",
              transition: "all 0.3s ease",
              boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
            }}
            onMouseEnter={(e) => (e.target.style.transform = "scale(1.05)")}
            onMouseLeave={(e) => (e.target.style.transform = "scale(1)")}
          >
            <ArrowLeft size={16} />
            <span>Back to Reports</span>
          </button>
          <div className="measurement-report-detail-title">
            <div className="measurement-report-icon blue">
              <VscReport />
            </div>
            <h2>Square Meter Alignment Report</h2>
          </div>
        </div>
        <div className="measurement-detail-section">
          <div className="measurement-filter-section">
            <div className="measurement-filter-item">
              <label className="measurement-filter-label">Client Name</label>
              <span className="measurement-filter-value">{clientName || "Not Selected"}</span>
            </div>
            <div className="measurement-filter-item">
              <label className="measurement-filter-label">Work Order</label>
              <span className="measurement-filter-value">{workOrder || "Not Selected"}</span>
            </div>
            <div className="measurement-filter-item">
              <label className="measurement-filter-label">Department</label>
              <span className="measurement-filter-value">{department || "Not Selected"}</span>
            </div>
            <div className="measurement-filter-item">
              <label className="measurement-filter-label">Service Description</label>
              <span className="measurement-filter-value">{serviceDescription || "Not Selected"}</span>
            </div>
            <div className="measurement-filter-item">
              <label className="measurement-filter-label">RA No</label>
              <span className="measurement-filter-value">{raNo || "Not Selected"}</span>
            </div>
            <div className="measurement-action-buttons">
              <button
                className="measurement-preview-button"
                onClick={handlePreview}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "10px 20px",
                  background: "linear-gradient(135deg, #8b5cf6, #5b21b6)",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600",
                  transition: "all 0.3s ease",
                  boxShadow: "0 4px 6px rgba(0,0,0,0.2)",
                }}
                onMouseEnter={(e) => (e.target.style.transform = "scale(1.05)")}
                onMouseLeave={(e) => (e.target.style.transform = "scale(1)")}
              >
                <Eye size={14} />
                Preview
              </button>
            </div>
          </div>
          {getActiveFilters().length > 0 && (
            <div className="measurement-active-filters">
              <h4>
                <Filter size={16} />
                Active Filters
              </h4>
              <div className="measurement-filter-tags">
                {getActiveFilters().map((filter, index) => (
                  <span key={index} className="measurement-filter-tag">
                    {filter.label}: {filter.value}
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className="measurement-table-section">
            <div className="measurement-table-header">
              <h3>Square Meter Alignment Report Data</h3>
              <div className="measurement-table-actions">
                <button
                  className="measurement-download-button"
                  onClick={handleDownload}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "8px 16px",
                    background: "linear-gradient(135deg, #10b981, #059669)",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "600",
                    transition: "all 0.3s ease",
                    boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                  }}
                  onMouseEnter={(e) => (e.target.style.transform = "scale(1.05)")}
                  onMouseLeave={(e) => (e.target.style.transform = "scale(1)")}
                >
                  <Download size={14} />
                  Download
                </button>
              </div>
            </div>
            <div className="measurement-table-container">
              {tableLoading ? (
                <div className="measurement-loading">Loading...</div>
              ) : (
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
              )}
            </div>
            <div className="measurement-footer-info">
              <div className="measurement-footer-info-row">
                <span className="measurement-footer-info-label">Name of Work:</span>
                <span className="measurement-footer-info-value">
                  {nameOfWork || "Square Meter Alignment of Steel Structures"}
                </span>
              </div>
              <div className="measurement-footer-info-row">
                <span className="measurement-footer-info-label">Date:</span>
                <span className="measurement-footer-info-value">{reportDate}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      {showPreview && <PreviewModal />}
    </div>
  );
};

export default ReportTemplateSquareMeterAlignmentOriginal;