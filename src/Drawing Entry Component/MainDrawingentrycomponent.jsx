import { useState, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import DrawingEntryWrapper from "../Drawing Entry Component/DrawingEntryWrapper";
import DrawingEntryDatabaseSearch from "../Drawing Entry Component/DrawingEntryDatabaseSearch";
import DrawingEntry from "../Drawing Entry Component/DrawingEntry";
import PreFabricatedDrawingEntry from "../Drawingentryprefabricatedcomponent/Erectionprefabricated";
import WorkOrderOutDrawingEntry from "../Drawing Entry Component/WorkOrderOutDrawingEntry";
import MeterDrawingEntry from "../Drawing Entry Component/MeterDrawingentry";
import InchMeterDrawingEntry from "../Drawing Entry Component/InchMeterDrawingEntry";
import SquareMeterDrawingEntry from "../Drawing Entry Component/SquareMeterDrawingEntry";
import CubicMeterDrawingEntry from "../Drawing Entry Component/CubicMeterDrawingEntry";
import NumberAndEachDrawingEntry from "../Drawing Entry Component/numberoreachdrawingentry";
import api from "../config/apiinstance";
import API_NATURAL from "../config/api";

const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`;
const API_BASE_URL2 = `${API_NATURAL.MAIN_API}/`;

const MainDrawingEntryApp = () => {
  const [currentView, setCurrentView] = useState("search_db");
  const [filterData, setFilterData] = useState({
    clientName: "",
    workOrderNumber: "",
    serviceDescription: "",
    uom: "",
    lineId: null,
    orderId: null,
  });

  const [editDataForEntry, setEditDataForEntry] = useState(null);
  const [clientOptions, setClientOptions] = useState([]);
  const [workOrderOptions, setWorkOrderOptions] = useState([]);
  const [redirectFromSave, setRedirectFromSave] = useState(false);
  const [savedWorkOrder, setSavedWorkOrder] = useState("");
  const [savedBuildingName, setSavedBuildingName] = useState("");
    const [passedEntryUom, setPassedEntryUom] = useState("");

  useEffect(() => {
    fetchClients();
    fetchWorkOrders();
  }, []);

  const fetchClients = async () => {
    try {
      const response = await api.get(`${API_BASE_URL2}api/ledgers`);
      const data = response.data;
      if (Array.isArray(data) && data.length > 0) {
        const formattedOptions = data.map((ledger) => ({
          value: ledger.ledgerName || ledger.name || `Client_${ledger.id}`,
          label: ledger.ledgerName || ledger.name || `Client ${ledger.id}`,
          clientData: ledger,
        }));
        setClientOptions(formattedOptions);
      } else {
        setClientOptions([]);
      }
    } catch (error) {
      console.error("Error fetching clients:", error);
      setClientOptions([]);
      toast.error(`Error connecting to server: ${error.message}`);
    }
  };

  const fetchWorkOrders = async () => {
    try {
      const response = await api.get(`${API_BASE_URL}/getworkorder/number`);
      const data = response.data;
      if (Array.isArray(data) && data.length > 0) {
        const formattedOptions = data.map((workOrder) => ({
          value: workOrder,
          label: workOrder,
        }));
        setWorkOrderOptions(formattedOptions);
      } else {
        setWorkOrderOptions([]);
      }
    } catch (error) {
      console.error("Error fetching work orders:", error);
      setWorkOrderOptions([]);
      toast.error(`Error connecting to server: ${error.message}`);
    }
  };

  const handleFilterSelect = (fieldName, value) => {
    setFilterData((prev) => ({
      ...prev,
      [fieldName]: value,
    }));
  };

  const handleClearClickFromWrapper = () => {
    setFilterData({
      clientName: "",
      workOrderNumber: "",
      serviceDescription: "",
      uom: "",
      lineId: null,
      orderId: null,
    });
    setCurrentView("search_db");
    setEditDataForEntry(null);
    setRedirectFromSave(false);
    setSavedWorkOrder("");
    setSavedBuildingName("");
    toast.info("Filters cleared");
  };

  const handleNewDrawingEntryFromDbSearch = () => {
    setCurrentView("wrapper_for_new");
    setEditDataForEntry(null);
  };

  const handleEditDrawingEntryFromDbSearch = async (markNo, entryType = null) => {
    try {
      let response;
      let data = [];
      let transformedData = [];

      if (entryType === "erection_assigned_ra_no") {
        response = await api.get(
          `${API_BASE_URL}/erection-assigned-ra-no/searchAssignedRaNoByMarkNo/details?markNo=${encodeURIComponent(markNo)}`
        );
        data = response.data;
        if (Array.isArray(data) && data.length > 0) {
          transformedData = data.map((item) => ({
            id: item.id,
            workOrder: item.work_order || item.workOrder,
            orderId: item.order_id || item.orderId,
            clientName: item.client_name || item.clientName || "",
            serviceDescription: item.service_desc || item.serviceDesc || "",
            uom: item.uom || "MT",
            department: item.project_name || item.projectName || "",
            workLocation: item.work_location || item.workLocation || "",
            buildingName: item.building_name || item.buildingName || "",
            vehicleNumber: item.vehicle_number || item.vehicleNumber || "",
            loadNumber: item.load_number || item.loadNumber || "",
            plotNumber: item.lot_number || item.lotNumber || "",
            drawingNo: item.drawing_no || item.drawingNo || "",
            markNo: item.mark_no || item.markNo || "",
            markWeight: item.mark_weight || item.markWeight || 0,
            markQty: item.mark_qty || item.markQty || 0,
            totalMarkWeight: item.total_mark_weight || item.totalMarkWeight || 0,
            remarks: item.remarks || "",
            serviceDescContinued: item.data_module || item.dataModule || "Erection",
            dataSource: "erection_assigned_ra_no",
          }));
          setEditDataForEntry(transformedData);
          setCurrentView("pre_fabricated_entry_for_edit");
          toast.success(`Loading ${transformedData.length} Erection Assigned entries for Mark No: ${markNo}`);
          return;
        }
      }

      if (entryType === "alignment_assigned_ra_no") {
        response = await api.get(
          `${API_BASE_URL}/alignment-assigned-ra-no/searchAssignedRaNoByMarkNo/details?markNo=${encodeURIComponent(markNo)}`
        );
        data = response.data;
        if (Array.isArray(data) && data.length > 0) {
          transformedData = data.map((item) => ({
            id: item.id,
            workOrder: item.work_order || item.workOrder,
            orderId: item.order_id || item.orderId,
            clientName: item.client_name || item.clientName || "",
            serviceDescription: item.service_desc || item.serviceDesc || "",
            uom: item.uom || "MT",
            department: item.project_name || item.projectName || "",
            workLocation: item.work_location || item.workLocation || "",
            buildingName: item.building_name || item.buildingName || "",
            vehicleNumber: item.vehicle_number || item.vehicleNumber || "",
            loadNumber: item.load_number || item.loadNumber || "",
            plotNumber: item.lot_number || item.lotNumber || "",
            drawingNo: item.drawing_no || item.drawingNo || "",
            markNo: item.mark_no || item.markNo || "",
            markWeight: item.mark_weight || item.markWeight || 0,
            markQty: item.mark_qty || item.markQty || 0,
            totalMarkWeight: item.total_mark_weight || item.totalMarkWeight || 0,
            remarks: item.remarks || "",
            serviceDescContinued: item.data_module || item.dataModule || "Alignment",
            dataSource: "alignment_assigned_ra_no",
          }));
          setEditDataForEntry(transformedData);
          setCurrentView("pre_fabricated_entry_for_edit");
          toast.success(`Loading ${transformedData.length} Alignment Assigned entries for Mark No: ${markNo}`);
          return;
        }
      }

      if (entryType === "painting_assigned_ra_no") {
        response = await api.get(
          `${API_BASE_URL}/painting-assigned/searchAssignedRaNoByMarkNo/details?markNo=${encodeURIComponent(markNo)}`
        );
        data = response.data;
        if (Array.isArray(data) && data.length > 0) {
          transformedData = data.map((item) => ({
            id: item.id,
            workOrder: item.work_order || item.workOrder,
            orderId: item.order_id || item.orderId,
            clientName: item.client_name || item.clientName || "",
            serviceDescription: item.service_desc || item.serviceDesc || "",
            uom: item.uom || "MT",
            department: item.project_name || item.projectName || "",
            workLocation: item.work_location || item.workLocation || "",
            buildingName: item.building_name || item.buildingName || "",
            vehicleNumber: item.vehicle_number || item.vehicleNumber || "",
            loadNumber: item.load_number || item.loadNumber || "",
            plotNumber: item.lot_number || item.lotNumber || "",
            drawingNo: item.drawing_no || item.drawingNo || "",
            markNo: item.mark_no || item.markNo || "",
            markWeight: item.mark_weight || item.markWeight || 0,
            markQty: item.mark_qty || item.markQty || 0,
            totalMarkWeight: item.total_mark_weight || item.totalMarkWeight || 0,
            remarks: item.remarks || "",
            serviceDescContinued: item.data_module || item.dataModule || "Painting",
            dataSource: "painting_assigned_ra_no",
          }));
          setEditDataForEntry(transformedData);
          setCurrentView("pre_fabricated_entry_for_edit");
          toast.success(`Loading ${transformedData.length} Painting Assigned entries for Mark No: ${markNo}`);
          return;
        }
      }

      if (entryType === "pre_fabricated") {
        response = await api.get(
          `${API_BASE_URL}/searchPreFabricatedModulesByMarkNo/details?markNo=${encodeURIComponent(markNo)}`
        );
        data = response.data;
        if (Array.isArray(data) && data.length > 0) {
          setEditDataForEntry(data);
          setCurrentView("pre_fabricated_entry_for_edit");
          toast.success(`Loading ${data.length} pre-fabricated entries for Mark No: ${markNo}`);
          return;
        }
      }

      if (entryType === "work_order_out") {
        response = await api.get(
          `${API_BASE_URL}/searchWorkOrderOutByMarkNo/details?markNo=${encodeURIComponent(markNo)}`
        );
        data = response.data;
        if (Array.isArray(data) && data.length > 0) {
          setEditDataForEntry(data);
          setCurrentView("work_order_out_entry_for_edit");
          toast.success(`Loading ${data.length} Work Order Out entries for Mark No: ${markNo}`);
          return;
        }
      }

      if (entryType === "meter" || entryType === "inch_meter" || entryType === "square_meter" || entryType === "cubic_meter" || entryType === "number_each") {
        response = await api.get(
          `${API_BASE_URL}/searchBitsDrawingEntriesByMarkNo/details?markNo=${encodeURIComponent(markNo)}`
        );
        data = response.data;
        if (Array.isArray(data) && data.length > 0) {
          setEditDataForEntry(data);

          if (entryType === "meter") setCurrentView("meter_entry_for_edit");
          else if (entryType === "inch_meter") setCurrentView("inch_meter_entry_for_edit");
          else if (entryType === "square_meter") setCurrentView("square_meter_entry_for_edit");
          else if (entryType === "cubic_meter") setCurrentView("cubic_meter_entry_for_edit");
          else if (entryType === "number_each") setCurrentView("number_each_entry_for_edit");

          toast.success(`Loading ${data.length} entries for Mark No: ${markNo}`);
          return;
        }
      }

      // Promise.allSettled (not Promise.all): the pre-fabricated lookup failing on its own
      // (e.g. no pre-fab records for this mark, or a transient error) must never block loading
      // the far more common plain Fabrication (bits) data for editing.
      const [bitsOutcome, preFabOutcome] = await Promise.allSettled([
        api.get(`${API_BASE_URL}/searchBitsDrawingEntriesByMarkNo/details?markNo=${encodeURIComponent(markNo)}`),
        api.get(`${API_BASE_URL}/searchPreFabricatedModulesByMarkNo/details?markNo=${encodeURIComponent(markNo)}`),
      ]);

      if (preFabOutcome.status === "rejected") {
        console.error("Error fetching pre-fabricated entries for edit:", preFabOutcome.reason);
      }
      if (bitsOutcome.status === "rejected") {
        console.error("Error fetching bits drawing entries for edit:", bitsOutcome.reason);
      }

      let bitsData = bitsOutcome.status === "fulfilled" ? (bitsOutcome.value.data || []) : [];
      let preFabData = preFabOutcome.status === "fulfilled" ? (preFabOutcome.value.data || []) : [];

      if (preFabData.length > 0) {
        setEditDataForEntry(preFabData);
        setCurrentView("pre_fabricated_entry_for_edit");
        toast.success(`Loading ${preFabData.length} pre-fabricated entries for Mark No: ${markNo}`);
      } else if (bitsData.length > 0) {
        setEditDataForEntry(bitsData);
        setCurrentView("entry_for_edit");
        toast.success(`Loading ${bitsData.length} fabrication entries for Mark No: ${markNo}`);
      } else {
        toast.error(`No entries found for Mark No: ${markNo}`);
      }
    } catch (error) {
      console.error("Error fetching entries for edit:", error);
      toast.error("Error fetching entries for edit.");
    }
  };

  const handleBackToSearchDbFromWrapper = () => {
    setCurrentView("search_db");
    setFilterData({
      clientName: "",
      workOrderNumber: "",
      serviceDescription: "",
      uom: "",
      lineId: null,
      orderId: null,
    });
    setEditDataForEntry(null);
  };

  const handleBackToWrapperFromEntry = () => {
    setCurrentView("wrapper_for_new");
    setEditDataForEntry(null);
  };

  const handleBackToSearchDbFromEntry = () => {
    setCurrentView("search_db");
    setEditDataForEntry(null);
  };

  const handleSaveSuccess = (workOrder = "", buildingName = "") => {
    if (workOrder && buildingName) {
      setRedirectFromSave(true);
      setSavedWorkOrder(workOrder);
      setSavedBuildingName(buildingName);
      toast.success(`Redirecting to search with Work Order: ${workOrder} and Building: ${buildingName}`);
    }

    setCurrentView("search_db");
    setEditDataForEntry(null);
  };

  return (
    <div className="main-app-container">
      {currentView === "search_db" && (
        <DrawingEntryDatabaseSearch
          selectedWorkOrder={redirectFromSave ? savedWorkOrder : filterData.workOrderNumber}
          selectedBuildingName={redirectFromSave ? savedBuildingName : ""}
          onNewDrawingEntry={handleNewDrawingEntryFromDbSearch}
          selectedFilterData={filterData}
          onEditDrawingEntry={handleEditDrawingEntryFromDbSearch}
          autoSearch={redirectFromSave}
        />
      )}

      {currentView === "wrapper_for_new" && (
        <DrawingEntryWrapper
          filterData={filterData}
          onFilterSelect={handleFilterSelect}
          onSearchClick={() => {}}
          onClearClick={handleClearClickFromWrapper}
          clientOptions={clientOptions}
          workOrderOptions={workOrderOptions}
          onBackToSearchDb={handleBackToSearchDbFromWrapper}
          showBackButton={true}
          onProceedToEntry={(view, extra = {}) => {
  setCurrentView(view);
  if (extra.uom) {
    setPassedEntryUom(extra.uom);   // ← STORE IT HERE
  }
}}
        />
      )}

      {(currentView === "work_order_out_entry_for_new" || currentView === "work_order_out_entry_for_edit") && (
        <WorkOrderOutDrawingEntry
          initialData={editDataForEntry}
          filterData={filterData}
          onBackToSearch={
            currentView === "work_order_out_entry_for_edit"
              ? handleBackToSearchDbFromEntry
              : handleBackToWrapperFromEntry
          }
          onSaveSuccess={handleSaveSuccess}
          isEditMode={currentView === "work_order_out_entry_for_edit"}
        />
      )}

      {(currentView === "entry_for_new" || currentView === "entry_for_edit") && (
        <DrawingEntry
          initialData={editDataForEntry}
          filterData={filterData}
          onBackToSearch={
            currentView === "entry_for_edit" ? handleBackToSearchDbFromEntry : handleBackToWrapperFromEntry
          }
          onSaveSuccess={handleSaveSuccess}
          isEditMode={currentView === "entry_for_edit"}
        />
      )}

      {(currentView === "pre_fabricated_entry_for_new" || currentView === "pre_fabricated_entry_for_edit") && (
  <PreFabricatedDrawingEntry
    initialData={editDataForEntry}
    filterData={filterData}
    onBackToSearch={
      currentView === "pre_fabricated_entry_for_edit"
        ? handleBackToSearchDbFromEntry
        : handleBackToWrapperFromEntry
    }
    onSaveSuccess={handleSaveSuccess}
    isEditMode={currentView === "pre_fabricated_entry_for_edit"}
    department={filterData?.department}
    workLocation={filterData?.workLocation}
    assignedModuleName={
      filterData?.assignedModule === "Not Assigned"
        ? (filterData?.inferredDataModule?.charAt(0).toUpperCase() + filterData?.inferredDataModule?.slice(1) || "Fabrication")
        : (filterData?.assignedModule ||
           filterData?.inferredDataModule ||
           filterData?.dataModule ||
           "Pre-Fabricated / Erection Drawing Entry")
    }
    dataSourceType="pre_fabricated"
    passedUom={passedEntryUom || filterData.uom || editDataForEntry?.[0]?.uom || ""}  // ← THIS LINE
  />
)}

      {(currentView === "meter_entry_for_new" || currentView === "meter_entry_for_edit") && (
        <MeterDrawingEntry
          initialData={editDataForEntry}
          filterData={filterData}
          onBackToSearch={
            currentView === "meter_entry_for_edit" ? handleBackToSearchDbFromEntry : handleBackToWrapperFromEntry
          }
          onSaveSuccess={handleSaveSuccess}
          isEditMode={currentView === "meter_entry_for_edit"}
        />
      )}

      {(currentView === "inch_meter_entry_for_new" || currentView === "inch_meter_entry_for_edit") && (
        <InchMeterDrawingEntry
          initialData={editDataForEntry}
          filterData={filterData}
          onBackToSearch={
            currentView === "inch_meter_entry_for_edit" ? handleBackToSearchDbFromEntry : handleBackToWrapperFromEntry
          }
          onSaveSuccess={handleSaveSuccess}
          isEditMode={currentView === "inch_meter_entry_for_edit"}
        />
      )}

      {(currentView === "square_meter_entry_for_new" || currentView === "square_meter_entry_for_edit") && (
        <SquareMeterDrawingEntry
          initialData={editDataForEntry}
          filterData={filterData}
          onBackToSearch={
            currentView === "square_meter_entry_for_edit" ? handleBackToSearchDbFromEntry : handleBackToWrapperFromEntry
          }
          onSaveSuccess={handleSaveSuccess}
          isEditMode={currentView === "square_meter_entry_for_edit"}
        />
      )}

      {(currentView === "cubic_meter_entry_for_new" || currentView === "cubic_meter_entry_for_edit") && (
        <CubicMeterDrawingEntry
          initialData={editDataForEntry}
          filterData={filterData}
          onBackToSearch={
            currentView === "cubic_meter_entry_for_edit" ? handleBackToSearchDbFromEntry : handleBackToWrapperFromEntry
          }
          onSaveSuccess={handleSaveSuccess}
          isEditMode={currentView === "cubic_meter_entry_for_edit"}
        />
      )}

      {(currentView === "number_each_entry_for_new" || currentView === "number_each_entry_for_edit") && (
        <NumberAndEachDrawingEntry
          initialData={editDataForEntry}
          filterData={filterData}
          onBackToSearch={
            currentView === "number_each_entry_for_edit" ? handleBackToSearchDbFromEntry : handleBackToWrapperFromEntry
          }
          onSaveSuccess={handleSaveSuccess}
          isEditMode={currentView === "number_each_entry_for_edit"}
        />
      )}

      <ToastContainer />
    </div>
  );
};

export default MainDrawingEntryApp;