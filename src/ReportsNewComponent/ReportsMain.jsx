import { useState } from "react";
import { PenTool, Package2, TrendingUp, ChevronDown, Search, X } from "lucide-react";
import { FaRupeeSign } from "react-icons/fa";
import { VscListUnordered } from "react-icons/vsc";
import { FcInspection } from "react-icons/fc";
import "../ReportNewdesigncomponent/reportsmaindesign.css";
import ReportProductionResult from "../ReportsNewComponent/ProductionReportresults";
import MaterialReconciliation from "../ReportsNewComponent/MaterialReconciliation";
import ReportTemplateOrderStatusReport from "../ReportsNewComponent/ReportTemplateOrderStatus"
import ReportTemplateDrawingsStatusReport from "../ReportsNewComponent/ReportTemplateDrawingEntrystatus"
import ReportTemplateMaterialRequirementReport from "../ReportsNewComponent/ReportTemplateMaterialRequirement"
import BillingReports from "../ReportsNewComponent/BillingReports";
 
import DataWiseReportSelection from "../datewisereportscomponent/datewisereportswrapper";
import { HiDocumentReport } from "react-icons/hi";
import { CiCalendarDate } from "react-icons/ci";
import { PiTargetDuotone } from "react-icons/pi";
import ReportTemplateTargetReport from "../ReportsNewComponent/targetdatereporttemplate";
import RestrictedRoles from "../restrictedrolescomponent/restrictedrolescode";
 

const ReportsMain = () => {
  const [currentView, setCurrentView] = useState("home");
  const [selectedReport, setSelectedReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");  

  const reportBoxes = [
    {
      id: "order-status",
      title: "Order Status",
      icon: <VscListUnordered />,
      color: "blue",
      component: "template62",
    },
    {
      id: "drawings-status",
      title: "Drawings Status",
      icon: <PenTool />,
      color: "green",
      component: "template63",
    },
    {
      id: "material-requirement",
      title: "Material Requirement",
      icon: <Package2 />,
      color: "orange",
      component: "template64",
    },
    {
      id: "material-reconciliation",
      title: "Material Reconciliation",
      icon: <TrendingUp />,
      color: "purple",
      component: "template2",
    },
    {
      id: "billing-reports",
      title: "Billing Reports",
      icon: <FaRupeeSign />,
      color: "red",
      component: "template2bill",
    },
     
    {
      id: "billing-measurement",
      title: "Billing Report Measurement",
      icon: <HiDocumentReport />,
      color: "orange",
      component: "template3",
    },
    {
      id: "date-wise-reports",
      title: "Billing Date Wise Reports",
      icon: <CiCalendarDate />,
      color: "blue",
      component: "template45",
    },
    {
      id: "Target Date Reports",
      title: "Target Date Reports",
      icon: <PiTargetDuotone />,
      color: "blue",
      component: "template46",
    },
  ];

  const handleReportClick = (reportId) => {
    const report = reportBoxes.find((box) => box.id === reportId);
    setLoading(true);
    setSelectedReport(reportId);
    setTimeout(() => {
      if (report.component === "template62") {
        setCurrentView("template62");
      } 
       if (report.component === "template63") {
        setCurrentView("template63");
      } 
       if (report.component === "template64") {
        setCurrentView("template64");
      } 
      else if (report.component === "template2") {
        setCurrentView("template2");
      } else if (report.component === "template2bill") {
        setCurrentView("template2bill");
      }  
      else if (report.component === "template3") {
        setCurrentView("template3");
      } else if (report.component === "template4") {
        setCurrentView("template4");
      } else if (report.component === "template5") {
        setCurrentView("template5");
      } else if (report.component === "template6") {
        setCurrentView("template6");
      } else if (report.component === "template7") {
        setCurrentView("template7");
      } else if (report.component === "template8") {
        setCurrentView("template8");
      } else if (report.component === "template9") {
        setCurrentView("template9");
      } else if (report.component === "template10") {
        setCurrentView("template10");
      } else if (report.component === "template11") {
        setCurrentView("template11");
      } else if (report.component === "template12") {
        setCurrentView("template12");
      } else if (report.component === "template13") {
        setCurrentView("template13");
      } else if (report.component === "template14") {
        setCurrentView("template14");
      } else if (report.component === "template19") {
        setCurrentView("template19");
      } else if (report.component === "template22") {
        setCurrentView("template22");
      } else if (report.component === "template26") {
        setCurrentView("template26");
      } else if (report.component === "template21") {
        setCurrentView("template21");
      } else if (report.component === "template25") {
        setCurrentView("template25");
      } else if (report.component === "template34") {
        setCurrentView("template34");
      } else if (report.component === "template45") {
        setCurrentView("template45");
      }
      else if (report.component === "template46") {
        setCurrentView("template46");
      }
      setLoading(false);
    }, 500);
  };

  const handleBackToHome = () => {
    setCurrentView("home");
    setSelectedReport(null);
  };

  const handleClearSearch = () => {
    setSearchQuery(""); 
  };

  const currentReport = selectedReport ? reportBoxes.find((box) => box.id === selectedReport) : null;

  if (currentView === "template62") {
    return <ReportTemplateOrderStatusReport selectedReportId={selectedReport} onBack={handleBackToHome} />;
  } if (currentView === "template63") {
    return <ReportTemplateDrawingsStatusReport selectedReportId={selectedReport} onBack={handleBackToHome} />;
  }
  if (currentView === "template64") {
    return <ReportTemplateMaterialRequirementReport selectedReportId={selectedReport} onBack={handleBackToHome} />;
  }
  if (currentView === "template2") {
    return <MaterialReconciliation selectedReportId={selectedReport} onBack={handleBackToHome} />;
  } if (currentView === "template2bill") {
    return <BillingReports selectedReportId={selectedReport} onBack={handleBackToHome} />;
  }  
  if (currentView === "template3") {
    return <ReportProductionResult selectedReportId={selectedReport} onBack={handleBackToHome} />;
  }
   
   if (currentView === "template45") {
    return <DataWiseReportSelection selectedReportId={selectedReport} onBack={handleBackToHome} />;
  }  if (currentView === "template46") {
    return <ReportTemplateTargetReport selectedReportId={selectedReport} onBack={handleBackToHome} />;
  }

  
  const filteredReportBoxes = reportBoxes.filter((box) =>
    box.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="tiger-reports-container">
      {/* Search Input and Clear Button */}
      <div className="search-container">
        <div className="search-input-wrapper">
          <Search className="search-icon" size={18} />
          <input
            type="text"
            placeholder="Search reports..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>
        {searchQuery && (
          <button className="clear-button" onClick={handleClearSearch}>
            <X size={18} />
            Clear
          </button>
        )}
      </div>

      {/* Simple Header Text */}
      <div className="simple-header-text">
        <p>
          Search your priority orders above by selecting the Order Status, Drawing Status, Material Requirement,
          Material Reconciliation, Billing Reports, Inspection Reports, Billing Report Measurement,Billing Data Wise Reports & More
        </p>
      </div>

      {/* Reports Grid - 4 boxes per row */}
      <div className="bear-reports-grid-compressed">
        {filteredReportBoxes.length > 0 ? (
          // Split filtered boxes into groups of 4
          Array(Math.ceil(filteredReportBoxes.length / 4))
            .fill()
            .map((_, index) => (
              <div className="reports-grid-row" key={index}>
                {filteredReportBoxes
                  .slice(index * 4, index * 4 + 4)
                  .map((box) => (
                    <RestrictedRoles
  key={box.id}
  allowedRoles={["admin", "super admin", "security admin", "production", "read-only"]}>
                    <div
                      className={`fox-report-box-compressed ${box.color}`}
                      onClick={() => handleReportClick(box.id)}>
                      <div className={`deer-report-icon-compressed ${box.color}`}>{box.icon}</div>
                      <div className="rabbit-report-content-compressed">
                        <span className="rabbit-report-title-compressed">{box.title}</span>
                      </div>
                      <ChevronDown className="eagle-report-arrow-compressed" />
                    </div>
                    </RestrictedRoles>
                  ))}
              </div>
            ))
        ) : (
          <div className="no-results">No reports found matching your search.</div>
        )}
      </div>

      {loading && (
        <div className="shark-loading-section">
          <div className="whale-loading-spinner"></div>
          <span>Loading {currentReport?.title}...</span>
        </div>
      )}
    </div>
  );
};

export default ReportsMain;