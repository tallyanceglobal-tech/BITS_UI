import React, { useState, useEffect,useMemo} from 'react';
import { IoMdCloudDownload } from "react-icons/io";
import { FaSearch, FaTimes } from "react-icons/fa";
import api from "../config/apiinstance";
import '../Design Component/analyticsoverviewdesign.css';
import API_NATURAL from '../config/api';

const API_DASHBOARD = `${API_NATURAL.MAIN_API}/api/V2.0`;

const AnalyticsDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [countedValues, setCountedValues] = useState({
    workOrders: 0,
    totalBilling: 0,
    totalDrawings: 0,
    clientEngagements: 0,
    pendingApprovals: 0,
    completedTasks: 0,
  });
  const [chartAnimationStart, setChartAnimationStart] = useState(false);
  const [totalDrawingWeightMT, setTotalDrawingWeightMT] = useState("0.0");
const [displayDrawingWeight, setDisplayDrawingWeight] = useState("0.0");

  useEffect(() => {
    const timer = setTimeout(() => setChartAnimationStart(true), 500);
    return () => clearTimeout(timer);
  }, []);

  const formatCurrency = (value) => {
    if (value >= 1000000) return (value / 1000000).toFixed(2) + 'm';
    if (value >= 1000) return (value / 1000).toFixed(0) + 'k';
    return value.toString();
  };

  const getStatusProgress = (status) => {
    switch (status) {
      case 'Approved':
        return { percent: 100, color: '#28a745' };
      case 'In Progress':
        return { percent: 50, color: '#ffc107' };
      case 'Pending':
        return { percent: 25, color: '#fd7e14' };
      case 'Overdue':
        return { percent: 0, color: '#dc3545' };
      default:
        return { percent: 0, color: '#6c757d' };
    }
  };

  const [workOrderCount, setWorkOrderCount] = useState(0);
  const [displayCount, setDisplayCount] = useState(0);
  const [fabricationWeightMT, setFabricationWeightMT] = useState("0.0");
  const [displayFabricationWeight, setDisplayFabricationWeight] = useState("0.0");
  const [billingOverviewData, setBillingOverviewData] = useState([]);
  const [originalBillingData, setOriginalBillingData] = useState([]);
  const [detailedBillingData, setDetailedBillingData] = useState([]);
  const [invoiceData, setInvoiceData] = useState([]);
  const [loadingInvoices, setLoadingInvoices] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [currentPageDetailed, setCurrentPageDetailed] = useState(1);
  const [currentPageInvoice, setCurrentPageInvoice] = useState(1);
  const [loadingTable, setLoadingTable] = useState(true);
  const [loadingDetailed, setLoadingDetailed] = useState(true);
  const [showSearch, setShowSearch] = useState(false);
  const [plantLocations, setPlantLocations] = useState([]);
  const [selectedPlant, setSelectedPlant] = useState("");
  const [highlightedPlants, setHighlightedPlants] = useState(new Set());
  const itemsPerPage = 10;

  const [openDropdown, setOpenDropdown] = useState(null);
  const [customerSearch, setCustomerSearch] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [reportSearch, setReportSearch] = useState("");
  const [moduleSearch, setModuleSearch] = useState("");

  const totalBillingSubtotal = useMemo(() => 
    billingOverviewData.reduce((sum, item) => sum + item.subtotal, 0),
    [billingOverviewData]
  );

  const totalBillingInMT = useMemo(() => 
    (totalBillingSubtotal / 1000000).toFixed(1),
    [totalBillingSubtotal]
  );

  const [displayTotalBilling, setDisplayTotalBilling] = useState("0.0");

  useEffect(() => {
    const controller = new AbortController();
    const fetchWorkOrderCount = async () => {
      try {
        const res = await api.get(`${API_DASHBOARD}/getAllBitsHeaders/details`, { signal: controller.signal });
        const count = Array.isArray(res.data) ? res.data.length : 0;
        setWorkOrderCount(count);
      } catch (error) {
        if (error.name !== "CanceledError") setWorkOrderCount(0);
      }
    };
    fetchWorkOrderCount();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const fetchFabricationWeight = async () => {
      try {
        const res = await api.get(`${API_DASHBOARD}/getAllFabricationEntries/details`, { signal: controller.signal });
        const entries = Array.isArray(res.data) ? res.data : res.data?.data || [];
        const totalKg = entries.reduce(
          (sum, item) => sum + Number(item.totalMarkedWgt ?? item.total_marked_wgt ?? 0),
          0,
        );
        setFabricationWeightMT((totalKg / 1000).toFixed(1));
      } catch (error) {
        if (error.name !== "CanceledError") setFabricationWeightMT("0.0");
      }
    };
    fetchFabricationWeight();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const fetchBillingOverview = async () => {
      setLoadingTable(true);
      try {
        const res = await api.get(`${API_DASHBOARD}/getBillingOverview/details`, { signal: controller.signal });
        const processed = res.data.map((item) => ({
          plant_location: item.plant_location ?? "N/A",
          work_order: item.work_order ?? "N/A",
          completion_date: formatTimestamp(item.completion_date),
          work_order_date: formatTimestamp(item.work_order_date),
          subtotal: Number(item.subtotal ?? 0),
          gst: item.gst ?? "18%",
          total: Number(item.total ?? 0),
        }));
        processed.sort((a, b) => b.work_order.localeCompare(a.work_order));
        setBillingOverviewData(processed);
        setOriginalBillingData(processed);
      } catch (error) {
        if (error.name !== "CanceledError") {
          setBillingOverviewData([]);
          setOriginalBillingData([]);
        }
      } finally {
        setLoadingTable(false);
      }
    };
    fetchBillingOverview();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const fetchPlantLocations = async () => {
      try {
        const res = await api.get(`${API_DASHBOARD}/getDistinctPlantLocationsAsClients/details`);
        setPlantLocations(Array.isArray(res.data) ? res.data : []);
      } catch (error) {
        setPlantLocations([]);
      }
    };
    fetchPlantLocations();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const fetchDetailedBilling = async () => {
      setLoadingDetailed(true);
      try {
        const res = await api.get(`${API_DASHBOARD}/getDetailedBillingOverview/details`, {
          signal: controller.signal,
        });
        const processed = res.data.map((item) => ({
          plant_location: item.plant_location ?? "N/A",
          work_order: item.work_order ?? "N/A",
          drawing_no: item.drawing_no ?? "N/A",
          building_name: item.building_name ?? "N/A",
          mark_no: item.mark_no ?? "N/A",
          marked_qty: Number(item.marked_qty ?? 0),
          total_marked_wgt: Number(item.total_marked_wgt ?? 0),
          fabrication_marked_qty: Number(item.fabrication_marked_qty ?? 0),
          fabrication_total_wgt: Number(item.fabrication_total_wgt ?? 0),
        }));
        setDetailedBillingData(processed);
      } catch (error) {
        if (error.name !== "CanceledError") {
          setDetailedBillingData([]);
        }
      } finally {
        setLoadingDetailed(false);
      }
    };
    fetchDetailedBilling();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const fetchInvoices = async () => {
      setLoadingInvoices(true);
      try {
        const res = await api.get(`${API_DASHBOARD}/invoice-billing/download/files`, { signal: controller.signal });
        const processed = Array.isArray(res.data)
          ? res.data.map((item) => ({
              id: item.id,
              clientName: item.clientName ?? "N/A",
              workOrder: item.workOrder ?? "N/A",
              raNo: item.raNo ?? "N/A",
              invoiceNumber: item.invoiceNumber ?? "N/A",
              invoiceDate: formatInvoiceDate(item.invoiceDate),
              totalBeforeTax: Number(item.totalBeforeTax ?? 0),
              totalTaxGst: Number(item.totalTaxGst ?? 0),
              totalAfterTax: Number(item.totalAfterTax ?? 0),
              invoiceFileName: item.invoiceFileName ?? "",
            }))
          : [];
        setInvoiceData(processed);
      } catch (error) {
        if (error.name !== "CanceledError") {
          setInvoiceData([]);
        }
      } finally {
        setLoadingInvoices(false);
      }
    };
    fetchInvoices();
    return () => controller.abort();
  }, []);

  const formatTimestamp = (ts) => {
    if (!ts) return "N/A";
    if (typeof ts === "number") {
      const date = new Date(ts);
      return `${date.getDate().toString().padStart(2, "0")}-${(date.getMonth() + 1).toString().padStart(2, "0")}-${date.getFullYear()}`;
    }
    return "Invalid Date";
  };

  const formatInvoiceDate = (dateStr) => {
    if (!dateStr) return "N/A";
    try {
      const date = new Date(dateStr);
      return `${date.getDate().toString().padStart(2, "0")}-${(date.getMonth() + 1).toString().padStart(2, "0")}-${date.getFullYear()}`;
    } catch {
      return dateStr;
    }
  };

  useEffect(() => {
    if (workOrderCount === 0) {
      setDisplayCount(0);
      return;
    }
    let current = 0;
    const increment = Math.ceil(workOrderCount / 60);
    const interval = setInterval(() => {
      current += increment;
      if (current >= workOrderCount) {
        setDisplayCount(workOrderCount);
        clearInterval(interval);
      } else {
        setDisplayCount(current);
      }
    }, 30);
    return () => clearInterval(interval);
  }, [workOrderCount]);

  useEffect(() => {
    if (fabricationWeightMT === "0.0") {
      setDisplayFabricationWeight("0.0");
      return;
    }
    let current = 0.0;
    const target = parseFloat(fabricationWeightMT);
    const increment = target / 60;
    const interval = setInterval(() => {
      current += increment;
      if (current >= target) {
        setDisplayFabricationWeight(target.toFixed(1));
        clearInterval(interval);
      } else {
        setDisplayFabricationWeight(current.toFixed(1));
      }
    }, 30);
    return () => clearInterval(interval);
  }, [fabricationWeightMT]);

  useEffect(() => {
    if (totalBillingInMT === "0.0") {
      setDisplayTotalBilling("0.0");
      return;
    }
    let current = 0.0;
    const target = parseFloat(totalBillingInMT);
    const increment = target / 60;
    const interval = setInterval(() => {
      current += increment;
      if (current >= target) {
        setDisplayTotalBilling(target.toFixed(1));
        clearInterval(interval);
      } else {
        setDisplayTotalBilling(current.toFixed(1));
      }
    }, 30);
    return () => clearInterval(interval);
  }, [totalBillingInMT]);

  const handleDownloadInvoice = (invoiceFileName) => {
    if (!invoiceFileName) {
      alert("No file available for download");
      return;
    }
    const link = document.createElement("a");
    link.href = invoiceFileName;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSearchPlant = () => {
    if (!selectedPlant) {
      setBillingOverviewData(originalBillingData);
      setHighlightedPlants(new Set());
      return;
    }

    const matching = [];
    const nonMatching = [];
    originalBillingData.forEach((row) => {
      if (row.plant_location === selectedPlant) {
        matching.push(row);
      } else {
        nonMatching.push(row);
      }
    });

    setBillingOverviewData([...matching, ...nonMatching]);
    setHighlightedPlants(new Set(matching.map((row) => row.plant_location)));
    setCurrentPage(1);
  };

  const uniqueCustomers = [...new Set(billingOverviewData.map(row => row.plant_location).filter(Boolean))];
  const uniqueOrders = [...new Set(billingOverviewData.map(row => row.work_order).filter(Boolean))];
  const reportsOptions = [
    "Order status",
    "Drawing status",
    "Material Requirement",
    "Material Reconciliation",
    "Billing Reports",
    "Inspection Reports",
    "Measurement Reports",
    "Date Wise Reports"
  ];
  const modulesOptions = [
    "Fabrication",
    "Erection",
    "Alignment",
    "Painting",
    "Drawing Entry",
    "PreFabricated"
  ];

  const filteredCustomers = uniqueCustomers.filter(c => c.toLowerCase().includes(customerSearch.toLowerCase()));
  const filteredOrders = uniqueOrders.filter(o => o.toLowerCase().includes(orderSearch.toLowerCase()));
  const filteredReports = reportsOptions.filter(r => r.toLowerCase().includes(reportSearch.toLowerCase()));
  const filteredModules = modulesOptions.filter(m => m.toLowerCase().includes(moduleSearch.toLowerCase()));

  const handleCustomerClick = (customer) => {
    window.open(`/poentry-table?search=${encodeURIComponent(customer)}`, '_blank');
  };

  const handleOrderClick = (order) => {
    window.open(`/poentry-table?search=${encodeURIComponent(order)}`, '_blank');
  };

  const handleReportClick = (report) => {
    const reportRoutes = {
      "Order status": "/orderstatusreport",
      "Drawing status": "/drawingstatusreport",
      "Material Requirement": "/materialrequirementreport",
      "Material Reconciliation": "/materialreconciliation",
      "Billing Reports": "/billingreports",
      "Inspection Reports": "/inspection/report/bellaryinfotech/billing/software",
      "Measurement Reports": "/reportproductionresult",
      "Date Wise Reports": "/datewisereportselection"
    };

    const path = reportRoutes[report];
    if (path) {
      window.open(path, '_blank');
    }
  };

  const totalPages = Math.ceil(billingOverviewData.length / itemsPerPage);
  const paginatedData = billingOverviewData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const totalPagesDetailed = Math.ceil(detailedBillingData.length / itemsPerPage);
  const paginatedDetailed = detailedBillingData.slice(
    (currentPageDetailed - 1) * itemsPerPage,
    currentPageDetailed * itemsPerPage,
  );

  const totalPagesInvoice = Math.ceil(invoiceData.length / itemsPerPage);
  const paginatedInvoices = invoiceData.slice(
    (currentPageInvoice - 1) * itemsPerPage,
    currentPageInvoice * itemsPerPage,
  );

  const [livePerformanceData, setLivePerformanceData] = useState([]);
  useEffect(() => {
    const interval = setInterval(() => {
      setLivePerformanceData((prev) => {
        const newData = [...prev];
        const randomChange = (Math.random() - 0.5) * 10;
        const lastValue = newData.length ? newData[newData.length - 1].value : 200;
        newData.push({
          time: `Day ${newData.length + 1}`,
          value: Math.max(200, Math.min(500, lastValue + randomChange)),
        });
        if (newData.length > 20) newData.shift();
        return newData;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

 useEffect(() => {
  const controller = new AbortController();

  const fetchTotalDrawingWeight = async () => {
    try {
      const res = await api.get(
        `${API_DASHBOARD}/getTotalMarkedWeightSum`,
        { signal: controller.signal }
      );

      console.log("Total Marked Weight Sum (kg) from backend:", res.data);

      // Backend returns BigDecimal → usually as string or number
      const totalKg = Number(res.data ?? 0);
      
      if (isNaN(totalKg)) {
        console.warn("Invalid sum received:", res.data);
        setTotalDrawingWeightMT("0.0");
        return;
      }

      const totalMT = (totalKg / 1000).toFixed(1);
      console.log("Final Total in MT:", totalMT);

      setTotalDrawingWeightMT(totalMT);
    } catch (error) {
      console.error("Error fetching total drawing weight sum:", error);
      if (error.name !== "CanceledError") {
        setTotalDrawingWeightMT("0.0");
      }
    }
  };

  fetchTotalDrawingWeight();

  return () => controller.abort();
}, []);
 

useEffect(() => {
  if (totalDrawingWeightMT === "0.0") {
    setDisplayDrawingWeight("0.0");
    return;
  }

  let current = 0.0;
  const target = parseFloat(totalDrawingWeightMT);
  const increment = target / 60;

  const interval = setInterval(() => {
    current += increment;
    if (current >= target) {
      setDisplayDrawingWeight(target.toFixed(1));
      clearInterval(interval);
    } else {
      setDisplayDrawingWeight(current.toFixed(1));
    }
  }, 30);

  return () => clearInterval(interval);
}, [totalDrawingWeightMT]);

  const cashFlowMonths = livePerformanceData.map(d => d.time);
  const cashFlowData = livePerformanceData.map(d => d.value);
  const cumulative = cashFlowData.reduce((acc, curr) => {
    const last = acc.length ? acc[acc.length - 1] : 0;
    acc.push(last + curr);
    return acc;
  }, []);
  const maxCum = cumulative[cumulative.length - 1] || 1;
  const maxValue = Math.max(...cashFlowData) || 1;

  const financeData = billingOverviewData.slice(0, 4).map((item, idx) => ({
    project: item.work_order,
    budget: item.total,
    spent: item.subtotal,
  }));

  const projectPhases = billingOverviewData.slice(0, 5).map((item, idx) => ({
    name: item.work_order,
    phases: ['Plan', 'Design', 'Approval', 'Execution', 'Delivery'].slice(0, (idx % 5) + 3),
  }));

  const handleCreateLedger = () => {
    window.open('/client/management', '_blank');
  };

  return (
    <div className="puma-main-wrapper">
      <div className="lion-header-dark">
        <div className="tiger-logo-section">
          
          <span className="elephant-company-name">Bellary Infotech Solutions</span>
        </div>
        <div className="giraffe-header-right">
          {/* <span className="cheetah-username">Demo Mastt</span> */}
          {/* <span className="leopard-user-id">Test Psy - Id</span> */}
        </div>
      </div>

      <div className="rhino-nav-section">
        <div className="hippo-tabs-wrapper">
          <div
            className={`ostrich-tab ${activeTab === 'dashboard' ? 'ostrich-active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </div>
          <div
            className={`ostrich-tab ${activeTab === 'navigation' ? 'ostrich-active' : ''}`}
            onClick={() => setActiveTab('navigation')}
          >
            Simple Navigation
          </div>
          <div
            className={`ostrich-tab ${activeTab === 'workorder' ? 'ostrich-active' : ''}`}
            onClick={() => setActiveTab('workorder')}
          >
            Create Work order
          </div>
          <div
            className={`ostrich-tab ${activeTab === 'reports' ? 'ostrich-active' : ''}`}
            onClick={() => setActiveTab('reports')}
          >
            Review Reports
          </div>
        </div>

        <div className="peacock-controls-group">
          <button className="crane-button crane-ledger" onClick={handleCreateLedger}>Create Ledger</button>
          <button className="crane-button crane-workorder">Create Work Order</button>
          <button className="crane-button crane-invoices">Review Invoices</button>
        </div>
      </div>

      {activeTab === 'navigation' && (
        <div className="nsn-container">
          <div className="nsn-card">
            <button 
              className="nsn-card-title" 
              onClick={() => setOpenDropdown(openDropdown === "customers" ? null : "customers")}
            >
              Customers
              <span className="nsn-arrow">{openDropdown === "customers" ? '▲' : '▼'}</span>
            </button>
            {openDropdown === "customers" && (
              <div className="nsn-dropdown">
                <input
                  type="text"
                  placeholder="Search customers..."
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  className="nsn-search-input"
                />
                <ul className="nsn-list">
                  {filteredCustomers.map((customer, idx) => (
                    <li key={idx}>
                      <span 
                        className="nsn-link" 
                        style={{ cursor: "pointer" }}
                        onClick={() => handleCustomerClick(customer)}
                      >
                        {customer}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="nsn-card">
            <button 
              className="nsn-card-title" 
              onClick={() => setOpenDropdown(openDropdown === "orders" ? null : "orders")}
            >
              Orders
              <span className="nsn-arrow">{openDropdown === "orders" ? '▲' : '▼'}</span>
            </button>
            {openDropdown === "orders" && (
              <div className="nsn-dropdown">
                <input
                  type="text"
                  placeholder="Search orders..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="nsn-search-input"
                />
                <ul className="nsn-list">
                  {filteredOrders.map((order, idx) => (
                    <li key={idx}>
                      <span 
                        className="nsn-link" 
                        style={{ cursor: "pointer" }}
                        onClick={() => handleOrderClick(order)}
                      >
                        {order}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="nsn-card">
            <button 
              className="nsn-card-title" 
              onClick={() => setOpenDropdown(openDropdown === "reports" ? null : "reports")}
            >
              Reports
              <span className="nsn-arrow">{openDropdown === "reports" ? '▲' : '▼'}</span>
            </button>
            {openDropdown === "reports" && (
              <div className="nsn-dropdown">
                <input
                  type="text"
                  placeholder="Search reports..."
                  value={reportSearch}
                  onChange={(e) => setReportSearch(e.target.value)}
                  className="nsn-search-input"
                />
                <ul className="nsn-list">
                  {filteredReports.map((report, idx) => (
                    <li key={idx}>
                      <span 
                        className="nsn-link" 
                        style={{ cursor: "pointer" }}
                        onClick={() => handleReportClick(report)}
                      >
                        {report}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="nsn-card">
            <button 
              className="nsn-card-title" 
              onClick={() => setOpenDropdown(openDropdown === "modules" ? null : "modules")}
            >
              Modules
              <span className="nsn-arrow">{openDropdown === "modules" ? '▲' : '▼'}</span>
            </button>
            {openDropdown === "modules" && (
              <div className="nsn-dropdown">
                <input
                  type="text"
                  placeholder="Search modules..."
                  value={moduleSearch}
                  onChange={(e) => setModuleSearch(e.target.value)}
                  className="nsn-search-input"
                />
                <ul className="nsn-list">
                  {filteredModules.map((module, idx) => (
                    <li key={idx}>
                      <span className="nsn-link">{module}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'dashboard' && (
        <>
          <div className="penguin-kpi-section">
            <div className="parrot-kpi-card parrot-yellow">
              <div className="flamingo-label">Work Orders</div>
              <div className="swan-value">{displayCount}</div>
            </div>
           <div className="parrot-kpi-card parrot-blue">
  <div className="flamingo-label">Total Drawing Weight</div>
  <div className="swan-value">{displayDrawingWeight} MT</div>
</div>
            <div className="parrot-kpi-card parrot-teal">
              <div className="flamingo-label">Total Drawing Entries</div>
              <div className="swan-value">{detailedBillingData.length}</div>
            </div>
            <div className="parrot-kpi-card parrot-lightblue">
              <div className="flamingo-label">Client Engagements</div>
              <div className="swan-value">{plantLocations.length}</div>
            </div>
            <div className="parrot-kpi-card parrot-orange">
              <div className="flamingo-label">Pending Approvals</div>
              <div className="swan-value">{countedValues.pendingApprovals}</div>
            </div>
            <div className="parrot-kpi-card parrot-green">
              <div className="flamingo-label">Completed Tasks</div>
              <div className="swan-value">{countedValues.completedTasks}%</div>
            </div>
          </div>

          <div className="dolphin-charts-wrapper">
            <div className="orca-map-box">
              <h3 className="whale-title">Project Locations</h3>
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d123245.17595818924!2d76.7506931811949!3d15.135715590748598!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bb7115ff31ebc95%3A0x275d19537a3adbd6!2sBallari%2C%20Karnataka!5e0!3m2!1sen!2sin!4v1771826525522!5m2!1sen!2sin"
                width="100%"
                height="240"
                style={{ border: 0, borderRadius: '8px' }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Project Location Map"
              />
            </div>

            <div className="otter-phases-box">
              <h3 className="whale-title">Finance Bar Chart by Project</h3>
              <div className="raccoon-bars-grid-compact">
                {financeData.map((data, idx) => {
                  const percentage = (data.spent / data.budget) * 100;
                  return (
                    <div key={idx} className="fox-bar-item-compact">
                      <div className="weasel-bar-label-compact">{data.project}</div>
                      <div className="hamster-bar-track-compact">
                        <div
                          className={`chipmunk-bar-fill bar-${idx}`}
                          style={{
                            width: chartAnimationStart ? `${percentage}%` : '0%',
                            transition: 'width 2s cubic-bezier(0.34, 1.56, 0.64, 1)',
                          }}
                        />
                      </div>
                      <div className="hedgehog-bar-info-compact">
                        <span>₹{formatCurrency(data.spent)}</span>
                      </div>
                      <div className="pie-chart">
                        <div className="pie" style={{ background: `conic-gradient(#3498db 0% ${percentage}%, #e0e0e0 ${percentage}% 100%)` }}></div>
                        <div className="pie-label">{percentage.toFixed(0)}%</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="emu-table-section">
            <h3 className="whale-title">Work Orders Details</h3>
            <div className="cassowary-table-wrapper">
              <div style={{ marginTop: "10px", display: "flex", gap: "10px", padding: "0 8px", alignItems: "center" }}>
                {showSearch ? (
                  <>
                    
                    <button
                      onClick={handleSearchPlant}
                      style={{
                        padding: "6px 14px",
                        background: "#2563eb",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                      }}
                    >
                      Search
                    </button>
                    <button
                      onClick={() => {
                        setShowSearch(false);
                        setSelectedPlant("");
                        setBillingOverviewData(originalBillingData);
                        setHighlightedPlants(new Set());
                      }}
                      style={{
                        padding: "6px",
                        background: "#ef4444",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "32px",
                        height: "32px"
                      }}
                    >
                      <FaTimes />
                    </button>
                  </>
                ) : (
                  <FaSearch
                    style={{ cursor: "pointer", fontSize: "16px", color: "#2563eb" }}
                    onClick={() => setShowSearch(true)}
                  />
                )}
              </div>
              <table className="kiwi-data-table">
                <thead className="heron-table-head">
                  <tr>
                    <th></th>
                    <th>Client Name</th>
                    <th>Work Order</th>
                    <th>Completion Date</th>
                    <th>WO Date</th>
                    <th>Subtotal</th>
                    <th>GST</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody className="albatross-table-body">
                  {loadingTable ? (
                    <tr><td colSpan="9" style={{ textAlign: "center" }}>Loading...</td></tr>
                  ) : paginatedData.length === 0 ? (
                    <tr><td colSpan="9" style={{ textAlign: "center" }}>No data</td></tr>
                  ) : paginatedData.map((row, idx) => {
                    const { percent, color } = getStatusProgress('Approved');  
                    return (
                      <tr key={idx} className="cormorant-row" style={{ backgroundColor: highlightedPlants.has(row.plant_location) ? "yellow" : "inherit" }}>
                        <td><input type="checkbox" /></td>
                        <td>{row.plant_location}</td>
                        <td className="vulture-id">{row.work_order}</td>
                        <td>{row.completion_date}</td>
                        <td>{row.work_order_date}</td>
                        <td className="raven-currency">₹{row.subtotal.toLocaleString()}</td>
                        <td className="raven-currency">{row.gst}</td>
                        <td className="raven-currency raven-total">₹{row.total.toLocaleString()}</td>
                        <td className="proficiency-cell">
                          <div className="proficiency-bar">
                            <div className="proficiency-fill" style={{ width: `${percent}%`, backgroundColor: color }}></div>
                          </div>
                          <span className="proficiency-percent">{percent}%</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {totalPages > 1 && (
                <div className="ad-pagination">
                  {Array.from({ length: totalPages }, (_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => setCurrentPage(i + 1)}
                      className={currentPage === i + 1 ? "active" : ""}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="emu-table-section">
            <h3 className="whale-title">Drawing Entry Overview</h3>
            <div className="cassowary-table-wrapper">
              <table className="kiwi-data-table">
                <thead className="heron-table-head">
                  <tr>
                    <th></th>
                    <th>Client Name</th>
                    <th>Work Order</th>
                    <th>Drawing No</th>
                    <th>Building Name</th>
                    <th>Mark No</th>
                    <th>Mark Qty</th>
                    <th>Total Mark Weight</th>
                    <th>Fab Qty</th>
                    <th>Fab Weight</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody className="albatross-table-body">
                  {loadingDetailed ? (
                    <tr><td colSpan="11" style={{ textAlign: "center" }}>Loading...</td></tr>
                  ) : paginatedDetailed.length === 0 ? (
                    <tr><td colSpan="11" style={{ textAlign: "center" }}>No data</td></tr>
                  ) : paginatedDetailed.map((row, idx) => {
                    const { percent, color } = getStatusProgress('Approved'); // Adapt as needed
                    return (
                      <tr key={idx} className="cormorant-row">
                        <td><input type="checkbox" /></td>
                        <td>{row.plant_location}</td>
                        <td>{row.work_order}</td>
                        <td>{row.drawing_no}</td>
                        <td>{row.building_name}</td>
                        <td>{row.mark_no}</td>
                        <td>{row.marked_qty}</td>
                        <td>{row.total_marked_wgt}</td>
                        <td>{row.fabrication_marked_qty}</td>
                        <td>{row.fabrication_total_wgt}</td>
                        <td className="proficiency-cell">
                          <div className="proficiency-bar">
                            <div className="proficiency-fill" style={{ width: `${percent}%`, backgroundColor: color }}></div>
                          </div>
                          <span className="proficiency-percent">{percent}%</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {totalPagesDetailed > 1 && (
                <div className="ad-pagination">
                  {Array.from({ length: totalPagesDetailed }, (_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => setCurrentPageDetailed(i + 1)}
                      className={currentPageDetailed === i + 1 ? "active" : ""}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="emu-table-section">
            <h3 className="whale-title">Invoice Overview</h3>
            <div className="cassowary-table-wrapper">
              <table className="kiwi-data-table">
                <thead className="heron-table-head">
                  <tr>
                    <th></th>
                    <th>Client Name</th>
                    <th>Work Order</th>
                    <th>RA NO</th>
                    <th>Invoice Date</th>
                    <th>Invoice No</th>
                    <th>Before Tax</th>
                    <th>Total GST</th>
                    <th>After GST</th>
                    <th>Download</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody className="albatross-table-body">
                  {loadingInvoices ? (
                    <tr><td colSpan="11" style={{ textAlign: "center" }}>Loading...</td></tr>
                  ) : paginatedInvoices.length === 0 ? (
                    <tr><td colSpan="11" style={{ textAlign: "center" }}>No data</td></tr>
                  ) : paginatedInvoices.map((invoice, idx) => {
                    const { percent, color } = getStatusProgress('Approved'); // Adapt as needed
                    return (
                      <tr key={idx} className="cormorant-row">
                        <td><input type="checkbox" /></td>
                        <td>{invoice.clientName}</td>
                        <td>{invoice.workOrder}</td>
                        <td>{invoice.raNo}</td>
                        <td>{invoice.invoiceDate}</td>
                        <td>{invoice.invoiceNumber}</td>
                        <td className="raven-currency">₹{invoice.totalBeforeTax.toLocaleString()}</td>
                        <td className="raven-currency">₹{invoice.totalTaxGst.toLocaleString()}</td>
                        <td className="raven-currency raven-total">₹{invoice.totalAfterTax.toLocaleString()}</td>
                        <td>
                          <button
                            className="ad-download-icon"
                            title="Download Invoice PDF"
                            onClick={() => handleDownloadInvoice(invoice.invoiceFileName)}
                          >
                            <IoMdCloudDownload size={16} />
                          </button>
                        </td>
                        <td className="proficiency-cell">
                          <div className="proficiency-bar">
                            <div className="proficiency-fill" style={{ width: `${percent}%`, backgroundColor: color }}></div>
                          </div>
                          <span className="proficiency-percent">{percent}%</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {totalPagesInvoice > 1 && (
                <div className="ad-pagination">
                  {Array.from({ length: totalPagesInvoice }, (_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => setCurrentPageInvoice(i + 1)}
                      className={currentPageInvoice === i + 1 ? "active" : ""}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="bottom-charts-wrapper">
            <div className="project-phases-box">
              <h3 className="whale-title">Project Phases</h3>
              <div className="badger-phases-list">
                {projectPhases.map((project, idx) => (
                  <div key={idx} className="meerkat-phase-item">
                    <span className="mongoose-phase-name">{project.name}</span>
                    <div className="cobra-bars-container">
                      {project.phases.map((phase, phaseIdx) => (
                        <div
                          key={phaseIdx}
                          className={`python-phase-bar phase-${phaseIdx}`}
                          style={{ animationDelay: `${idx * 0.1 + phaseIdx * 0.05}s` }}
                          title={phase}
                        >
                          {phase}
                        </div>
                      ))}
                      <div className="today-line"></div>
                      <span className="today-label">Today</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="cash-flow-box">
              <h3 className="whale-title">Cash Flow</h3>
              <div className="canary-chart-container relative">
                <div className="left-axis">
                  <span className="axis-label" style={{ top: '0%' }}>$1,200k</span>
                  <span className="axis-label" style={{ top: '33%' }}>$800k</span>
                  <span className="axis-label" style={{ top: '66%' }}>$400k</span>
                  <span className="axis-label" style={{ bottom: '0%' }}>$0</span>
                </div>
                <div className="lark-bars-grid">
                  {cashFlowData.map((value, idx) => {
                    const height = (value / maxValue) * 100;
                    return (
                      <div key={idx} className="finch-bar-column">
                        <div
                          className={`oriole-bar oriole-${idx}`}
                          style={{
                            height: chartAnimationStart ? `${height}%` : '0%',
                            transition: 'height 2s cubic-bezier(0.34, 1.56, 0.64, 1)',
                            transitionDelay: `${idx * 0.05}s`,
                          }}
                        />
                        <span className="thrush-month-label">{cashFlowMonths[idx]}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="right-axis">
                  <span className="axis-label" style={{ top: '0%' }}>$1,200k</span>
                  <span className="axis-label" style={{ top: '33%' }}>$800k</span>
                  <span className="axis-label" style={{ top: '66%' }}>$400k</span>
                  <span className="axis-label" style={{ bottom: '0%' }}>$0</span>
                </div>
                <svg className="cumulative-svg">
                  <polyline
                    fill="none"
                    stroke="#ffd700"
                    strokeWidth="3"
                    points={cumulative.map((val, idx) => {
                      const x = (idx / (cumulative.length - 1)) * 100;
                      const y = 100 - (val / maxCum * 100);
                      return `${x},${y}`;
                    }).join(' ')}
                  />
                </svg>
                {cumulative.map((val, idx) => (
                  <span
                    key={idx}
                    className="cum-label"
                    style={{
                      left: `${(idx / (cumulative.length - 1)) * 100}%`,
                      top: `${100 - (val / maxCum * 100) - 5}%`,
                    }}
                  >
                    ${formatCurrency(val)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AnalyticsDashboard;