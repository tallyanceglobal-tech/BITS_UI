import { useState, useEffect } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Calendar, Eye, Download, ArrowLeft } from "lucide-react";
import { VscReport } from "react-icons/vsc";
import axios from "axios";
import "../ReportsNewComponent/Reportemplatethree.css";
import API_NATURAL from "../config/api";

const ReportTemplateInchMeterErectionOriginal = ({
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
  const [reportDate, setReportDate] = useState(new Date().toISOString().split("T")[0]);
  const [nameOfWork, setNameOfWork] = useState("Erection and Inch Meter of Steel Structures");
  const [inchMeterErectionData, setInchMeterErectionData] = useState([]);
  const [nestedGroupedInchMeterErectionData, setNestedGroupedInchMeterErectionData] = useState({});

  const reportBoxes = [
    {
      id: "billing-inch-meter-erection",
      title: "Billing Report Inch Meter Erection",
      icon: <VscReport />,
      color: "blue",
    },
  ];

  const currentReport = reportBoxes[0];

  // Hi srinivas: Fetch data using API-provided eachMarkLength and totalMarkLength
  useEffect(() => {
    if (workOrder && raNo) {
      fetchInchMeterErectionData();
    }
  }, [workOrder, raNo]);

 const fetchInchMeterErectionData = async () => {
  try {
    setTableLoading(true);
    const inchMeterEntries = [];
    const nestedGroupedData = {};

    try {
      const token = localStorage.getItem("authToken");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const response = await axios.get(
        `${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getInchMeterErectionEntriesByWorkOrderAndRaNoreport/details`,
        {
          params: { workOrder, raNo },
          headers,
        }
      );

      if (Array.isArray(response.data)) {
        const groupedByDrawingMark = response.data.reduce((acc, entry) => {
          const key = `${entry.drawingNo || "-"}_${entry.markNo || "-"}`;
          if (!acc[key]) {
            acc[key] = {
              drawingNo: entry.drawingNo || "-",
              markNo: entry.markNo || "-",
              eachMarkLength: entry.eachMarkLength || 0,
              markQty: entry.markQty || 1,
              totalMarkLength: entry.totalMarkLength || 0,
              remarks: entry.remarks || "",
              workOrder: entry.workOrder,
              raNo: entry.raNo,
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
      console.error(`Error fetching inch meter erection data for work order ${workOrder} and RA ${raNo}:`, error);
      if (error.response?.status === 403) {
        toast.error("Access denied. Please check your permissions or contact the administrator.", { autoClose: 1000 });
      } else {
        toast.error(`Failed to fetch data for work order ${workOrder} and RA ${raNo}`, { autoClose: 1000 });
      }
    }

    setInchMeterErectionData(inchMeterEntries);
    setNestedGroupedInchMeterErectionData(nestedGroupedData);

    if (inchMeterEntries.length > 0) {
      toast.success(`Loaded ${inchMeterEntries.length} records`, { autoClose: 1000 });
    } else {
      toast.warning("No data found for the selected work order and RA number", { autoClose: 1000 });
    }
  } catch (error) {
    console.error("Error fetching inch meter erection data:", error);
    toast.error("Failed to fetch inch meter erection data", { autoClose: 100 });
    setInchMeterErectionData([]);
    setNestedGroupedInchMeterErectionData({});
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
    a.download = `Billing-Report-Inch-Meter-Erection-${reportDate}.html`;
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
    <title>Billing Report Inch Meter Erection</title>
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
        <h1 class="report-title">BILLING REPORT INCH METER ERECTION</h1>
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
            <span class="info-value">${nameOfWork}</span>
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

  const generateTableBodyHTML = () => {
    if (Object.keys(nestedGroupedInchMeterErectionData).length === 0) {
      return `<tr><td colspan="6" style="text-align: center; padding: 40px; color: #6b7280;">No data available</td></tr>`;
    }

    let html = "";
    const workOrders = Object.keys(nestedGroupedInchMeterErectionData);
    workOrders.forEach((workOrder) => {
      const workOrderGroups = nestedGroupedInchMeterErectionData[workOrder];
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

    if (Object.keys(nestedGroupedInchMeterErectionData).length > 0) {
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

  const calculateGrandTotal = () => {
    let grandTotal = 0;
    const workOrders = Object.keys(nestedGroupedInchMeterErectionData);
    workOrders.forEach((workOrder) => {
      const workOrderGroups = nestedGroupedInchMeterErectionData[workOrder];
      const drawingMarkKeys = Object.keys(workOrderGroups);
      drawingMarkKeys.forEach((drawingMarkKey) => {
        const groupData = workOrderGroups[drawingMarkKey].data;
        groupData.forEach((item) => {
          grandTotal += item.totalMarkLength;
        });
      });
    });
    return grandTotal;
  };

  const renderGroupedTableBody = () => {
    if (Object.keys(nestedGroupedInchMeterErectionData).length === 0) {
      return (
        <tr>
          <td colSpan="6" style={{ textAlign: "center", padding: "40px", color: "#6b7280" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
              <Calendar size={24} />
              <span>No data available</span>
            </div>
          </td>
        </tr>
      );
    }

    const rows = [];
    const workOrders = Object.keys(nestedGroupedInchMeterErectionData);
    workOrders.forEach((workOrder) => {
      const workOrderGroups = nestedGroupedInchMeterErectionData[workOrder];
      const drawingMarkKeys = Object.keys(workOrderGroups);
      drawingMarkKeys.forEach((drawingMarkKey) => {
        const groupData = workOrderGroups[drawingMarkKey].data;
        if (groupData.length > 0) {
          const item = groupData[0];
          rows.push(
            <tr key={`${workOrder}-${drawingMarkKey}`} style={{ backgroundColor: rows.length % 2 === 0 ? "#f9fafb" : "white" }}>
              <td style={{ padding: "10px 8px", border: "1px solid #e5e7eb", fontSize: "11px", textAlign: "center" }}>{item.drawingNo}</td>
              <td style={{ padding: "10px 8px", border: "1px solid #e5e7eb", fontSize: "11px", textAlign: "center" }}>{item.markNo}</td>
              <td style={{ padding: "10px 8px", border: "1px solid #e5e7eb", fontSize: "11px", textAlign: "center" }}>{item.eachMarkLength.toFixed(2)}</td>
              <td style={{ padding: "10px 8px", border: "1px solid #e5e7eb", fontSize: "11px", textAlign: "center" }}>{item.markQty}</td>
              <td style={{ padding: "10px 8px", border: "1px solid #e5e7eb", fontSize: "11px", textAlign: "center" }}>{item.totalMarkLength.toFixed(2)}</td>
              <td style={{ padding: "10px 8px", border: "1px solid #e5e7eb", fontSize: "11px", textAlign: "center" }}>{item.remarks}</td>
            </tr>
          );
        }
      });
    });

    if (Object.keys(nestedGroupedInchMeterErectionData).length > 0) {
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
    <div style={{
      position: "fixed",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
      background: "rgba(0, 0, 0, 0.5)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 1000,
    }}>
      <div style={{
        background: "white",
        borderRadius: "8px",
        width: "90%",
        maxWidth: "1000px",
        maxHeight: "80vh",
        overflowY: "auto",
        padding: "20px",
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
          borderBottom: "2px solid #e5e7eb",
          paddingBottom: "10px",
        }}>
          <h3 style={{ fontSize: "18px", fontWeight: "600", color: "#1f2937" }}>
            Billing Report Inch Meter Erection - Preview
          </h3>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <button
              style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                padding: "8px 12px",
                background: "#0ea5e9",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "14px",
              }}
              onClick={handleDownload}
            >
              <Download size={14} />
              Print
            </button>
            <button
              style={{
                padding: "8px 12px",
                background: "#6b7280",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "14px",
              }}
              onClick={() => setShowPreview(false)}
            >
              ×
            </button>
          </div>
        </div>
        <div>
          <div style={{ textAlign: "center", marginBottom: "30px", borderBottom: "3px solid #0ea5e9", paddingBottom: "20px" }}>
            <h1 style={{ fontSize: "28px", fontWeight: "800", color: "#1f2937", margin: "0 0 10px 0", textTransform: "uppercase" }}>
              BILLING REPORT INCH METER ERECTION
            </h1>
            <p style={{ fontSize: "18px", color: "#6b7280", margin: 0, fontWeight: "600" }}>
              Bellary Infrastructure Pvt Ltd
            </p>
          </div>
          <div style={{ marginBottom: "30px", background: "#f9fafb", padding: "20px", borderRadius: "8px", border: "2px solid #e5e7eb" }}>
            {clientName && (
              <div style={{ display: "flex", marginBottom: "12px", alignItems: "center", fontSize: "14px" }}>
                <span style={{ fontWeight: "700", color: "#1f2937", minWidth: "180px", textTransform: "uppercase", fontSize: "13px" }}>
                  Client Name:
                </span>
                <span style={{ color: "#374151", fontWeight: "600" }}>{clientName}</span>
              </div>
            )}
            <div style={{ display: "flex", marginBottom: "12px", alignItems: "center", fontSize: "14px" }}>
              <span style={{ fontWeight: "700", color: "#1f2937", minWidth: "180px", textTransform: "uppercase", fontSize: "13px" }}>
                Service Description:
              </span>
              <span style={{ color: "#374151", fontWeight: "600" }}>{serviceDescription || "Not Selected"}</span>
            </div>
            <div style={{ display: "flex", marginBottom: "12px", alignItems: "center", fontSize: "14px" }}>
              <span style={{ fontWeight: "700", color: "#1f2937", minWidth: "180px", textTransform: "uppercase", fontSize: "13px" }}>
                Name of Work:
              </span>
              <span style={{ color: "#374151", fontWeight: "600" }}>{nameOfWork}</span>
            </div>
            <div style={{ display: "flex", marginBottom: "12px", alignItems: "center", fontSize: "14px" }}>
              <span style={{ fontWeight: "700", color: "#1f2937", minWidth: "180px", textTransform: "uppercase", fontSize: "13px" }}>
                Department:
              </span>
              <span style={{ color: "#374151", fontWeight: "600" }}>{department || "Not Selected"}</span>
            </div>
            <div style={{ display: "flex", marginBottom: "12px", alignItems: "center", fontSize: "14px" }}>
              <span style={{ fontWeight: "700", color: "#1f2937", minWidth: "180px", textTransform: "uppercase", fontSize: "13px" }}>
                RA NO:
              </span>
              <span style={{ color: "#374151", fontWeight: "600" }}>{raNo || "Not Selected"}</span>
            </div>
            <div style={{ display: "flex", marginBottom: "12px", alignItems: "center", fontSize: "14px" }}>
              <span style={{ fontWeight: "700", color: "#1f2937", minWidth: "180px", textTransform: "uppercase", fontSize: "13px" }}>
                Work Order & Date:
              </span>
              <span style={{ color: "#374151", fontWeight: "600" }}>{workOrder} Dt. {reportDate}</span>
            </div>
          </div>
          <div style={{ overflowX: "auto", marginBottom: "30px", borderRadius: "8px", border: "2px solid #e5e7eb" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "800px", background: "white", fontSize: "12px" }}>
              <thead>
                <tr>
                  <th style={{ background: "linear-gradient(135deg, #1f2937, #111827)", color: "white", padding: "12px 8px", textAlign: "center", border: "1px solid #374151", fontWeight: "600", fontSize: "11px", textTransform: "uppercase" }}>
                    Drawing No
                  </th>
                  <th style={{ background: "linear-gradient(135deg, #1f2937, #111827)", color: "white", padding: "12px 8px", textAlign: "center", border: "1px solid #374151", fontWeight: "600", fontSize: "11px", textTransform: "uppercase" }}>
                    Mark No
                  </th>
                  <th style={{ background: "linear-gradient(135deg, #1f2937, #111827)", color: "white", padding: "12px 8px", textAlign: "center", border: "1px solid #374151", fontWeight: "600", fontSize: "11px", textTransform: "uppercase" }}>
                    Each Mark Length
                  </th>
                  <th style={{ background: "linear-gradient(135deg, #1f2937, #111827)", color: "white", padding: "12px 8px", textAlign: "center", border: "1px solid #374151", fontWeight: "600", fontSize: "11px", textTransform: "uppercase" }}>
                    Mark Qty
                  </th>
                  <th style={{ background: "linear-gradient(135deg, #1f2937, #111827)", color: "white", padding: "12px 8px", textAlign: "center", border: "1px solid #374151", fontWeight: "600", fontSize: "11px", textTransform: "uppercase" }}>
                    Total Mark Length
                  </th>
                  <th style={{ background: "linear-gradient(135deg, #1f2937, #111827)", color: "white", padding: "12px 8px", textAlign: "center", border: "1px solid #374151", fontWeight: "600", fontSize: "11px", textTransform: "uppercase" }}>
                    Remarks
                  </th>
                </tr>
              </thead>
              <tbody>{renderGroupedTableBody()}</tbody>
            </table>
          </div>
          <div style={{ textAlign: "center", marginTop: "50px", borderTop: "3px solid #0ea5e9", paddingTop: "30px" }}>
            <div style={{ fontSize: "18px", fontWeight: "700", color: "#1f2937", marginBottom: "40px", textTransform: "uppercase" }}>
              For Bellary Infrastructure Pvt Ltd
            </div>
            <div style={{ margin: "40px auto 10px auto", borderBottom: "2px solid #1f2937", width: "200px" }}></div>
            <div style={{ fontSize: "14px", color: "#6b7280", fontStyle: "italic", fontWeight: "500" }}>
              Authorized Signature
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ padding: "20px", background: "#f3f4f6", minHeight: "100vh" }}>
      <ToastContainer />
      {loading && (
        <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0, 0, 0, 0.5)", display: "flex", justifyContent: "center", alignItems: "center" }}>
          <div style={{ border: "4px solid #0ea5e9", borderTop: "4px solid transparent", borderRadius: "50%", width: "40px", height: "40px", animation: "spin 1s linear infinite" }} />
        </div>
      )}
      <div style={{ background: "white", borderRadius: "8px", boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)", padding: "20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", borderBottom: "2px solid #e5e7eb", paddingBottom: "10px" }}>
          <button
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 12px",
              background: "#6b7280",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "14px",
            }}
            onClick={onBack}
          >
            <ArrowLeft size={16} />
            <span>Back to Reports</span>
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ color: currentReport?.color, fontSize: "24px" }}>{currentReport?.icon}</div>
            <h2 style={{ fontSize: "20px", fontWeight: "600", color: "#1f2937", margin: 0 }}>
              Inch Meter Erection Report
            </h2>
          </div>
        </div>
        <div>
          <div style={{ marginBottom: "20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              {getActiveFilters().map((filter, index) => (
                <div
                  key={index}
                  style={{
                    background: "#e5e7eb",
                    borderRadius: "4px",
                    padding: "6px 12px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "14px",
                  }}
                >
                  <span style={{ fontWeight: "600", color: "#1f2937" }}>{filter.label}:</span>
                  <span style={{ color: "#374151" }}>{filter.value}</span>
                </div>
              ))}
            </div>
            <div>
              <button
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "8px 12px",
                  background: "#0ea5e9",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontSize: "14px",
                }}
                onClick={handlePreview}
              >
                <Eye size={16} />
                <span>Preview</span>
              </button>
            </div>
          </div>
          {showTable && (
            <div style={{ overflowX: "auto", borderRadius: "8px", border: "2px solid #e5e7eb" }}>
              {tableLoading ? (
                <div style={{ display: "flex", justifyContent: "center", padding: "40px" }}>
                  <div style={{ border: "4px solid #0ea5e9", borderTop: "4px solid transparent", borderRadius: "50%", width: "40px", height: "40px", animation: "spin 1s linear infinite" }} />
                </div>
              ) : (
                <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "800px", background: "white", fontSize: "12px" }}>
                  <thead>
                    <tr>
                      <th style={{ background: "linear-gradient(135deg, #1f2937, #111827)", color: "white", padding: "12px 8px", textAlign: "center", border: "1px solid #374151", fontWeight: "600", fontSize: "11px", textTransform: "uppercase" }}>
                        Drawing No
                      </th>
                      <th style={{ background: "linear-gradient(135deg, #1f2937, #111827)", color: "white", padding: "12px 8px", textAlign: "center", border: "1px solid #374151", fontWeight: "600", fontSize: "11px", textTransform: "uppercase" }}>
                        Mark No
                      </th>
                      <th style={{ background: "linear-gradient(135deg, #1f2937, #111827)", color: "white", padding: "12px 8px", textAlign: "center", border: "1px solid #374151", fontWeight: "600", fontSize: "11px", textTransform: "uppercase" }}>
                        Each Mark Length
                      </th>
                      <th style={{ background: "linear-gradient(135deg, #1f2937, #111827)", color: "white", padding: "12px 8px", textAlign: "center", border: "1px solid #374151", fontWeight: "600", fontSize: "11px", textTransform: "uppercase" }}>
                        Mark Qty
                      </th>
                      <th style={{ background: "linear-gradient(135deg, #1f2937, #111827)", color: "white", padding: "12px 8px", textAlign: "center", border: "1px solid #374151", fontWeight: "600", fontSize: "11px", textTransform: "uppercase" }}>
                        Total Mark Length
                      </th>
                      <th style={{ background: "linear-gradient(135deg, #1f2937, #111827)", color: "white", padding: "12px 8px", textAlign: "center", border: "1px solid #374151", fontWeight: "600", fontSize: "11px", textTransform: "uppercase" }}>
                        Remarks
                      </th>
                    </tr>
                  </thead>
                  <tbody>{renderGroupedTableBody()}</tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
      {showPreview && <PreviewModal />}
    </div>
  );
};

export default ReportTemplateInchMeterErectionOriginal;