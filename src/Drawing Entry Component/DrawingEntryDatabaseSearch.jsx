import { useState, useEffect, useMemo } from "react";
import { FaSearch, FaEdit, FaTrash, FaChevronDown, FaPlus } from "react-icons/fa";
import { toast } from "react-toastify";
import DeleteDrawingEntryPopup from "../Drawing Entry Component/DeleteDrawingEntryPopup";
import "../Drawingentrydesign/DrawingEntryDatabaseSearch.css";
import { FiPlus } from "react-icons/fi";
import API_NATURAL from "../config/api";
import RestrictedRoles from "../restrictedrolescomponent/restrictedrolescode";
import { IoMdCloudDownload, IoMdAttach } from "react-icons/io";
import api from "../config/apiinstance";

const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`;

const DrawingEntryDatabaseSearch = ({
  selectedWorkOrder = "",
  onNewDrawingEntry,
  selectedFilterData = {},
  onEditDrawingEntry,
  autoSearch = false,
}) => {
  const [clients, setClients] = useState([]);
  const [workOrders, setWorkOrders] = useState([]);
  const [selectedClientState, setSelectedClientState] = useState("");
  const [selectedWorkOrderState, setSelectedWorkOrderState] = useState(selectedWorkOrder);
  const [clientSearchTerm, setClientSearchTerm] = useState("");
  const [workOrderSearchTerm, setWorkOrderSearchTerm] = useState("");
  const [showClientDropdown, setShowClientDropdown] = useState(false);
  const [showWorkOrderDropdown, setShowWorkOrderDropdown] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [editingRow, setEditingRow] = useState(null);
  const [editData, setEditData] = useState({});
  const [userRole, setUserRole] = useState("");
  const [canSaveWorkOrder, setCanSaveWorkOrder] = useState(false);
  const [showAccessPopup, setShowAccessPopup] = useState(false);
  const [roleLoaded, setRoleLoaded] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortOrder, setSortOrder] = useState(null);
  const itemsPerPage = 10;
  const [deleteConflict, setDeleteConflict] = useState(null)
const [deleteConflictMessage, setDeleteConflictMessage] = useState("")
const [deleteLoading, setDeleteLoading] = useState(false)

  const handleNewDrawingEntryClick = () => {
    if (!roleLoaded) {
      toast.warning("Checking permissions...");
      return;
    }
    if (canSaveWorkOrder) {
      onNewDrawingEntry?.();
    } else {
      setShowAccessPopup(true);
    }
  };

  const fetchUserRole = async () => {
    try {
      const response = await api.get(`${API_NATURAL.API_URL}/user/role`);
      const { role } = response.data;
      const fetchedRole = role?.toLowerCase() || "read-only";
      setUserRole(fetchedRole);
      setCanSaveWorkOrder(fetchedRole !== "read-only");
    } catch (error) {
      console.error("Role fetch error:", error);
      setUserRole("read-only");
      setCanSaveWorkOrder(false);
      toast.error("Permission check failed. Read-only mode.");
    } finally {
      setRoleLoaded(true);
    }
  };

  const fetchClients = async () => {
    try {
      const response = await api.get(`${API_BASE_URL}/getDistinctPlantLocationsAsClients/details`);
      const clientList = (response.data || []).filter(Boolean);
      setClients(clientList);
    } catch (error) {
      console.error("Error fetching clients:", error);
      toast.error("Error fetching clients");
      setClients([]);
    }
  };

  useEffect(() => {
    fetchUserRole();
    fetchClients();
  }, []);

  useEffect(() => {
    if (selectedClientState) {
      fetchWorkOrders(selectedClientState);
    } else {
      setWorkOrders([]);
      setSelectedWorkOrderState("");
    }
  }, [selectedClientState]);

  useEffect(() => {
    if (selectedWorkOrder) setSelectedWorkOrderState(selectedWorkOrder);
  }, [selectedWorkOrder]);

  useEffect(() => {
    if (autoSearch && selectedWorkOrderState) {
      setTimeout(() => handleSearch(), 1000);
    }
  }, [autoSearch, selectedWorkOrderState]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".dedbsSelectContainer")) {
        setShowClientDropdown(false);
        setShowWorkOrderDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchWorkOrders = async (plantLocation) => {
    try {
      const response = await api.get(`${API_BASE_URL}/getWorkOrdersByPlantLocation/details?plantLocation=${encodeURIComponent(plantLocation)}`);
      const uniqueWorkOrders = (response.data || []).filter(Boolean).sort();
      setWorkOrders(uniqueWorkOrders);
    } catch (error) {
      console.error("Error fetching work orders:", error);
      toast.error("Error fetching work orders");
    }
  };

  const handleSearch = async () => {
    if (!selectedWorkOrderState) {
      toast.error("Please select a Work Order");
      return;
    }
    setLoading(true);
    setShowWorkOrderDropdown(false);
    setShowClientDropdown(false);
    setCurrentPage(1);
    setSortOrder(null);

    try {
      const clientParam = selectedClientState ? `&client=${encodeURIComponent(selectedClientState)}` : "";

      // Each data source is fetched independently with Promise.allSettled instead of
      // Promise.all. Previously, a single failing endpoint (e.g. a 404 from
      // getPreFabricatedEntriesByWorkOrder) caused Promise.all to reject as a whole,
      // which skipped straight to the outer catch block below and left the table
      // completely empty — even though the other five sources had matching records.
      // With allSettled, one source failing no longer blanks out the rest.
      const requestSources = [
        { key: "bits", label: "Fabrication", request: () => api.get(`${API_BASE_URL}/getAllBitsDrawingEntries/details?page=0&size=10000`) },
        { key: "preFab", label: "Pre-Fabricated", request: () => api.get(`${API_BASE_URL}/getPreFabricatedEntriesByWorkOrder/details?workOrder=${encodeURIComponent(selectedWorkOrderState)}${clientParam}`) },
        { key: "workOrderOut", label: "Work Order Out", request: () => api.get(`${API_BASE_URL}/searchWorkOrderOutByWorkOrder/details?workOrder=${encodeURIComponent(selectedWorkOrderState)}${clientParam}`) },
        { key: "erection", label: "Erection", request: () => api.get(`${API_BASE_URL}/erection-assigned-ra-no/searchAssignedRaNoByWorkOrder/details?workOrder=${encodeURIComponent(selectedWorkOrderState)}${clientParam}`) },
        { key: "alignment", label: "Alignment", request: () => api.get(`${API_BASE_URL}/alignment-assigned-ra-no/searchAssignedRaNoByWorkOrder/details?workOrder=${encodeURIComponent(selectedWorkOrderState)}${clientParam}`) },
        { key: "painting", label: "Painting", request: () => api.get(`${API_BASE_URL}/painting-assigned/searchAssignedRaNoByWorkOrder/details?workOrder=${encodeURIComponent(selectedWorkOrderState)}${clientParam}`) },
      ];

      const settledResults = await Promise.allSettled(requestSources.map((source) => source.request()));

      const resByKey = {};
      const failedSourceLabels = [];
      settledResults.forEach((outcome, idx) => {
        const { key, label } = requestSources[idx];
        if (outcome.status === "fulfilled") {
          resByKey[key] = outcome.value;
        } else {
          resByKey[key] = null;
          failedSourceLabels.push(label);
          console.error(`Error fetching "${label}" drawing entries:`, outcome.reason);
        }
      });

      const {
        bits: bitsRes,
        preFab: preFabRes,
        workOrderOut: workOrderOutRes,
        erection: erectionRes,
        alignment: alignmentRes,
        painting: paintingRes,
      } = resByKey;

      let allResults = [];

      if (bitsRes?.data) {
        let bitsResults = bitsRes.data.content || bitsRes.data || [];
        bitsResults = bitsResults.filter(item => item.attribute1V === selectedWorkOrderState);
        allResults.push(...bitsResults.map(item => ({
          ...item,
          dataSource: "bits_drawing_entry",
          displayType: "fabrication",
          serviceDescAssigned: item.serviceDescAssigned || item.service_desc_assigned || "",
          fileUrl: item.fileUrl || null,
        })));
      }

      if (preFabRes?.data) {
        let preFabResults = preFabRes.data || [];
        allResults.push(...preFabResults.map(item => ({
          ...item,
          dataSource: "pre_fabricated_module",
          displayType: "pre_fabricated",
          lineId: item.id,
          attribute2V: item.buildingName,
          drawingNo: item.drawingNo,
          markNo: item.markNo,
          drawingReceivedDate: "",
          targetDate: "",
          markWeight: item.markWeight,
          markedQty: item.markQty,
          totalMarkedWgt: item.totalMarkWeight,
        })));
      }

      if (workOrderOutRes?.data) {
        let workOrderOutResults = workOrderOutRes.data || [];
        allResults.push(...workOrderOutResults.map(item => ({
          ...item,
          dataSource: "work_order_out_drawing_entry",
          displayType: "work_order_out",
          lineId: item.id,
          attribute1V: item.workOrder,
          attribute2V: item.plantLocation,
          drawingNo: item.drawingNo,
          markNo: item.markNo,
          drawingReceivedDate: item.drawingReceivedDate || "",
          targetDate: item.targetDate || "",
          markWeight: item.markWeight,
          markedQty: item.markQty,
          totalMarkedWgt: item.totalMarkWeight,
        })));
      } else {
        try {
          const altRes = await api.get(`${API_BASE_URL}/getAllWorkOrderOutDrawingEntries/details`);
          let workOrderOutResults = altRes.data.filter(item => item.workOrder === selectedWorkOrderState);
          allResults.push(...workOrderOutResults.map(item => ({
            ...item,
            dataSource: "work_order_out_drawing_entry",
            displayType: "work_order_out",
            lineId: item.id,
            attribute1V: item.workOrder,
            attribute2V: item.plantLocation,
            drawingNo: item.drawingNo,
            markNo: item.markNo,
            drawingReceivedDate: item.drawingReceivedDate || "",
            targetDate: item.targetDate || "",
            markWeight: item.markWeight,
            markedQty: item.markQty,
            totalMarkedWgt: item.totalMarkWeight,
          })));
        } catch {}
      }

      if (erectionRes?.data) {
        allResults.push(...(erectionRes.data || []).map(item => ({
          ...item,
          dataSource: "erection_assigned_ra_no",
          displayType: "erection",
          lineId: item.id,
          attribute1V: item.work_order || item.workOrder,
          attribute2V: item.building_name || item.buildingName,
          drawingNo: item.drawing_no || item.drawingNo,
          markNo: item.mark_no || item.markNo,
          markWeight: item.mark_weight || item.markWeight,
          markedQty: item.mark_qty || item.markQty,
          totalMarkedWgt: item.total_mark_weight || item.totalMarkWeight,
          vehicleNumber: item.vehicle_number || item.vehicleNumber || "",
          loadNumber: item.load_number || item.loadNumber || "",
          lotNumber: item.lot_number || item.lotNumber || "",
          projectName: item.project_name || item.projectName || "",
          serviceDesc: item.service_desc || item.serviceDesc || "",
          dataModule: item.data_module || item.dataModule || "",
        })));
      }

      if (alignmentRes?.data) {
        allResults.push(...(alignmentRes.data || []).map(item => ({
          ...item,
          dataSource: "alignment_assigned_ra_no",
          displayType: "alignment",
          lineId: item.id,
          attribute1V: item.work_order || item.workOrder,
          attribute2V: item.building_name || item.buildingName,
          drawingNo: item.drawing_no || item.drawingNo,
          markNo: item.mark_no || item.markNo,
          markWeight: item.mark_weight || item.markWeight,
          markedQty: item.mark_qty || item.markQty,
          totalMarkedWgt: item.total_mark_weight || item.totalMarkWeight,
          vehicleNumber: item.vehicle_number || item.vehicleNumber || "",
          loadNumber: item.load_number || item.loadNumber || "",
          lotNumber: item.lot_number || item.lotNumber || "",
          projectName: item.project_name || item.projectName || "",
          serviceDesc: item.service_desc || item.serviceDesc || "",
          dataModule: item.data_module || item.dataModule || "",
        })));
      }

      if (paintingRes?.data) {
        allResults.push(...(paintingRes.data || []).map(item => ({
          ...item,
          dataSource: "painting_assigned_ra_no",
          displayType: "painting",
          lineId: item.id,
          attribute1V: item.work_order || item.workOrder,
          attribute2V: item.building_name || item.buildingName,
          drawingNo: item.drawing_no || item.drawingNo,
          markNo: item.mark_no || item.markNo,
          markWeight: item.mark_weight || item.markWeight,
          markedQty: item.mark_qty || item.markQty,
          totalMarkedWgt: item.total_mark_weight || item.totalMarkWeight,
          vehicleNumber: item.vehicle_number || item.vehicleNumber || "",
          loadNumber: item.load_number || item.loadNumber || "",
          lotNumber: item.lot_number || item.lotNumber || "",
          projectName: item.project_name || item.projectName || "",
          serviceDesc: item.service_desc || item.serviceDesc || "",
          dataModule: item.data_module || item.dataModule || "",
        })));
      }

      setSearchResults(allResults);
      setShowResults(true);

      if (failedSourceLabels.length > 0) {
        toast.warning(
          `Could not load: ${failedSourceLabels.join(", ")}. Showing results from the remaining sources.`
        );
      }

      if (allResults.length === 0) {
        toast.info("No records found for the selected criteria");
      } else {
        toast.success(`Found ${allResults.length} records`);
      }
    } catch (error) {
      console.error("Error during search:", error);
      toast.error("An error occurred while searching. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (row) => {
    if (onEditDrawingEntry) {
      let entryType = null;
      if (row.dataSource === "work_order_out_drawing_entry") entryType = "work_order_out";
      else if (row.dataSource === "pre_fabricated_module") entryType = "pre_fabricated";
      else if (row.dataSource === "erection_assigned_ra_no") entryType = "erection_assigned_ra_no";
      else if (row.dataSource === "alignment_assigned_ra_no") entryType = "alignment_assigned_ra_no";
      else if (row.dataSource === "painting_assigned_ra_no") entryType = "painting_assigned_ra_no";
      else if (row.dataSource === "bits_drawing_entry") {
        if (row.uom === "MTR" && row.drawingentryFlag === "MTR-Y") entryType = "meter";
        else if (row.uom === "INM" && row.drawingentryFlag === "INM-Y") entryType = "inch_meter";
        else if (row.uom === "SQM" && row.drawingentryFlag === "SQM-Y") entryType = "square_meter";
        else if (row.uom === "CUM" && row.drawingentryFlag === "CUM-Y") entryType = "cubic_meter";
        else if ((row.uom === "NOS" && row.drawingentryFlag === "NOS-Y") || (row.uom === "EA" && row.drawingentryFlag === "EACH-Y"))
          entryType = "number_each";
      }
      onEditDrawingEntry(row.markNo, entryType);
    }

    if (row.dataSource === "bits_drawing_entry") {
      setEditingRow(row.lineId);
      setEditData({ ...row });
    }
  };

  const handleMarkNoClick = (row) => {
    handleEdit(row);
  };

  const handleSaveEdit = async (lineId, dataSource) => {
    try {
      let url = "";
      let body = { ...editData };

      switch (dataSource) {
        case "bits_drawing_entry":
          url = `${API_BASE_URL}/updateBitsDrawingEntry/details?lineId=${lineId}`;
          break;
        case "pre_fabricated_module":
          url = `${API_BASE_URL}/updatePreFabricatedEntry/details?id=${lineId}`;
          body = {
            ...editData,
            markWeight: editData.markWeight,
            markQty: editData.markedQty,
            totalMarkWeight: editData.totalMarkedWgt,
          };
          break;
        case "work_order_out_drawing_entry":
          url = `${API_BASE_URL}/updateWorkOrderOutDrawingEntry/details?id=${lineId}`;
          body = {
            ...editData,
            plantLocation: editData.attribute2V,
            markWeight: editData.markWeight,
            markQty: editData.markedQty,
            totalMarkWeight: editData.totalMarkedWgt,
          };
          break;
        case "erection_assigned_ra_no":
          url = `${API_BASE_URL}/erection-assigned-ra-no/updateErectionAssignedRa/details?id=${lineId}`;
          break;
        case "alignment_assigned_ra_no":
          url = `${API_BASE_URL}/alignment-assigned-ra-no/updateErectionAssignedRa/details?id=${lineId}`;
          break;
        case "painting_assigned_ra_no":
          url = `${API_BASE_URL}/painting-assigned/updateErectionAssignedRa/details?id=${lineId}`;
          break;
        default:
          toast.error("Unknown data source");
          return;
      }

      await api.put(url, body);

      setSearchResults((prev) => prev.map((item) => (item.lineId === lineId ? { ...editData } : item)));
      setEditingRow(null);
      setEditData({});
      toast.success("Record updated successfully");
    } catch (error) {
      console.error("Error updating record:", error);
      toast.error("Error updating record");
    }
  };

  const handleDelete = (row) => {
  setItemToDelete({
    markNo: row.markNo,
    drawingNo: row.drawingNo,
    attribute2V: row.attribute2V,
    dataSource: row.dataSource,
    lineId: row.lineId,
  })
  setDeleteConflict(null)
  setDeleteConflictMessage("")
  setShowDeletePopup(true)
}

 const confirmDelete = async () => {
  if (!itemToDelete) return
  const { markNo, dataSource, lineId } = itemToDelete
  try {
    setDeleteLoading(true)
    let url = ""
    if (dataSource === "bits_drawing_entry") {
      url = `${API_BASE_URL}/deleteBitsDrawingEntriesByMarkNo/details?markNo=${encodeURIComponent(markNo)}`
    } else {
      switch (dataSource) {
        case "pre_fabricated_module":
          url = `${API_BASE_URL}/deletePreFabricatedEntry/details?id=${lineId}`; break
        case "work_order_out_drawing_entry":
          url = `${API_BASE_URL}/deleteWorkOrderOutDrawingEntry/details?id=${lineId}`; break
        case "erection_assigned_ra_no":
          url = `${API_BASE_URL}/erection-assigned-ra-no/deleteErectionAssignedRaNo/details?id=${lineId}`; break
        case "alignment_assigned_ra_no":
          url = `${API_BASE_URL}/alignment-assigned-ra-no/deleteAlignmentAssignedRaNo/details?id=${lineId}`; break
        case "painting_assigned_ra_no":
          url = `${API_BASE_URL}/painting-assigned/deletePaintingAssignedRaNo/details?id=${lineId}`; break
        default:
          toast.error("Unknown data source"); return
      }
    }
    await api.delete(url)
    toast.success(`Successfully deleted entries for Mark No: ${markNo}`)
    setSearchResults((prev) => prev.filter((item) => item.markNo !== markNo))
    setShowDeletePopup(false)
    setItemToDelete(null)
  } catch (error) {
    if (error.response?.status === 409) {
      setDeleteConflict(error.response.data.details)
      setDeleteConflictMessage(error.response.data.message)
    } else {
      toast.error("Error deleting record")
    }
  } finally {
    setDeleteLoading(false)
  }
}

  const cancelDelete = () => {
  setShowDeletePopup(false)
  setItemToDelete(null)
  setDeleteConflict(null)
  setDeleteConflictMessage("")
}

  const handleInputChange = (field, value) => {
    setEditData((prev) => ({ ...prev, [field]: value }));
  };

  const renderEditableCell = (row, field, value) => {
    if (editingRow === row.lineId) {
      return (
        <input
          type={field.includes("Date") ? "date" : field.includes("Qty") || field.includes("Weight") ? "number" : "text"}
          value={editData[field] || ""}
          onChange={(e) => handleInputChange(field, e.target.value)}
          className="dedbsEditInput"
        />
      );
    }
    return <span>{value || "-"}</span>;
  };

  const filteredClients = clients.filter((client) => {
    if (typeof client !== 'string' || !client) return false;
    return client.toLowerCase().includes(clientSearchTerm.toLowerCase());
  });

  const filteredWorkOrders = workOrders.filter((workOrder) => {
    if (typeof workOrder !== 'string' || !workOrder) return false;
    return workOrder.toLowerCase().includes(workOrderSearchTerm.toLowerCase());
  });

  const uniqueSearchResults = useMemo(() => {
    const uniqueMap = new Map();
    searchResults.forEach((row) => {
      const key = `${row.drawingNo}_${row.markNo}_${row.dataSource}`;
      if (!uniqueMap.has(key)) uniqueMap.set(key, row);
    });
    return Array.from(uniqueMap.values());
  }, [searchResults]);

  const sortedResults = useMemo(() => {
    if (!sortOrder) return uniqueSearchResults;
    return [...uniqueSearchResults].sort((a, b) => {
      const nameA = (a.markNo || "").toUpperCase();
      const nameB = (b.markNo || "").toUpperCase();
      if (sortOrder === 'asc') {
        return nameA < nameB ? -1 : nameA > nameB ? 1 : 0;
      } else {
        return nameA > nameB ? -1 : nameA < nameB ? 1 : 0;
      }
    });
  }, [uniqueSearchResults, sortOrder]);

  const totalPages = Math.ceil(sortedResults.length / itemsPerPage);
  const currentResults = sortedResults.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const { totalMarkWeight, totalMarkQty, totalMarkedWgt } = useMemo(() => {
    return uniqueSearchResults.reduce(
      (acc, row) => {
        acc.totalMarkWeight += Number.parseFloat(row.markWeight) || 0;
        acc.totalMarkQty += Number.parseInt(row.markedQty) || 0;
        acc.totalMarkedWgt += Number.parseFloat(row.totalMarkedWgt) || 0;
        return acc;
      },
      { totalMarkWeight: 0, totalMarkQty: 0, totalMarkedWgt: 0 }
    );
  }, [uniqueSearchResults]);

  const { pageMarkWeight, pageMarkQty, pageMarkedWgt } = useMemo(() => {
    return currentResults.reduce(
      (acc, row) => {
        acc.pageMarkWeight += Number.parseFloat(row.markWeight) || 0;
        acc.pageMarkQty += Number.parseInt(row.markedQty) || 0;
        acc.pageMarkedWgt += Number.parseFloat(row.totalMarkedWgt) || 0;
        return acc;
      },
      { pageMarkWeight: 0, pageMarkQty: 0, pageMarkedWgt: 0 }
    );
  }, [currentResults]);

  const handleSort = (order) => {
    setSortOrder(order);
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  return (
    <div className="dedbsContainer">
      <div className="dedbsHeader">
        <div className="dedbsHeaderContent">
          <h3 className="dedbsTitle">Drawing Entry Search</h3>
        </div>
        <button
          className="dedbsNewEntryButton"
          onClick={handleNewDrawingEntryClick}
          disabled={!roleLoaded}
          style={{
            backgroundColor: roleLoaded && canSaveWorkOrder ? "#2563eb" : "#94a3b8",
            cursor: roleLoaded && canSaveWorkOrder ? "pointer" : "not-allowed",
            opacity: roleLoaded ? (canSaveWorkOrder ? 1 : 0.7) : 0.6,
          }}
          title={roleLoaded ? (canSaveWorkOrder ? "Create New Drawing Entry" : "No permission") : "Loading permissions..."}
        >
          <FaPlus className="dedbsNewEntryIcon" />
          {roleLoaded ? "New Drawing Entry" : "Loading..."}
        </button>
      </div>

      <div className="dedbsSearchSection">
        <div className="dedbsFilters">
          <div className="dedbsFilterGroup">
            <label className="dedbsLabel">Client Name</label>
            <div className="dedbsSelectContainer">
              <div
                className="dedbsSelectField"
                onClick={() => {
                  setShowClientDropdown(!showClientDropdown);
                  if (!showClientDropdown) setShowWorkOrderDropdown(false);
                }}
              >
                <span className={selectedClientState ? "dedbsSelectedValue" : "dedbsPlaceholder"}>
                  {selectedClientState || "Select Client Name..."}
                </span>
                <FaChevronDown className={`dedbsDropdownArrow ${showClientDropdown ? "rotated" : ""}`} />
              </div>
              {showClientDropdown && (
                <div className="dedbsDropdownPanel">
                  <div className="dedbsSearchBox">
                    <input
                      type="text"
                      placeholder="Search clients..."
                      value={clientSearchTerm}
                      onChange={(e) => setClientSearchTerm(e.target.value)}
                      className="dedbsSearchInput"
                      onClick={(e) => e.stopPropagation()}
                    />
                    <button className="dedbsAddButton" onClick={() => window.open("/client/management", "_blank")}>
                      <FiPlus size={14} />
                      <span style={{ marginLeft: "4px" }}>Add</span>
                    </button>
                  </div>
                  <div className="dedbsDropdownOptions">
                    {filteredClients.map((client) => (
                      <div
                        key={client}
                        className={`dedbsDropdownOption ${selectedClientState === client ? "selected" : ""}`}
                        onClick={() => {
                          setSelectedClientState(client);
                          setShowClientDropdown(false);
                          setSelectedWorkOrderState("");
                        }}
                      >
                        <span>{client}</span>
                      </div>
                    ))}
                    {filteredClients.length === 0 && <div className="dedbsEmptyOption">No clients found</div>}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="dedbsFilterGroup">
            <label className="dedbsLabel">Work Order</label>
            <div className="dedbsSelectContainer">
              <div
                className="dedbsSelectField"
                onClick={() => {
                  setShowWorkOrderDropdown(!showWorkOrderDropdown);
                  if (!showWorkOrderDropdown) setShowClientDropdown(false);
                }}
                style={{
                  opacity: selectedClientState ? 1 : 0.5,
                  cursor: selectedClientState ? "pointer" : "not-allowed",
                }}
              >
                <span className={selectedWorkOrderState ? "dedbsSelectedValue" : "dedbsPlaceholder"}>
                  {selectedWorkOrderState || "Select Work Order..."}
                </span>
                <FaChevronDown className={`dedbsDropdownArrow ${showWorkOrderDropdown ? "rotated" : ""}`} />
              </div>
              {showWorkOrderDropdown && selectedClientState && (
                <div className="dedbsDropdownPanel">
                  <div className="dedbsSearchBox">
                    <input
                      type="text"
                      placeholder="Search work orders..."
                      value={workOrderSearchTerm}
                      onChange={(e) => setWorkOrderSearchTerm(e.target.value)}
                      className="dedbsSearchInput"
                      onClick={(e) => e.stopPropagation()}
                    />
                    <button className="dedbsAddButton" onClick={() => window.open("/workorder/management", "_blank")}>
                      <FiPlus size={14} />
                      <span style={{ marginLeft: "4px" }}>Add</span>
                    </button>
                  </div>
                  <div className="dedbsDropdownOptions">
                    {filteredWorkOrders.map((workOrder) => (
                      <div
                        key={workOrder}
                        className={`dedbsDropdownOption ${selectedWorkOrderState === workOrder ? "selected" : ""}`}
                        onClick={() => {
                          setSelectedWorkOrderState(workOrder);
                          setShowWorkOrderDropdown(false);
                        }}
                      >
                        <span>{workOrder}</span>
                      </div>
                    ))}
                    {filteredWorkOrders.length === 0 && <div className="dedbsEmptyOption">No work orders found</div>}
                  </div>
                </div>
              )}
            </div>
          </div>

          <button onClick={handleSearch} disabled={!selectedWorkOrderState || loading} className="dedbsSearchButton">
            <FaSearch className="dedbsSearchIcon" />
            {loading ? "Searching..." : "Search"}
          </button>
        </div>
      </div>

      {showResults && (
        <div className="dedbsResultsSection">
          <div className="dedbsResultsHeader">
            <h4>Search Results ({uniqueSearchResults.length} unique records found)</h4>
          </div>
          {uniqueSearchResults.length > 0 ? (
            <>
              <div className="dedbsSortSection">
                <button 
                  className={`dedbsSortButton ${sortOrder === 'asc' ? 'active' : ''}`} 
                  onClick={() => handleSort('asc')}
                >
                  A-Z
                </button>
                <button 
                  className={`dedbsSortButton ${sortOrder === 'desc' ? 'active' : ''}`} 
                  onClick={() => handleSort('desc')}
                >
                  Z-A
                </button>
              </div>
              <div className="dedbsTableWrapper">
                <table className="dedbsTable">
                  <thead>
                    <tr>
                      <th>SL.NO</th>
                      <th>Type</th>
                      <th>Service Description</th>
                      <th>Building Name</th>
                      <th>Drawing No</th>
                      <th>Drawing Received Date</th>
                      <th>Target Date</th>
                      <th>Mark No</th>
                      <th>Mark Wgt</th>
                      <th>Mark Qty</th>
                      <th>Total Mark Weight</th>
                      <th>File</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentResults.map((row, index) => (
                      <tr key={`${row.lineId}_${row.dataSource}`} className="dedbsTableRow">
                        <td><div className="dedbsSerialNumber">{(currentPage - 1) * itemsPerPage + index + 1}</div></td>
                        <td>
                          <span className={`dedbsTypeIndicator ${row.displayType}`}>
                            {row.displayType === "pre_fabricated"
                              ? "PRE-FABRICATED"
                              : row.displayType === "work_order_out"
                              ? "WORK ORDER OUT"
                              : row.displayType === "erection"
                              ? "ERECTION"
                              : row.displayType === "alignment"
                              ? "ALIGNMENT"
                              : row.displayType === "painting"
                              ? "PAINTING"
                              : "FABRICATION"}
                          </span>
                        </td>
                        <td>
                          <span>{row.serviceDescAssigned || row.serviceDescription || row.serviceDesc || "-"}</span>
                        </td>
                        <td>
                          <span>{row.attribute2V || row.buildingName || row.plantLocation || row.building_name || "-"}</span>
                        </td>
                        <td>{renderEditableCell(row, "drawingNo", row.drawingNo)}</td>
                        <td>{renderEditableCell(row, "drawingReceivedDate", row.drawingReceivedDate)}</td>
                        <td>{renderEditableCell(row, "targetDate", row.targetDate)}</td>
                        <td>
                          {editingRow === row.lineId ? (
                            <input
                              type="text"
                              value={editData["markNo"] || ""}
                              onChange={(e) => handleInputChange("markNo", e.target.value)}
                              className="dedbsEditInput"
                            />
                          ) : (
                            <span
                              onClick={() => handleMarkNoClick(row)}
                              style={{ color: "#007bff", cursor: "pointer", textDecoration: "underline" }}
                              title="Click to edit this Mark No"
                            >
                              {row.markNo || "-"}
                            </span>
                          )}
                        </td>
                        <td>{renderEditableCell(row, "markWeight", row.markWeight)}</td>
                        <td>{renderEditableCell(row, "markedQty", row.markedQty)}</td>
                        <td>{renderEditableCell(row, "totalMarkedWgt", row.totalMarkedWgt)}</td>
                        <td>
                          {row.displayType === "fabrication" && row.fileUrl ? (
                            <button
                              className="dedbsActionButton dedbsDownloadButton"
                              onClick={async (e) => {
                                e.preventDefault();
                                try {
                                  const response = await api.get(
                                    `${API_BASE_URL}/getFileMetadata/byDrawingAndMark?drawingNo=${encodeURIComponent(
                                      row.drawingNo
                                    )}&markNo=${encodeURIComponent(row.markNo)}`
                                  );
                                  const metadata = response.data;
                                  const downloadUrl = metadata.downloadUrl || metadata.fileUrl;
                                  const fileName = metadata.fileName || `${row.drawingNo}_${row.markNo}_drawing.pdf`;
                                  if (downloadUrl) {
                                    const link = document.createElement("a");
                                    link.href = downloadUrl;
                                    link.download = fileName;
                                    link.target = "_blank";
                                    document.body.appendChild(link);
                                    link.click();
                                    document.body.removeChild(link);
                                    toast.success(`Downloading: ${fileName}`);
                                  } else {
                                    toast.warning("No file link available");
                                  }
                                } catch (error) {
                                  console.error("Download failed:", error);
                                  toast.error("Failed to download file");
                                }
                              }}
                              title="Download File"
                              style={{
                                backgroundColor: "#1e3a8a",
                                color: "white",
                                padding: "6px 10px",
                                border: "none",
                                borderRadius: "4px",
                                cursor: "pointer",
                              }}
                            >
                              <IoMdCloudDownload size={18} />
                            </button>
                          ) : (
                            <div
                              title="No file attached"
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                color: "#94a3b8",
                                fontSize: "18px",
                              }}
                            >
                              <IoMdAttach style={{ opacity: 0.5 }} />
                            </div>
                          )}
                        </td>
                        <td>
                          <div className="dedbsActions">
                            {editingRow === row.lineId ? (
                              <>
                                <button
                                  className="dedbsActionButton dedbsSaveButton"
                                  onClick={() => handleSaveEdit(row.lineId, row.dataSource)}
                                  title="Save"
                                >
                                  Save
                                </button>
                                <button
                                  className="dedbsActionButton dedbsCancelButton"
                                  onClick={() => {
                                    setEditingRow(null);
                                    setEditData({});
                                  }}
                                  title="Cancel"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                <RestrictedRoles>
                                  <button
                                    className="dedbsActionButton dedbsEditButton"
                                    onClick={() => handleEdit(row)}
                                    title="Edit"
                                  >
                                    <FaEdit />
                                  </button>
                                </RestrictedRoles>
                                <RestrictedRoles>
                                  <button
                                    className="dedbsActionButton dedbsDeleteButton"
                                    onClick={() => handleDelete(row)}
                                    title="Delete"
                                  >
                                    <FaTrash />
                                  </button>
                                </RestrictedRoles>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="dedbsTotalsRow">
                      <td colSpan="8" style={{ textAlign: "right", fontWeight: "bold" }}>
                        Page Totals:
                      </td>
                      <td style={{ fontWeight: "bold" }}>{pageMarkWeight.toFixed(3)}</td>
                      <td style={{ fontWeight: "bold" }}>{pageMarkQty}</td>
                      <td style={{ fontWeight: "bold" }}>{pageMarkedWgt.toFixed(3)}</td>
                      <td></td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <div className="drawingentry-search-pagination">
                <button 
                  onClick={() => handlePageChange(currentPage - 1)} 
                  disabled={currentPage === 1}
                  className="drawingentry-search-pagination-button"
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`drawingentry-search-pagination-button ${currentPage === page ? 'active' : ''}`}
                  >
                    {page}
                  </button>
                ))}
                <button 
                  onClick={() => handlePageChange(currentPage + 1)} 
                  disabled={currentPage === totalPages}
                  className="drawingentry-search-pagination-button"
                >
                  Next
                </button>
              </div>
              <div className="dedbsAllTotals">
                <h4>All Records Totals</h4>
                <table className="dedbsAllTotalsTable">
                  <tbody>
                    <tr>
                      <td>Mark Weight:</td>
                      <td>{totalMarkWeight.toFixed(3)}</td>
                    </tr>
                    <tr>
                      <td>Mark Qty:</td>
                      <td>{totalMarkQty}</td>
                    </tr>
                    <tr>
                      <td>Total Mark Weight:</td>
                      <td>{totalMarkedWgt.toFixed(3)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="dedbsNoResults">
              <p>No records found for the selected criteria.</p>
            </div>
          )}
        </div>
      )}

      {showDeletePopup && itemToDelete && (
  <DeleteDrawingEntryPopup
    isOpen={showDeletePopup}
    onConfirm={confirmDelete}
    onCancel={cancelDelete}
    itemData={{
      drawingNo: itemToDelete.drawingNo,
      markNo: itemToDelete.markNo,
      attribute2V: itemToDelete.attribute2V,
    }}
    isDeleting={deleteLoading}
    conflictDetails={deleteConflict}
    conflictMessage={deleteConflictMessage}
  />
)}
      {showAccessPopup && (
        <div className="dedbsAccessPopupOverlay">
          <div className="dedbsAccessPopup">
            <h3>Access Denied</h3>
            <p>You do not have permission to create new drawing entries.</p>
            <button onClick={() => setShowAccessPopup(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DrawingEntryDatabaseSearch;