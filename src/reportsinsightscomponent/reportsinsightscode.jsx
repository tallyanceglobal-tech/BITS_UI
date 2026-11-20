import React, { useState, useEffect } from "react";
import { FaPlay, FaStar } from "react-icons/fa";
import "../reportsinsightscomponent/designreportinsight.css";
import api from "../config/apiinstance.js";
import ReportParameterPage from "../reportsinsightscomponent/hoverpagereport";
import APi_NATURAL from "../config/api.js"

const ReportsInsights = () => {
  const [activeTab, setActiveTab] = useState("Billing");
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showParameterPage, setShowParameterPage] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);

  const tabs = [
    "Payment",
    "Billing",
    "Revenue",
    "Usage",
    "Daily",
    "Orders",
    "General",
    "Incremental Reports",
    "Invoice",
  ];

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        const response = await api.get(`${API_NATURAL.MAIN_API}/api/reports/run`);
        if (response.data.status === "success") {
          setReports(response.data.reports);
        } else {
          setError(response.data.message || "Failed to fetch reports");
        }
      } catch (err) {
        setError("Error fetching reports: " + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  const handlePlayClick = (report) => {
    setSelectedReport(report);
    setShowParameterPage(true);
  };

  const handleBackToReports = () => {
    setShowParameterPage(false);
    setSelectedReport(null);
  };

  return (
    <div className="reports-insights-container">
      <div className="tabs-wrapper">
        <div className="tabs-container">
          {tabs.map((tab) => (
            <button
              key={tab}
              className={`tab-button ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading && <div className="loading">Loading reports...</div>}
      {error && <div className="error">{error}</div>}

      {!loading && !error && (
        <div className="reports-grid">
          {reports.map((report) => (
            <div key={report.reportId} className="report-card">
              <div className="card-content">
                <h3 className="card-title">
                  {report.reportDisplayName || report.reportName}
                </h3>
                <p className="card-description">
                  {report.groupName || "No description available"}
                </p>
              </div>
              <div className="card-footer">
                <button className="icon-button star-icon">
                  <FaStar size={14} />
                </button>
                <button
                  className="icon-button arrow-icon"
                  onClick={() => handlePlayClick(report)}
                >
                  <FaPlay size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Parameter Page appears smoothly ON TOP of ReportsInsights */}
      {showParameterPage && selectedReport && (
  <div className="report-parameter-fullpage">
    <ReportParameterPage
      reportName={selectedReport.reportName}
      onBack={handleBackToReports}
    />
  </div>
)}

    </div>
  );
};

export default ReportsInsights;


// import React, { useState } from "react";
// import { FaPlay, FaStar } from "react-icons/fa";
// import "../reportsinsightscomponent/designreportinsight.css";

// const ReportsInsights = () => {
//   const [activeTab, setActiveTab] = useState("Billing");

//   const tabs = [
//     "Payment",
//     "Billing",
//     "Revenue",
//     "Usage",
//     "Daily",
//     "Orders",
//     "General",
//     "Incremental Reports",
//     "Invoice",
//   ];

//   const reports = [
//     { id: 1, title: "WORK ORDER STATUS", description: "Details of schedules and billed information." },
//     { id: 2, title: "SERVICE ORDER STATUS", description: "Audit details for Deliveries." },
//     { id: 3, title: "DRAWING ENTRY STATUS", description: "Details of tax and billed information." },
//     { id: 4, title: "FABRICATION STATUS", description: "Details of billed information contains usage and pricing details" },
//     { id: 5, title: "ERECTION STATUS", description: "Details of billing includes tax, business unit, legal entity etc." },
//     { id: 6, title: "ALIGNMENT STATUS", description: "Details of ARR for the calendar year." },
//     { id: 7, title: "RAW MATERIAL ENTRY STATUS", description: "AR Adjustment Details" },
//     { id: 8, title: "USAGES BILLED BY PERIOD", description: "Details of billed usage information by period." },
//     { id: 9, title: "BILLING SCHEDULE DETAIL", description: "Details of billing schedule includes business unit, customer name, period etc." },
//     { id: 10, title: "SALESREP - BILLING BACKLOG", description: "No description" },
//     { id: 11, title: "BILLING ON HOLD", description: "Details of schedules which are missed billing due to some unavailability of billing." },
//     { id: 12, title: "MISSED USAGE-BILLING", description: "Details of schedules which are missed billing due to unavailability of billing." },
//     { id: 13, title: "PRICE LIST", description: "Details of price list headers and lines." },
//     { id: 14, title: "BILLING BACKLOG", description: "Details of Backlog billing information." },
//     { id: 15, title: "BILLING BY SITE", description: "Details of billing by site report." },
//   ];

//   return (
//     <div className="reports-insights-container">
//       {/* Tabs Section */}
//       <div className="tabs-wrapper">
//         <div className="tabs-container">
//           {tabs.map((tab) => (
//             <button
//               key={tab}
//               className={`tab-button ${activeTab === tab ? "active" : ""}`}
//               onClick={() => setActiveTab(tab)}
//             >
//               {tab}
//             </button>
//           ))}
//         </div>
//       </div>

//       {/* Reports Grid */}
//       <div className="reports-grid">
//         {reports.map((report) => (
//           <div key={report.id} className="report-card">
//             <div className="card-content">
//               <h3 className="card-title">{report.title}</h3>
//               <p className="card-description">{report.description}</p>
//             </div>
//             <div className="card-footer">
//               <button className="icon-button star-icon">
//                 <FaStar size={14} />
//               </button>
//               <button className="icon-button arrow-icon">
//                 <FaPlay size={14} />
//               </button>
//             </div>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };

// export default ReportsInsights;
