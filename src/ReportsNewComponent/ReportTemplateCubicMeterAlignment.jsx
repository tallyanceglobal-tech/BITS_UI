// Hi cubic: Corrected ReportTemplateCubicMeterAlignmentOriginal component with design from ReportTemplateCubicMeterAlignment
import { useState, useEffect } from "react";
import { ArrowLeft, Eye, Calendar, Filter, Download } from "lucide-react";
import { VscReport } from "react-icons/vsc";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import "../ReportsNewComponent/Reportemplatethree.css";
import API_NATURAL from "../config/api";

const API_NATURAL = `${API_NATURAL.MAIN_API}/api/V2.0`;

const ReportTemplateCubicMeterAlignmentOriginal = ({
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
  const [showTable, setShowTable] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [cubicMeterData, setCubicMeterData] = useState([]);
  const [nestedGroupedCubicMeterData, setNestedGroupedCubicMeterData] = useState({});
  const [reportDate, setReportDate] = useState(new Date().toISOString().split("T")[0]);
  const [nameOfWork, setNameOfWork] = useState("Fabrication and Cubic Meter Alignment of Steel Structures");

  const reportBoxes = [
    {
      id: "billing-cubic-meter-alignment",
      title: "Billing Cubic Meter Alignment Reports",
      icon: <VscReport />,
      color: "blue",
    },
  ];

  const currentReport = reportBoxes[0];

  useEffect(() => {
    fetchCubicMeterData();
  }, [workOrder, raNo]);

  const fetchCubicMeterData = async () => {
    try {
      setTableLoading(true);
      const cubicMeterEntries = [];
      const nestedGroupedData = {};
      const encodedWorkOrder = btoa(workOrder);

      try {
        console.log(`Fetching data for workOrder: ${workOrder}, raNo: ${raNo}`);
        const response = await axios.get(
          `${API_NATURAL}/getCubicMeterAlignmentEntriesByWorkOrderAndRaNoReport/details`,
          {
            params: { workOrder: encodedWorkOrder, raNo },
          }
        );
        console.log(`Response for workOrder ${workOrder}, raNo ${raNo}:`, response.data);

        if (Array.isArray(response.data) && response.data.length > 0) {
          // Group data by drawingNo and markNo, preserving API-provided eachMarkLength and totalMarkLength
          const groupedByDrawingMark = response.data.reduce((acc, entry) => {
            const key = `${entry.drawingNo || "-"}_${entry.markNo || "-"}`;
            if (!acc[key]) {
              acc[key] = {
                drawingNo: entry.drawingNo || "-",
                markNo: entry.markNo || "-",
                eachMarkLength: Number(entry.eachMarkLength || 0),
                markQty: entry.markQty || 1,
                totalMarkLength: Number(entry.totalMarkLength || 0),
                remarks: entry.remarks || "",
                workOrder: atob(entry.workOrder),
                raNo: entry.raNo,
              };
            }
            return acc;
          }, {});

          // Prepare table data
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

          // Organize data for nested grouping
          if (!nestedGroupedData[encodedWorkOrder]) {
            nestedGroupedData[encodedWorkOrder] = {};
          }
          workOrderData.forEach((item) => {
            const drawingMarkKey = `${item.drawingNo}_${item.markNo}`;
            if (!nestedGroupedData[encodedWorkOrder][drawingMarkKey]) {
              nestedGroupedData[encodedWorkOrder][drawingMarkKey] = {
                drawingNo: item.drawingNo,
                markNo: item.markNo,
                eachMarkLength: item.eachMarkLength,
                data: [],
              };
            }
            nestedGroupedData[encodedWorkOrder][drawingMarkKey].data.push(item);
          });
          cubicMeterEntries.push(...workOrderData);
        } else {
          console.warn(`No data returned for workOrder: ${workOrder}, raNo: ${raNo}`);
          toast.warning("No data found for the selected work order and RA number");
        }
      } catch (error) {
        console.error(`Error fetching cubic meter alignment data for workOrder ${workOrder}, raNo ${raNo}:`, error);
        toast.error(`Failed to fetch data for work order ${workOrder} and RA ${raNo}`);
      }

      setCubicMeterData(cubicMeterEntries);
      setNestedGroupedCubicMeterData(nestedGroupedData);

      if (cubicMeterEntries.length > 0) {
        toast.success(`Loaded ${cubicMeterEntries.length} records`);
      } else {
        toast.warning("No data found for the selected work order and RA number");
      }
    } catch (error) {
      console.error("Error fetching cubic meter alignment data:", error);
      toast.error("Failed to fetch cubic meter alignment data");
      setCubicMeterData([]);
      setNestedGroupedCubicMeterData({});
    } finally {
      setTableLoading(false);
    }
  };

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
    a.download = `Billing-Report-Cubic-Meter-Alignment-${reportDate}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Report downloaded successfully!");
  };

  const generateReportHTML = () => {
    const formattedDate = new Date(reportDate).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Billing Report Cubic Meter Alignment</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: white; color: #000; }
        .measurement-reports-container { max-width: 1200px; margin: 0 auto; }
        .measurement-report-detail-header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #0ea5e9; padding-bottom: 20px; }
        .measurement-report-detail-title { font-size: 28px; font-weight: 800; color: #1f2937; margin: 0 0 10px 0; text-transform: uppercase; display: flex; align-items: center; justify-content: center; gap: 10px; }
        .measurement-report-icon { font-size: 28px; }
        .measurement-preview-report-subtitle { font-size: 18px; color: #6b7280; margin: 0; font-weight: 600; }
        .measurement-preview-project-info { margin-bottom: 30px; background: #f9fafb; padding: 20px; border-radius: 8px; border: 2px solid #e5e7eb; }
        .measurement-preview-info-row { display: flex; margin-bottom: 12px; align-items: center; font-size: 14px; }
        .measurement-preview-info-label { font-weight: 700; color: #1f2937; min-width: 180px; text-transform: uppercase; font-size: 13px; }
        .measurement-preview-info-value { color: #374151; font-weight: 600; flex: 1; }
        .measurement-preview-table-container { overflow-x: auto; margin-bottom: 30px; border-radius: 8px; border: 2px solid #e5e7eb; }
        .measurement-preview-table { width: 100%; border-collapse: collapse; min-width: 600px; background: white; font-size: 12px; }
        .measurement-preview-table th { background: linear-gradient(135deg, #1f2937, #111827); color: white; padding: 12px 8px; text-align: center; border: 1px solid #374151; font-weight: 600; font-size: 11px; text-transform: uppercase; }
        .measurement-preview-table td { padding: 10px 8px; border: 1px solid #e5e7eb; font-size: 11px; text-align: center; font-weight: 500; }
        .measurement-preview-table tbody tr:nth-child(even) { background: #f9fafb; }
        .measurement-preview-table tbody tr:hover { background: #f3f4f6; }
        .measurement-preview-footer-info { margin-top: 20px; padding: 15px; background: #f9fafb; border-radius: 8px; border: 2px solid #e5e7eb; }
        .measurement-preview-signature { text-align: center; margin-top: 50px; border-top: 3px solid #0ea5e9; padding-top: 30px; }
        .measurement-preview-signature-company { font-size: 18px; font-weight: 700; color: #1f2937; margin-bottom: 40px; text-transform: uppercase; }
        .measurement-preview-signature-line { margin: 40px auto 10px auto; border-bottom: 2px solid #1f2937; width: 200px; }
        .measurement-preview-signature-text { font-size: 14px; color: #6b7280; font-style: italic; font-weight: 500; }
    </style>
</head>
<body>
    <div class="measurement-reports-container">
        <div class="measurement-report-detail-header">
            <h1 class="measurement-report-detail-title">BILLING REPORT CUBIC METER ALIGNMENT</h1>
            <p class="measurement-preview-report-subtitle">Bellary Infrastructure Pvt Ltd</p>
        </div>
        <div class="measurement-preview-project-info">
            <div class="measurement-preview-info-row">
                <span class="measurement-preview-info-label">Client Name:</span>
                <span class="measurement-preview-info-value">${clientName || "Not Selected"}</span>
            </div>
            <div class="measurement-preview-info-row">
                <span class="measurement-preview-info-label">Service Description:</span>
                <span class="measurement-preview-info-value">${serviceDescription || "Not Selected"}</span>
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
                <span class="measurement-preview-info-label">Work Order:</span>
                <span class="measurement-preview-info-value">${workOrder || "Not Selected"}</span>
            </div>
        </div>
        <div class="measurement-preview-table-container">
            <table class="measurement-preview-table">
                <thead>
                    <tr>
                        <th>Sl No</th>
                        <th>Drawing No</th>
                        <th>Mark No</th>
                        <th>Each Mark Length</th>
                        <th>Mark Qty</th>
                        <th>Total Mark Length</th>
                        <th>Remarks</th>
                    </tr>
                </thead>
                <tbody>
                    ${cubicMeterData.length === 0
                      ? `<tr><td colspan="7" style="text-align: center; padding: 40px; color: #6b7280;">No data available</td></tr>`
                      : cubicMeterData
                          .map(
                            (item) => `
                              <tr>
                                  <td>${item.slNo}</td>
                                  <td>${item.drawingNo}</td>
                                  <td>${item.markNo}</td>
                                  <td>${item.eachMarkLength.toFixed(3)}</td>
                                  <td>${item.markQty}</td>
                                  <td>${item.totalMarkLength.toFixed(3)}</td>
                                  <td>${item.remarks}</td>
                              </tr>
                            `
                          )
                          .join("")}
                </tbody>
            </table>
        </div>
        <div class="measurement-preview-footer-info">
            <div class="measurement-preview-info-row">
                <span class="measurement-preview-info-label">Name of Work:</span>
                <span class="measurement-preview-info-value">${nameOfWork}</span>
            </div>
            <div class="measurement-preview-info-row">
                <span class="measurement-preview-info-label">Date:</span>
                <span class="measurement-preview-info-value">${formattedDate}</span>
            </div>
        </div>
        <div class="measurement-preview-signature">
            <div class="measurement-preview-signature-company">For Bellary Infrastructure Pvt Ltd</div>
            <div class="measurement-preview-signature-line"></div>
            <div class="measurement-preview-signature-text">Authorized Signature</div>
        </div>
    </div>
</body>
</html>
    `;
  };

  const renderGroupedTableBody = () => {
    if (Object.keys(nestedGroupedCubicMeterData).length === 0) {
      return (
        <tr>
          <td colSpan="7" className="measurement-no-data">
            <div className="measurement-no-data-content">
              <Calendar className="measurement-no-data-icon" />
              <span>No data available</span>
            </div>
          </td>
        </tr>
      );
    }

    const rows = [];
    const workOrders = Object.keys(nestedGroupedCubicMeterData);
    workOrders.forEach((workOrder) => {
      const workOrderGroups = nestedGroupedCubicMeterData[workOrder];
      const drawingMarkKeys = Object.keys(workOrderGroups);
      drawingMarkKeys.forEach((drawingMarkKey) => {
        const groupData = workOrderGroups[drawingMarkKey].data;
        if (groupData.length > 0) {
          const item = groupData[0];
          rows.push(
            <tr key={`${workOrder}-${drawingMarkKey}`}>
              <td>{item.slNo}</td>
              <td>{item.drawingNo}</td>
              <td>{item.markNo}</td>
              <td>{item.eachMarkLength.toFixed(3)}</td>
              <td>{item.markQty}</td>
              <td>{item.totalMarkLength.toFixed(3)}</td>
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
          <h3 className="measurement-preview-modal-title">Billing Report Cubic Meter Alignment - Preview</h3>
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
              Print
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
          <div className="measurement-report-detail-header">
             
            <p className="measurement-preview-report-subtitle">Bellary Infrastructure Pvt Ltd</p>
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
                  <th>Sl No</th>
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
              <span className="measurement-preview-info-value">{nameOfWork}</span>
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
      {loading && (
        <div className="measurement-loading">
          <div className="spinner"></div>
        </div>
      )}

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
          <div className={`measurement-report-icon ${currentReport.color}`}>{currentReport.icon}</div>
          <h2>Cubic Meter Alignment Report</h2>
        </div>
      </div>

      <div className="measurement-filter-section" style={{ display: "flex", flexWrap: "wrap", gap: "20px", alignItems: "flex-end" }}>
        <div className="measurement-work-order-group">
          <label className="measurement-filter-label">
            <Calendar size={16} /> Report Date
          </label>
          <input
            type="date"
            value={reportDate}
            onChange={(e) => setReportDate(e.target.value)}
            className="measurement-search-input"
          />
        </div>
        <div className="measurement-work-order-group">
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

      {showTable && (
        <div className="measurement-table-section">
          <div className="measurement-table-header">
            <h3>Cubic Meter Alignment Report Data</h3>
            <div className="measurement-table-actions" style={{ display: "flex", gap: "12px" }}>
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
                    <th>Sl No</th>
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
          <div className="measurement-footer-info" style={{ marginTop: "20px", padding: "15px", background: "#f9fafb", borderRadius: "8px", border: "2px solid #e5e7eb" }}>
            <div style={{ display: "flex", marginBottom: "12px", alignItems: "center", fontSize: "14px" }}>
              <span style={{ fontWeight: "700", color: "#1f2937", minWidth: "180px", textTransform: "uppercase", fontSize: "13px" }}>
                Name of Work:
              </span>
              <span style={{ color: "#374151", fontWeight: "600", flex: "1" }}>{nameOfWork}</span>
            </div>
            <div style={{ display: "flex", marginBottom: "12px", alignItems: "center", fontSize: "14px" }}>
              <span style={{ fontWeight: "700", color: "#1f2937", minWidth: "180px", textTransform: "uppercase", fontSize: "13px" }}>
                Date:
              </span>
              <span style={{ color: "#374151", fontWeight: "600", flex: "1" }}>{reportDate}</span>
            </div>
          </div>
        </div>
      )}

      {showPreview && <PreviewModal />}
    </div>
  );
};

export default ReportTemplateCubicMeterAlignmentOriginal;