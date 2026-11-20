import React from "react";
import { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom"; 
import { CreditCard, TrendingUp, Sliders, FileText, Bell, Settings, LogOut, User, Menu, X, AlertTriangle, UserCircle, Edit, Package, PenTool, Database, ArrowLeft, PanelLeft, PanelRight } from "lucide-react";
import { FcDataSheet, FcInspection } from "react-icons/fc";
import { TrendingUpDown } from "lucide-react";
import { MdRawOff } from "react-icons/md";
import { AiFillHome } from "react-icons/ai";
import { LiaBorderStyleSolid } from "react-icons/lia";
import { BsFillFileSpreadsheetFill } from "react-icons/bs";
import { Link } from "react-router-dom";
import { MdAccountCircle } from "react-icons/md";
import { IoIosSettings } from "react-icons/io";
import { MdOutlineInsights } from "react-icons/md";
import "../Design Component/Dashboard.css";
import SettingsPage from "../Main Mech Component/Settings";
import LookupTable from "../Main Mech Component/LookUpTable";
import ErectionWrapper from "../ErectionNewComponent/ErectionWrapper.jsx";
import AlignmentDatabasesearch from "../AlignmentNewComponent/AlignmentDatabasesearch";
import PaintingDatabasesearch from "../PaintingComponent/Painting";
import BillingDatabasesearch from "../BillingNewComponent/BillingDatabasesearch";
import ReportsMain from "../ReportsNewComponent/ReportsMain";
import AssignRole from "../Main Mech Component/AssignRole";
import ActualNewAdmin from "../Main Mech Component/Newactualadmin.jsx";
import logo from "../assets/blogo.jpg";
import "../Design Component/logout-popup.css";
import "../Design Component/user-dropdown.css";
import "../Design Component/dashboard-fix.css";
import "../Design Component/useradmin.css";
import UserAdminTwo from "../Main Mech Component/UserAdministration";
import RoleUsers from "../Main Mech Component/Roleusers.jsx";
import TabWrapper from "../RawMeterialEntry Component/Tabwrapper.jsx";
import MainDrawingEntryApp from "../Drawing Entry Component/MainDrawingentrycomponent.jsx";
import ReportsInsights from "../reportsinsightscomponent/reportsinsightscode.jsx";
import InvoiceSelectionWrapper from "../InvoiceComponent/invoiceselectionwrapper.jsx";
import MainProductionWrapper from "../productionnewcomponent/mainproductionwrapper.jsx";
import { IoMdInformationCircle } from "react-icons/io";
import WorkOrderEntry from "../POEntry Component/Workorderentry.jsx";
import LedgerCreationWrapper from "../VendorComponent/Ledgerwrapper.jsx";
import ServiceEntry from "../servicecodeentrycomponent/servicecodenentry.jsx";
import AnalyticsDashboard from "../Main Mech Component/Analyticsoverview.jsx";
import RestrictedRoles from "../restrictedrolescomponent/restrictedrolescode.jsx";
import QuotationWrapper from "../quotationscomponent/quotationwrapper.jsx";
import EstimationQuotations from "../quotationscomponent/estimationquotationcomponent.jsx"
import api from "../config/apiinstance.js";
import API_NATURAL from "../config/api.js";
import InspectionReportWrapper from "../InspectionReportComponent/inspectionreportwrapper.jsx";
import ManageUsers from "../Main Mech Component/manageusers.jsx"
import ManageRoles from "../Main Mech Component/manageroles.jsx"
import ManagePermissions from '../Main Mech Component/managepermissions.jsx'
import { FaRegUser } from "react-icons/fa";
import { TfiControlEject } from "react-icons/tfi";

const COMPANY_LOGO= `${API_NATURAL.MAIN_API}`;

const URL_TO_MENU = {
  home: "home",
  dataentry: "dataentry",
  fabrication: "productionmanagement",
  erection: "erection",
  alignment: "alignment",
  painting: "painting",
  worksheets: "worksheets",
  inspectionreport: "inspectionreport",
  reports: "reports",
  invoices: "invoices",
  ledgercreation: "LedgerCreation",
  inventoryinfo: "inventoryinfo",
  settings: "seettings",
  notifications: "notifications",
  projectestimation: "projectestimation",
  quatations: "quatations",
  reportsinsights: "ReportsInsights",
  useradmin: "user-administration",
  admindashboard: "admin-dashboard",
};

const MENU_TO_URL = {
  home: "home",
  dataentry: "dataentry",
  fabrication: "productionmanagement",
  erection: "erection",
  alignment: "alignment",
  painting: "painting",
  worksheets: "worksheets",
  inspectionreport: "inspectionreport",
  reports: "reports",
  invoices: "invoices",
  LedgerCreation: "ledgercreation",
  inventoryinfo: "inventoryinfo",
  seettings: "settings",
  notifications: "notifications",
  projectestimation: "projectestimation",
  quatations: "quatations",
  ReportsInsights: "reportsinsights",
  "user-administration": "useradmin",
  "admin-dashboard": "admindashboard",
};

const SUBMENU_TO_URL = {
  "Work Order Entry": "workorderentry",
  "Drawing Entry": "drawingentry",
  "Raw Material Entry": "rawmaterialentry",
};

const URL_TO_SUBMENU = {
  workorderentry: "Work Order Entry",
  drawingentry: "Drawing Entry",
  rawmaterialentry: "Raw Material Entry",
};

const MainDashboard = () => {
  const navigate = useNavigate(); 
  const { token, menu: menuParam, submenu: submenuParam } = useParams();  

  const [isLoading, setIsLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("home");
  const [activeSubmenu, setActiveSubmenu] = useState("");
  const [showLogoutPopup, setShowLogoutPopup] = useState(false);
  const [customLogo, setCustomLogo] = useState(null);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showCoreLookup, setShowCoreLookup] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const fileInputRef = useRef(null);
  const userDropdownRef = useRef(null);
  const [showLinesAddParent, setShowLinesAddParent] = useState(false);
  const [showLinesAddChild, setShowLinesAddChild] = useState(false);
  const [selectedParentLine, setSelectedParentLine] = useState(null);
  const [username, setUsername] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showContent, setShowContent] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showSecondSidebar, setShowSecondSidebar] = useState(false);
  const [showOrderNumberDetails, setShowOrderNumberDetails] = useState(false);
  const [showChildLines, setShowChildLines] = useState(false);
  const [refreshLinesData, setRefreshLinesData] = useState(false);
  const [refreshChildLinesData, setRefreshChildLinesData] = useState(false);
  const [showUserAdministration, setShowUserAdministration] = useState(false);
  const [showAssignRole, setShowAssignRole] = useState(false);
  const [hideMainSidebar, setHideMainSidebar] = useState(false);
  const [showRoleUsers, setShowRoleUsers] = useState(false);
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);
  const [hoveredMenu, setHoveredMenu] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  const buildUrl = (menuSlug, submenuSlug = "") => {
    const base = `/software/bellarybillingapplication/user/dashboard/details/${token}`;
    if (!menuSlug) return base;
    if (submenuSlug) return `${base}/${menuSlug}/${submenuSlug}`;
    return `${base}/${menuSlug}`;
  };

  useEffect(() => {
    if (menuParam) {
      const resolvedMenu = URL_TO_MENU[menuParam] || "home";
      setActiveMenu(resolvedMenu);
      if (resolvedMenu === "dataentry") {
        setShowSecondSidebar(true);
        setHideMainSidebar(true);
      }
      if (resolvedMenu === "user-administration") {
        setShowUserAdministration(true);
        setShowContent(false);
      }
      if (resolvedMenu === "admin-dashboard") {
        setShowAdminDashboard(true);
        setShowContent(false);
      }
    }
    if (submenuParam) {
      const resolvedSubmenu = URL_TO_SUBMENU[submenuParam] || "";
      setActiveSubmenu(resolvedSubmenu);
    }
  }, []);

  const isAdminUser = () => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        return userData.email === "info@bellaryinfotech.com";
      } catch (error) {
        console.error("Error parsing user data:", error);
        return false;
      }
    }
    return false;
  };

  useEffect(() => {
    const loadLogo = async () => {
      try {
        const res = await api.get(`${COMPANY_LOGO}/api/logo/current`);
        const data = res.data;
        if (data.success && data.logo) {
          data.logo.url = `${API_NATURAL.MAIN_API}${data.logo.url}`;
          setCustomLogo(data.logo);
        }
      } catch (err) {
        console.log("No logo or error loading:", err.message);
      }
    };
    loadLogo();
  }, []);

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    window.handleAddChildClick = handleAddChildClick;
    return () => {
      delete window.handleAddChildClick;
    };
  }, []);

   
  useEffect(() => {
    const clockTimer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(clockTimer);
  }, []);

  const submenus = {
    home: [],
    dataentry: ["Work Order Entry", "Drawing Entry", "Raw Material Entry"],
    fabrication: [],
    erection: [],
    alignment: [],
    painting: [],
    worksheets: [],
    inspectionreport:[],
    reports: [],
    invoices: [],
    LedgerCreation: [],
    inventoryinfo: [],
    settings: [],
  };

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setUsername(userData.username || "");
      } catch (error) {
        console.error("Error parsing user data:", error);
      }
    }
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target)) {
        setShowUserDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleMouseEnter = (e, label) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setHoveredMenu({
      label,
      y: rect.top + rect.height / 2,
    });
  };

  const handleMouseLeave = () => {
    setHoveredMenu(null);
  };

  const handleLinkClick = (e, menu) => {
    e.preventDefault();
    setIsLoading(true);
    setHoveredMenu(null);
    setShowUserDropdown(false);
    setTimeout(() => {
      if (menu === "logout") {
        setShowLogoutPopup(true);
        setIsLoading(false);
        return;
      }
      const menuSlug = MENU_TO_URL[menu] || menu;
      navigate(buildUrl(menuSlug));
      if (menu === "user-administration") {
        setSettingsOpen(false);
        setShowUserAdministration(true);
        setActiveMenu("user-administration");
        setSidebarCollapsed(false);
        setHideMainSidebar(false);
        setActiveSubmenu("");
        setShowContent(false);
        setShowCoreLookup(false);
        setShowOrderDetails(false);
        setShowLinesAddParent(false);
        setShowLinesAddChild(false);
        setSelectedOrder(null);
        setShowSecondSidebar(false);
        setShowOrderNumberDetails(false);
        setShowChildLines(false);
        setShowAssignRole(false);
        setShowRoleUsers(false);
        setShowAdminDashboard(false);
      } else if (menu === "dataentry") {
        setSettingsOpen(false);
        setActiveMenu(menu);
        setSidebarCollapsed(false);
        setHideMainSidebar(true);
        setActiveSubmenu("");
        setShowContent(true);
        setShowCoreLookup(false);
        setShowOrderDetails(false);
        setShowLinesAddParent(false);
        setShowLinesAddChild(false);
        setSelectedOrder(null);
        setShowSecondSidebar(true);
        setShowOrderNumberDetails(false);
        setShowChildLines(false);
        setShowUserAdministration(false);
        setShowAssignRole(false);
        setShowRoleUsers(false);
        setShowAdminDashboard(false);
      } else {
        setSettingsOpen(false);
        setActiveMenu(menu);
        setSidebarCollapsed(false);
        setHideMainSidebar(false);
        setActiveSubmenu("");
        setShowContent(true);
        setShowCoreLookup(false);
        setShowOrderDetails(false);
        setShowLinesAddParent(false);
        setShowLinesAddChild(false);
        setSelectedOrder(null);
        setShowSecondSidebar(false);
        setShowOrderNumberDetails(false);
        setShowChildLines(false);
        setShowUserAdministration(false);
        setShowAssignRole(false);
        setShowRoleUsers(false);
        setShowAdminDashboard(false);
      }
      setIsLoading(false);
    }, 500);
  };

  const handleSubmenuClick = (e, submenu) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setActiveSubmenu(submenu);
      setShowContent(true);
      setShowOrderDetails(false);
      setShowLinesAddParent(false);
      setShowLinesAddChild(false);
      setShowCoreLookup(false);
      setShowOrderNumberDetails(false);
      setShowChildLines(false);
      setShowUserAdministration(false);
      setShowAssignRole(false);
      setShowRoleUsers(false);
      setShowAdminDashboard(false);
      const menuSlug = MENU_TO_URL[activeMenu] || activeMenu;
      const submenuSlug = SUBMENU_TO_URL[submenu] || submenu.toLowerCase().replace(/\s+/g, "");
      navigate(buildUrl(menuSlug, submenuSlug));
      setIsLoading(false);
    }, 500);
  };

  const handleBackToMain = () => {
    setIsLoading(true);
    setTimeout(() => {
      setActiveMenu("home");
      setActiveSubmenu("");
      setHideMainSidebar(false);
      setShowSecondSidebar(false);
      setShowContent(true);
      setShowAdminDashboard(false);
      navigate(buildUrl("home"));
      setIsLoading(false);
    }, 500);
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleSidebarCollapse = () => setSidebarCollapsed((prev) => !prev);
  const toggleSettings = () => setSettingsOpen(!settingsOpen);
  const toggleUserDropdown = () => setShowUserDropdown(!showUserDropdown);
  const handleStay = () => setShowLogoutPopup(false);
  const handleLogout = () => { window.location.href = "/"; };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setLogoImage(imageUrl);
    }
  };

  const handleProfileAction = (action) => {
    if (action === "logout") {
      setShowLogoutPopup(true);
    }
    setShowUserDropdown(false);
  };

  const handleCoreLookupClick = () => {
    setShowCoreLookup(true);
    setSettingsOpen(false);
    setShowAdminDashboard(false);
  };

  const handleUserRoleClick = () => {
    setShowAssignRole(true);
    setSettingsOpen(false);
    setShowAdminDashboard(false);
  };

  const handleUsersClick = () => {
    setShowRoleUsers(true);
    setSettingsOpen(false);
    setShowAdminDashboard(false);
  };

  const handleAdminDashboardClick = () => {
    setIsLoading(true);
    setTimeout(() => {
      setShowAdminDashboard(true);
      setActiveMenu("admin-dashboard");
      setSettingsOpen(false);
      setShowContent(false);
      setShowCoreLookup(false);
      setShowOrderDetails(false);
      setShowLinesAddParent(false);
      setShowLinesAddChild(false);
      setSelectedOrder(null);
      setShowSecondSidebar(false);
      setShowOrderNumberDetails(false);
      setShowChildLines(false);
      setShowUserAdministration(false);
      setShowAssignRole(false);
      setShowRoleUsers(false);
      setHideMainSidebar(false);
      setSidebarCollapsed(false);
      navigate(buildUrl("admindashboard"));
      setIsLoading(false);
    }, 500);
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  const handleAddOrderClick = () => {
    setShowOrderDetails(true);
  };

  const handleBackToOrderSearch = () => {
    setShowOrderDetails(false);
  };

  const handleAddParentClick = () => {
    setShowLinesAddParent(true);
  };

  const handleLinesAddParentCancel = () => {
    setShowLinesAddParent(false);
    setRefreshLinesData(true);
  };

  const handleAddChildClick = (parentLine) => {
    setSelectedParentLine(parentLine);
    setShowLinesAddChild(true);
  };

  const handleLinesAddChildCancel = () => {
    setShowLinesAddChild(false);
    if (showChildLines) {
      setRefreshChildLinesData(true);
    } else {
      setRefreshLinesData(true);
    }
    if (!showChildLines) {
      setSelectedParentLine(null);
    }
  };

  const handleOrderNumberClick = (order) => {
    setIsLoading(true);
    setTimeout(() => {
      setSelectedOrder(order);
      setActiveMenu("orders");
      setActiveSubmenu("Orders");
      setSidebarCollapsed(true);
      setShowSecondSidebar(true);
      setShowOrderNumberDetails(true);
      setIsLoading(false);
    }, 500);
  };

  const handleLineClick = (line) => {
    setIsLoading(true);
    setTimeout(() => {
      setSelectedParentLine(line);
      setShowChildLines(true);
      setTimeout(() => {
        setRefreshChildLinesData(true);
      }, 100);
      setIsLoading(false);
    }, 500);
  };

  const handleDataRefreshed = () => {
    setRefreshLinesData(false);
  };

  const handleChildDataRefreshed = () => {
    setRefreshChildLinesData(false);
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await api.post(`${COMPANY_LOGO}/api/logo/upload`, formData);
      const data = res.data;
      if (data.success) {
        data.logo.url = `${API_NATURAL.MAIN_API}${data.logo.url}`;
        setCustomLogo(data.logo);
        alert("Logo uploaded successfully!");
      } else {
        alert("Upload failed: " + (data.message || "Unknown error"));
      }
    } catch (err) {
      console.error("Upload error:", err);
      alert("Upload failed. Check console or backend status.");
    }
  };

  const handleDeleteLogo = async () => {
    if (!confirm("Remove company logo?")) return;
    try {
      const res = await api.delete(`${COMPANY_LOGO}/api/logo/delete`);
      if (res.status === 200 || res.status === 204) {
        setCustomLogo(null);
        alert("Logo removed!");
      }
    } catch (err) {
      alert("Delete failed");
    }
  };

  const getMenuIcon = (menu) => {
    switch (menu) {
      case "home": return <AiFillHome size={20} />;
      case "dataentry": return <Database size={20} />;
      case "fabrication": return <Package size={20} />;
      case "erection": return <TrendingUp size={20} />;
      case "alignment": return <Sliders size={20} />;
      case "worksheets": return <FcDataSheet size={20} />;
      case "painting": return <CreditCard size={20} />;
      case "inspectionreport": return <FcInspection size={20} />;
      case "reports": return <FileText size={20} />;
      case "invoices": return <BsFillFileSpreadsheetFill size={20} />;
      case "notifications": return <Bell size={20} />;
      case "projectestimation": return <TrendingUpDown size={20} />;
      case "Quatations": return <Bell size={20} />;
      case "ReportsInsights": return <MdOutlineInsights size={20} />;
      case "settings": return <Settings size={20} />;
      case "logout": return <LogOut size={20} />;
      case "LedgerCreation": return <MdAccountCircle size={20} />;
      case "inventoryinfo": return <IoMdInformationCircle size={20} />;
      case "seettings": return <IoIosSettings size={20} />;
      case "users": return <FaRegUser size={20} />;
      case "userroles": return <TfiControlEject size={20} />;
      default: return <FileText size={20} />;
    }
  };

  const getSubmenuIcon = (submenu) => {
    switch (submenu) {
      case "Work Order Entry": return <LiaBorderStyleSolid size={16} />;
      case "Drawing Entry": return <PenTool size={16} />;
      case "Raw Material Entry": return <MdRawOff size={16} />;
      default: return <FileText size={16} />;
    }
  };

  // Real-time Good Morning / Afternoon / Evening greeting
  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return { text: "Good Morning"};
    if (hour < 17) return { text: "Good Afternoon"};
    return { text: "Good Evening" };
  };

  const renderContent = () => {
    if (showAdminDashboard) {
      return (
        <ActualNewAdmin
          onBack={() => {
            setIsLoading(true);
            setTimeout(() => {
              setShowAdminDashboard(false);
              setActiveMenu("home");
              setShowContent(true);
              navigate(buildUrl("home"));
              setIsLoading(false);
            }, 500);
          }}
        />
      );
    }
    if (showUserAdministration) {
      return (
        <UserAdminTwo
          onBackToHome={() => {
            setIsLoading(true);
            setTimeout(() => {
              setShowUserAdministration(false);
              setActiveMenu("home");
              setShowContent(true);
              navigate(buildUrl("home"));
              setIsLoading(false);
            }, 500);
          }}
        />
      );
    }
    if (showAssignRole) {
      return (
        <AssignRole
          onBack={() => {
            setShowAssignRole(false);
            if (showRoleUsers) {
              setShowRoleUsers(true);
            } else {
              setShowContent(true);
            }
          }}
          onBackToHome={() => {
            setShowAssignRole(false);
            setShowRoleUsers(false);
            setActiveMenu("home");
            setShowContent(true);
            navigate(buildUrl("home"));
          }}
        />
      );
    }
    if (showRoleUsers) {
      return (
        <RoleUsers
          onBack={() => {
            setShowRoleUsers(false);
            setShowContent(true);
            setActiveMenu("home");
            navigate(buildUrl("home"));
          }}
          onAddRole={() => {
            setShowRoleUsers(false);
            setShowAssignRole(true);
          }}
        />
      );
    }
    if (!showContent) return null;
    if (showCoreLookup) return <LookupTable />;
    if (activeMenu === "dataentry") {
      if (activeSubmenu === "Work Order Entry") return <WorkOrderEntry />;
      else if (activeSubmenu === "Drawing Entry") return <MainDrawingEntryApp />;
      else if (activeSubmenu === "Raw Material Entry") return <TabWrapper />;
      else return <div className="empty-state"><p>Please select a data entry option from the sidebar.</p></div>;
    }
    if (activeMenu === "home") return <AnalyticsDashboard />;
    if (activeMenu === "fabrication") return <MainProductionWrapper />;
    if (activeMenu === "erection") return <ErectionWrapper />;
    if (activeMenu === "alignment") return <AlignmentDatabasesearch />;
    if (activeMenu === "painting") return <PaintingDatabasesearch />;
    if (activeMenu === "worksheets") return <BillingDatabasesearch />;
    if (activeMenu === "reports") return <ReportsMain />;
    if (activeMenu === "invoices") return <InvoiceSelectionWrapper />;
    if (activeMenu === "LedgerCreation") return <LedgerCreationWrapper />;
    if (activeMenu === "inventoryinfo") return <ServiceEntry />;
    if (activeMenu === "seettings") {
      return (
        <SettingsPage
          onCoreLookupClick={handleCoreLookupClick}
          onUserRoleClick={handleUserRoleClick}
          onUsersClick={handleUsersClick}
          onAdminDashboardClick={handleAdminDashboardClick}
        />
      );
    }
    if (activeMenu === "inspectionreport") return<InspectionReportWrapper/> ;
    if (activeMenu === "notifications") return <div className="empty-state"><p>Hi Viewers, Notifications Feature will be comming soon!!!</p></div>;
    if (activeMenu === "projectestimation")  return <EstimationQuotations />;
    if (activeMenu === "quatations") return <QuotationWrapper />;
    if (activeMenu === "ReportsInsights") return <ReportsInsights />;
    if (activeMenu === "users") return <ManageUsers/>
    if (activeMenu === "userroles") return  <ManageRoles/>

    return <div className="empty-state"><p>Hi Viewers, {activeMenu} content will be displayed here.</p></div>;
  };

  const greeting = getGreeting();

  return (
    <div className="dashboard-container">
      {isLoading && (
        <div className="dashboard-loading-overlay">
          <div className="dashboard-spinner-container">
            <div className="dashboard-spinner"></div>
            <div className="dashboard-spinner-text">Loading...</div>
          </div>
        </div>
      )}

      {hoveredMenu  && showSecondSidebar && (
        <div
          style={{
            position: "fixed",
            left: "72px",
            top: hoveredMenu.y,
            transform: "translateY(-50%)",
            backgroundColor: "#ffffff",
            color: "#1e293b",
            padding: "5px 10px",
           
            fontSize: "8px",
            fontWeight: "500",
            whiteSpace: "nowrap",
            zIndex: 999999,
            boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
            pointerEvents: "none",
            letterSpacing: "0.3px",
          }}
        >
          <div
            style={{
              position: "absolute",
              right: "100%",
              top: "50%",
              transform: "translateY(-50%)",
              borderWidth: "5px",
              borderStyle: "solid",
              borderColor: "transparent #1e293b transparent transparent",
            }}
          />
          {hoveredMenu.label}
        </div>
      )}

      {true && (
        <div className={`sidebar ${sidebarOpen ? "open" : ""} ${sidebarCollapsed ? "collapsed" : ""} ${showSecondSidebar ? "icons-only" : ""}`}>
          <div className="logo-container">
            {!sidebarCollapsed && (
              <div className="company-logo">
                <div className="logo-image-container">
                  <div
                    className="dynamic-logo-circle"
                    onClick={() => fileInputRef.current?.click()}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      if (customLogo) handleDeleteLogo();
                    }}
                    title={customLogo ? "Click to change, Right-click to delete" : "Click to upload logo"}
                  >
                    <input type="file" ref={fileInputRef} onChange={handleLogoUpload} accept="image/*" style={{ display: "none" }} />
                    {customLogo ? (
                      <img src={customLogo.url} alt="Company Logo" className="custom-logo-image" onError={() => { setCustomLogo(null); }} />
                    ) : (
                      <div className="logo-placeholder">
                        <User size={28} color="#aaa" />
                        <span style={{ fontSize: "10px", marginTop: "4px" }}>Click to add logo</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="logo-text">
                  <span className="company-tagline">Smart Software</span>
                </div>
              </div>
            )}

            <button
              className="sidebar-toggle-btn"
              onClick={toggleSidebarCollapse}
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {sidebarCollapsed ? <PanelRight size={16} /> : <PanelLeft size={16} />}
            </button>

            <button className="close-sidebar" onClick={toggleSidebar}>
              <X size={24} />
            </button>
          </div>

          <nav className="nav-menu">
            <ul>
              <li>
                <a href="#" className={`nav-link ${activeMenu === "home" ? "active" : ""}`} onClick={(e) => handleLinkClick(e, "home")} onMouseEnter={(e) => handleMouseEnter(e, "Home")} onMouseLeave={handleMouseLeave}>
                  {getMenuIcon("home")}
                  {!sidebarCollapsed && <span>Home</span>}
                </a>
              </li>
              <li>
                <a href="#" className={`nav-link ${activeMenu === "dataentry" ? "active" : ""}`} onClick={(e) => handleLinkClick(e, "dataentry")} onMouseEnter={(e) => handleMouseEnter(e, "Data Entry")} onMouseLeave={handleMouseLeave}>
                  {getMenuIcon("dataentry")}
                  {!sidebarCollapsed && <span>Data Entry</span>}
                </a>
              </li>
              <RestrictedRoles>
              <li>
                <a href="#" className={`nav-link ${activeMenu === "fabrication" ? "active" : ""}`} onClick={(e) => handleLinkClick(e, "fabrication")} onMouseEnter={(e) => handleMouseEnter(e, "Production Management")} onMouseLeave={handleMouseLeave}>
                  {getMenuIcon("fabrication")}
                  {!sidebarCollapsed && <span>Production Management</span>}
                </a>
              </li>
              </RestrictedRoles>
               <li>
                <a href="#" className={`nav-link ${activeMenu === "inspectionreport" ? "active" : ""}`} onClick={(e) => handleLinkClick(e, "inspectionreport")} onMouseEnter={(e) => handleMouseEnter(e, "Inspection Report")} onMouseLeave={handleMouseLeave}>
                  {getMenuIcon("inspectionreport")}
                  {!sidebarCollapsed && <span>Inspection Report</span>}
                </a>
              </li>
              <li>
                  <a href="#" className={`nav-link ${activeMenu === "reports" ? "active" : ""}`} onClick={(e) => handleLinkClick(e, "reports")} onMouseEnter={(e) => handleMouseEnter(e, "Reports & Analytics")} onMouseLeave={handleMouseLeave}>
                    {getMenuIcon("reports")}
                    {!sidebarCollapsed && <span>Reports & Analytics</span>}
                  </a>
                 
              </li>
                  <RestrictedRoles>
              <li>
                <a href="#" className={`nav-link ${activeMenu === "invoices" ? "active" : ""}`} onClick={(e) => handleLinkClick(e, "invoices")} onMouseEnter={(e) => handleMouseEnter(e, "Billing & Invoice")} onMouseLeave={handleMouseLeave}>
                  {getMenuIcon("invoices")}
                  {!sidebarCollapsed && <span>Billing & Invoice</span>}
                </a>
              </li>
              </RestrictedRoles>
              <li>
                <a href="#" className={`nav-link ${activeMenu === "LedgerCreation" ? "active" : ""}`} onClick={(e) => handleLinkClick(e, "LedgerCreation")} onMouseEnter={(e) => handleMouseEnter(e, "Ledger Management")} onMouseLeave={handleMouseLeave}>
                  {getMenuIcon("LedgerCreation")}
                  {!sidebarCollapsed && <span>Ledger Management</span>}
                </a>
              </li>
              <li>
                <a href="#" className={`nav-link ${activeMenu === "inventoryinfo" ? "active" : ""}`} onClick={(e) => handleLinkClick(e, "inventoryinfo")} onMouseEnter={(e) => handleMouseEnter(e, "Inventory Info")} onMouseLeave={handleMouseLeave}>
                  {getMenuIcon("inventoryinfo")}
                  {!sidebarCollapsed && <span>Inventory Information</span>}
                </a>
              </li>
              <li>
                <a href="#" className={`nav-link ${activeMenu === "projectestimation" ? "active" : ""}`} onClick={(e) => handleLinkClick(e, "projectestimation")} onMouseEnter={(e) => handleMouseEnter(e, "projectestimation")} onMouseLeave={handleMouseLeave}>
                  {getMenuIcon("projectestimation")}
                  {!sidebarCollapsed && <span>Project Estimations</span>}
                </a>
              </li>
              <li>
                <a href="#" className={`nav-link ${activeMenu === "quatations" ? "active" : ""}`} onClick={(e) => handleLinkClick(e, "quatations")} onMouseEnter={(e) => handleMouseEnter(e, "Quotations")} onMouseLeave={handleMouseLeave}>
                  {getMenuIcon("quatations")}
                  {!sidebarCollapsed && <span>Quatations</span>}
                </a>
              </li>
               <li>
                <a href="#" className={`nav-link ${activeMenu === "reportinsights" ? "active" : ""}`} onClick={(e) => handleLinkClick(e, "reportinsights")} onMouseEnter={(e) => handleMouseEnter(e, "Report Insights")} onMouseLeave={handleMouseLeave}>
                  {getMenuIcon("reportinsights")}
                  {!sidebarCollapsed && <span>Report Insights</span>}
                </a>
              </li>
              <li>
                <a href="#" className={`nav-link ${activeMenu === "users" ? "active" : ""}`} onClick={(e) => handleLinkClick(e, "users")} onMouseEnter={(e) => handleMouseEnter(e, "users")} onMouseLeave={handleMouseLeave}>
                  {getMenuIcon("users")}
                  {!sidebarCollapsed && <span>Users</span>}
                </a>
              </li>
              <li>
                <a href="#" className={`nav-link ${activeMenu === "userroles" ? "active" : ""}`} onClick={(e) => handleLinkClick(e, "userroles")} onMouseEnter={(e) => handleMouseEnter(e, "userroles")} onMouseLeave={handleMouseLeave}>
                  {getMenuIcon("userroles")}
                  {!sidebarCollapsed && <span>User Roles</span>}
                </a>
              </li>
            </ul>
          </nav>

          <div className="bottom-menu">
            <ul>
              <li>
                <a href="#" className="nav-link" onClick={(e) => handleLinkClick(e, "logout")} onMouseEnter={(e) => handleMouseEnter(e, "Logout")} onMouseLeave={handleMouseLeave}>
                  {getMenuIcon("logout")}
                  {!sidebarCollapsed && <span>Logout</span>}
                </a>
              </li>
            </ul>
          </div>
        </div>
      )}

      {showSecondSidebar && (
        <div className="secondary-sidebar">
          <div className="secondary-sidebar-header">
            <button className="back-button" onClick={handleBackToMain}>
              <ArrowLeft size={16} />
              <span>Back</span>
            </button>
            <h2>{activeMenu === "dataentry" ? "Data Entry" : activeMenu.charAt(0).toUpperCase() + activeMenu.slice(1)}</h2>
          </div>
          <nav className="secondary-sidebar-menu">
            <ul>
              {submenus[activeMenu] && submenus[activeMenu].map((submenu) => (
                <li key={submenu}>
                  <a href="#" className={`secondary-nav-link ${activeSubmenu === submenu ? "active" : ""}`} onClick={(e) => handleSubmenuClick(e, submenu)}>
                    {getSubmenuIcon(submenu)}
                    <span>{submenu}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}

      <div className="content-wrapper">
        <header className="header">
          <div className="header-left">
            <button className="hamburger-menu" onClick={toggleSidebar}>
              <Menu size={24} />
            </button>
            <h1 style={{ color: "white", fontWeight: "bold", display: "flex", alignItems: "center", gap: "8px" }}>
              {activeMenu === "home" && (
                <>
                  <span style={{ fontSize: "0.9em" }}>{greeting.emoji}</span>
                  <span>{username ? `${greeting.text}, ${username}` : greeting.text}</span>
                </>
              )}
              {activeMenu === "dataentry" && activeSubmenu && activeSubmenu}
              {activeMenu === "dataentry" && !activeSubmenu && "Data Entry"}
              {activeMenu === "fabrication" && "Fabrication"}
              {activeMenu === "erection" && "Erection"}
              {activeMenu === "alignment" && "Alignment"}
              {activeMenu === "painting" && "Painting"}
              {activeMenu === "worksheets" && "Worksheets"}
              {activeMenu === "inspectionreport" && "InspectionReport"}
              {activeMenu === "reports" && "Reports"}
              {activeMenu === "invoices" && "Invoices"}
              {activeMenu === "LedgerCreation" && "Ledger Creation"}
              {activeMenu === "seettings" && "Settings"}
              {activeMenu === "notifications" && "Notifications"}
              {activeMenu === "projectestimation" && "ProjectEstimation"}
              {activeMenu === "quatations" && "Quatations"}
              {activeMenu === "reportsinsights" && "Reportsinsights"}
              {activeMenu === "user-administration" && "User Administration"}
              {activeMenu === "admin-dashboard" && "Admin Dashboard"}
              {showAssignRole && "User Role Assignment"}
              {showRoleUsers && "Users"}
              {activeMenu === "users" && "users"}
              {activeMenu === "userroles" && "userroles"}
            </h1>
          </div>
          <div className="header-right">
            <button
              className={`header-btn ${activeMenu === "seettings" ? "header-btn-active" : ""}`}
              onClick={(e) => handleLinkClick(e, "seettings")}
              title="Settings"
            >
              <Settings size={18} />
            </button>
            <button
              className={`header-btn ${activeMenu === "notifications" ? "header-btn-active" : ""}`}
              onClick={(e) => handleLinkClick(e, "notifications")}
              title="Notifications"
            >
              <Bell size={18} />
            </button>

            <div className="user-dropdown-container" ref={userDropdownRef}>
              <button className="header-user-trigger" onClick={toggleUserDropdown}>
                <span className="header-user-avatar">
                  {username ? username.charAt(0).toUpperCase() : <User size={14} />}
                </span>
                {username && <span className="header-username-label">{username}</span>}
              </button>
              {showUserDropdown && (
                <div className="user-dropdown-pro">
                  <div className="user-dropdown-pro-header">
                    <span className="user-dropdown-pro-avatar">
                      {username ? username.charAt(0).toUpperCase() : <User size={15} />}
                    </span>
                    <div style={{ overflow: "hidden" }}>
                      <div className="user-dropdown-pro-name">{username || "User"}</div>
                      <div className="user-dropdown-pro-role">Vendor Account</div>
                    </div>
                  </div>

                  <div className="user-dropdown-pro-item" onClick={() => handleProfileAction("my-profile")}>
                    <UserCircle size={15} />
                    <Link to="/vendor/user/profile/details" style={{ textDecoration: "none", color: "inherit" }}>
                      <span>Vendor Profile</span>
                    </Link>
                  </div>
                  <div className="user-dropdown-pro-item" onClick={() => handleProfileAction("edit-profile")}>
                    <Edit size={15} />
                    <span>Edit Vendor Profile</span>
                  </div>

                  <div className="user-dropdown-pro-divider"></div>

                  <div className="user-dropdown-pro-item logout" onClick={() => handleProfileAction("logout")}>
                    <LogOut size={15} />
                    <span>Log out</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="main-content">{renderContent()}</main>
      </div>

      {showLogoutPopup && (
        <div className="logout-popup-overlay">
          <div className="logout-popup">
            <div className="logout-popup-header">
              <AlertTriangle size={28} className="logout-icon" />
              <h3>Sign Out</h3>
            </div>
            <div className="logout-popup-content">
              <p>Are you sure you want to sign out of Mech Billing App?</p>
            </div>
            <div className="logout-popup-actions">
              <button className="stay-btn" onClick={handleStay}>No, Stay</button>
              <button className="logout-btn" onClick={handleLogout}>Sign Out</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MainDashboard;
