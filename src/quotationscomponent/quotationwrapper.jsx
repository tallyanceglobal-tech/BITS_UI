import React, { useState } from "react";
import { Search, X, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";  
import QuotateWorkOrder from "../quotationscomponent/workorderquotate";
import QuotateforRent from "../quotationscomponent/rentalsquotate";
import "../quotationsdesingcomponent/quotationdesignwrapper.css";
import { FaBorderStyle } from "react-icons/fa";
import SearchRefWorkOrder from "../quotationscomponent/getquotateworkorder";
import { BsQuestionCircleFill } from "react-icons/bs";
import RestrictedRoles from "../restrictedrolescomponent/restrictedrolescode";


const QuotationWrapper = () => {
  const [currentView, setCurrentView] = useState("home");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);

  const quotationBoxes = [
     {
      id: "search-ref",
      title: "SEARCH REFERENCE WORK ORDER",
      icon: <Search size={28} />,
      color: "purple",
      component: SearchRefWorkOrder,
    },
    {
      id: "workorder",
      title: "WORK ORDER QUOTATION",
      icon: <FaBorderStyle />,
      color: "blue",
      component: QuotateWorkOrder,
    },
    {
      id: "rentals",
      title: "RENTALS QUOTATION",
      icon: <ChevronDown />,
      color: "green",
      component: QuotateforRent,
    },
  ];

  const handleQuotationClick = (id) => {
    setLoading(true);
    setTimeout(() => {
      setCurrentView(id);
      setLoading(false);
    }, 300);
  };

  const handleBackToHome = () => {
    setCurrentView("home");
  };

  const handleClearSearch = () => {
    setSearchQuery("");
  };

  const filteredBoxes = quotationBoxes.filter((box) =>
    box.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (currentView !== "home") {
    const SelectedComponent = quotationBoxes.find((b) => b.id === currentView)?.component;

    if (SelectedComponent) {
      return <SelectedComponent onBack={handleBackToHome} />;
    }
  }

  return (
    <div className="tiger-reports-container">
      <div className="search-container">
        <div className="search-input-wrapper">
          <Search className="search-icon" size={18} />
          <input
            type="text"
            placeholder="Search quotations..."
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

      <div className="simple-header-text">
        <p>Select the type of quotation you want to work with</p>
      </div>

      <div className="bear-reports-grid-compressed">
        {filteredBoxes.length > 0 ? (
          <div className="reports-grid-row">
            {filteredBoxes.map((box) => {
  const boxDiv = (
    <div
      className={`fox-report-box-compressed ${box.color}`}
      onClick={() => handleQuotationClick(box.id)}
    >
      <div className={`deer-report-icon-compressed ${box.color}`}>
        {box.icon}
      </div>
      <div className="rabbit-report-content-compressed">
        <span className="rabbit-report-title-compressed">{box.title}</span>
      </div>
      <ChevronDown className="eagle-report-arrow-compressed" />
    </div>
  )

  if (box.id === "search-ref") {
    return (
      <RestrictedRoles
        key={box.id}
        allowedRoles={["admin", "super admin", "security admin", "production", "read-only"]}
      >
        {boxDiv}
      </RestrictedRoles>
    )
  }

  return <div key={box.id}>{boxDiv}</div>
})}
          </div>
        ) : (
          <div className="no-results">No matching quotations found</div>
        )}
      </div>

      {loading && (
        <div className="shark-loading-section">
          <div className="whale-loading-spinner"></div>
          <span>Loading...</span>
        </div>
      )}
    </div>
  );
};

export default QuotationWrapper;