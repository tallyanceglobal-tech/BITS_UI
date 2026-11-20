import { useState, useEffect } from "react";
import { IoMdOpen } from "react-icons/io";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { MdSave, MdEdit, MdDelete, MdCheck, MdClose } from "react-icons/md";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../Fabrication Design/squaremeterfabrication.css";
import API_NATURAL from "../config/api";

const SquareMeterFabrication = ({ onClear, selectedFilters = {} }) => {
  // State management
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);

  // Dropdown data - Using SQUARE_METER_MODULE
  const [workOrders, setWorkOrders] = useState([]);
  const [buildingNames, setBuildingNames] = useState([]);
  const [drawingNumbers, setDrawingNumbers] = useState([]);
  const [markNumbers, setMarkNumbers] = useState([]);

  // Filter states
  const [selectedWorkOrder, setSelectedWorkOrder] = useState("");
  const [selectedBuildingName, setSelectedBuildingName] = useState("");
  const [selectedDrawingNo, setSelectedDrawingNo] = useState("");
  const [selectedMarkNo, setSelectedMarkNo] = useState("");

  // Auto-populated fields
  const [markQty, setMarkQty] = useState("");
  const [eachMarkLength, setEachMarkLength] = useState("");
  const [totalMarkLength, setTotalMarkLength] = useState("");

  // Edit Mark Qty states
  const [editingMarkQty, setEditingMarkQty] = useState(false);
  const [editMarkQtyValue, setEditMarkQtyValue] = useState("");
  const [savingMarkQty, setSavingMarkQty] = useState(false);

  // Selected filter values for display
  const [selectedFiltersDisplay, setSelectedFiltersDisplay] = useState({
    workOrder: "",
    buildingName: "",
    drawingNo: "",
    markNo: "",
    markQty: "",
    eachMarkLength: "",
    totalMarkLength: "",
    raNo: "Not assigned yet",
    serviceDescription: "",
    uom: "",
    dataModule: "",
    subAgencyName: "", // New field
    subAgencyWorkOrderName: "", // New field
  });

  // Fabrication process states
  const [fabricationStages, setFabricationStages] = useState({});

  // State to track if search has been performed
  const [searchPerformed, setSearchPerformed] = useState(false);

  // Finish All checkbox state
  const [finishAllChecked, setFinishAllChecked] = useState(false);
  const [savingFinishAll, setSavingFinishAll] = useState(false);

  // Assign RA NO states
  const [showAssignRaNo, setShowAssignRaNo] = useState(false);
  const [assignRaNoValue, setAssignRaNoValue] = useState("");
  const [savingAssignRaNo, setSavingAssignRaNo] = useState(false);

  // Move to Erection popup state
  const [showMoveToErectionPopup, setShowMoveToErectionPopup] = useState(false);
  const [availableMarkNos, setAvailableMarkNos] = useState([]);
  const [selectedMarkNos, setSelectedMarkNos] = useState([]);
  const [savingMoveToErection, setSavingMoveToErection] = useState(false);

  // Edit states
  const [editingRow, setEditingRow] = useState(null);
  const [editFormData, setEditFormData] = useState({});

  // Delete confirmation modal states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  // Fabrication stages in order
  const FABRICATION_STAGES = ["cutting", "fitUp", "welding", "finishing"];
  const STAGE_LABELS = {
    cutting: "Cutting",
    fitUp: "Fit Up",
    welding: "Welding",
    finishing: "Finishing",
  };

  // Get heading based on UOM
  const getHeading = () => {
    return "Square Meter Production";
  };

  // Fetch work orders from square_meter_module and auto-populate from selectedFilters
  useEffect(() => {
    if (selectedFilters.workOrder && selectedFilters.workOrderSource?.includes("square_meter_module")) {
      setSelectedWorkOrder(selectedFilters.workOrder);
      handleWorkOrderChange(selectedFilters.workOrder, true);
    } else {
      fetchWorkOrders();
    }
  }, [selectedFilters]);

  // Fetch work orders from square_meter_module
  const fetchWorkOrders = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${API_NATURAL.API_SQUARE_METER_FABRIACTION_DATABASESEARCH}/getDistinctWorkOrdersFromSquareMeterModule/details`,
      );
      if (response.ok) {
        const data = await response.json();
        setWorkOrders(data || []);
        if (selectedFilters.workOrder && data.includes(selectedFilters.workOrder)) {
          setSelectedWorkOrder(selectedFilters.workOrder);
          handleWorkOrderChange(selectedFilters.workOrder, true);
        }
      } else {
        console.error("Error fetching work orders:", response.status);
        toast.error("Error fetching work orders");
      }
    } catch (error) {
      console.error("Error fetching work orders:", error);
      toast.error("Error fetching work orders: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle Work Order selection - now uses square_meter_module endpoints
  const handleWorkOrderChange = async (workOrder, isInitialLoad = false) => {
    setSelectedWorkOrder(workOrder);
    setSelectedBuildingName("");
    setSelectedDrawingNo("");
    setSelectedMarkNo("");
    setBuildingNames([]);
    setDrawingNumbers([]);
    setMarkNumbers([]);
    clearAutoPopulatedFields();
    setTableData([]);
    setFilteredData([]);
    setSearchPerformed(false);

    if (workOrder) {
      try {
        setLoading(true);
        // Fetch building names from square_meter_module
        const buildingResponse = await fetch(
          `${API_NATURAL.API_SQUARE_METER_FABRIACTION_DATABASESEARCH}/getDistinctBuildingNamesByWorkOrderFromSquareMeterModule/details?workOrder=${encodeURIComponent(workOrder)}`,
        );
        if (buildingResponse.ok) {
          const data = await buildingResponse.json();
          setBuildingNames(data || []);
          if (isInitialLoad && selectedFilters.buildingName && data.includes(selectedFilters.buildingName)) {
            handleBuildingNameChange(selectedFilters.buildingName, true);
          }
        } else {
          console.error("Error fetching building names:", buildingResponse.status);
          setBuildingNames([]);
        }

        setSelectedFiltersDisplay((prev) => ({
          ...prev,
          workOrder,
          buildingName: "",
          drawingNo: "",
          markNo: "",
          markQty: "",
          eachMarkLength: "",
          totalMarkLength: "",
          raNo: "Not assigned yet",
          serviceDescription: selectedFilters.serviceDescription || "",
          uom: selectedFilters.uom || "",
          dataModule: selectedFilters.dataModule || "",
          subAgencyName: "", // Reset new field
          subAgencyWorkOrderName: "", // Reset new field
        }));
      } catch (error) {
        console.error("Error fetching building names:", error);
        toast.error("Error fetching building names: " + error.message);
        setBuildingNames([]);
      } finally {
        setLoading(false);
      }
    }
  };

  // Handle Building Name selection - fetch drawing numbers from square_meter_module data
  const handleBuildingNameChange = async (buildingName, isInitialLoad = false) => {
    setSelectedBuildingName(buildingName);
    setSelectedDrawingNo("");
    setSelectedMarkNo("");
    setDrawingNumbers([]);
    setMarkNumbers([]);
    clearAutoPopulatedFields();
    setTableData([]);
    setFilteredData([]);
    setSearchPerformed(false);

    if (selectedWorkOrder && buildingName) {
      try {
        setLoading(true);
        // Get all records for this work order and building, then extract unique drawing numbers
        const response = await fetch(
          `${API_NATURAL.API_SQUARE_METER_FABRIACTION_DATABASESEARCH}/getSquareMeterModulesByWorkOrderAndBuildingName/details?workOrder=${encodeURIComponent(selectedWorkOrder)}&buildingName=${encodeURIComponent(buildingName)}`,
        );
        if (response.ok) {
          const data = await response.json();
          // Extract unique drawing numbers
          const uniqueDrawingNumbers = [
            ...new Set(data.map((item) => item.drawingNo).filter((drawingNo) => drawingNo && drawingNo.trim() !== "")),
          ];
          setDrawingNumbers(uniqueDrawingNumbers || []);
          if (isInitialLoad && selectedFilters.drawingNo && uniqueDrawingNumbers.includes(selectedFilters.drawingNo)) {
            handleDrawingNoChange(selectedFilters.drawingNo, true);
          }
        } else {
          console.error("Error fetching drawing numbers:", response.status);
          setDrawingNumbers([]);
        }

        setSelectedFiltersDisplay((prev) => ({
          ...prev,
          buildingName,
          drawingNo: "",
          markNo: "",
          markQty: "",
          eachMarkLength: "",
          totalMarkLength: "",
          raNo: "Not assigned yet",
          subAgencyName: "", // Reset new field
          subAgencyWorkOrderName: "", // Reset new field
        }));
      } catch (error) {
        console.error("Error fetching drawing numbers:", error);
        toast.error("Error fetching drawing numbers: " + error.message);
        setDrawingNumbers([]);
      } finally {
        setLoading(false);
      }
    }
  };

  // Handle Drawing No selection - fetch mark numbers from square_meter_module data
  const handleDrawingNoChange = async (drawingNo, isInitialLoad = false) => {
    setSelectedDrawingNo(drawingNo);
    setSelectedMarkNo("");
    setMarkNumbers([]);
    clearAutoPopulatedFields();
    setTableData([]);
    setFilteredData([]);
    setSearchPerformed(false);

    if (selectedWorkOrder && selectedBuildingName && drawingNo) {
      try {
        setLoading(true);
        // Get all records for this work order, building, and drawing, then extract unique mark numbers
        const response = await fetch(
          `${API_NATURAL.API_SQUARE_METER_FABRIACTION_DATABASESEARCH}/getSquareMeterModulesByWorkOrderAndBuildingName/details?workOrder=${encodeURIComponent(selectedWorkOrder)}&buildingName=${encodeURIComponent(selectedBuildingName)}`,
        );
        if (response.ok) {
          const data = await response.json();
          // Filter by drawing number and extract unique mark numbers
          const filteredData = data.filter((item) => item.drawingNo === drawingNo);
          const uniqueMarkNumbers = [
            ...new Set(filteredData.map((item) => item.markNo).filter((markNo) => markNo && markNo.trim() !== "")),
          ];
          setMarkNumbers(uniqueMarkNumbers || []);
          if (isInitialLoad && selectedFilters.markNo && uniqueMarkNumbers.includes(selectedFilters.markNo)) {
            handleMarkNoChange(selectedFilters.markNo, true);
          }
        } else {
          console.error("Error fetching mark numbers:", response.status);
          setMarkNumbers([]);
        }

        setSelectedFiltersDisplay((prev) => ({
          ...prev,
          drawingNo,
          markNo: "",
          markQty: "",
          eachMarkLength: "",
          totalMarkLength: "",
          raNo: "Not assigned yet",
          subAgencyName: "", // Reset new field
          subAgencyWorkOrderName: "", // Reset new field
        }));
      } catch (error) {
        console.error("Error fetching mark numbers:", error);
        toast.error("Error fetching mark numbers: " + error.message);
        setMarkNumbers([]);
      } finally {
        setLoading(false);
      }
    }
  };

  // Handle Mark No selection and auto-populate fields from square_meter_module
  const handleMarkNoChange = async (markNo, isInitialLoad = false) => {
    setSelectedMarkNo(markNo);
    clearAutoPopulatedFields();
    setTableData([]);
    setFilteredData([]);
    setSearchPerformed(false);

    if (selectedWorkOrder && selectedBuildingName && selectedDrawingNo && markNo) {
      try {
        setLoading(true);
        // Fetch the specific record from square_meter_module to auto-populate fields
        const response = await fetch(
          `${API_NATURAL.API_SQUARE_METER_FABRIACTION_DATABASESEARCH}/getSquareMeterModulesByWorkOrderAndBuildingName/details?workOrder=${encodeURIComponent(selectedWorkOrder)}&buildingName=${encodeURIComponent(selectedBuildingName)}`,
        );
        if (response.ok) {
          const data = await response.json();
          const matchedData = data.find((item) => item.drawingNo === selectedDrawingNo && item.markNo === markNo);
          if (matchedData) {
            setMarkQty(matchedData.markQty || "");
            setEachMarkLength(matchedData.eachMarkLength || "");
            setTotalMarkLength(matchedData.totalMarkLength || "");

            // Check if there's already an assigned RA NO in square_meter_fab_module
            let assignedRaNo = "Not assigned yet";
            try {
              const fabModuleResponse = await fetch(
                `${API_NATURAL.API_SQUARE_METER_FABRIACTION_DATABASESEARCH}/getSquareMeterFabModulesByWorkOrderBuildingDrawingMark/details?workOrder=${encodeURIComponent(selectedWorkOrder)}&buildingName=${encodeURIComponent(selectedBuildingName)}&drawingNo=${encodeURIComponent(selectedDrawingNo)}&markNo=${encodeURIComponent(markNo)}`,
              );
              if (fabModuleResponse.ok) {
                const fabData = await fabModuleResponse.json();
                if (Array.isArray(fabData) && fabData.length > 0) {
                  const fabRecord = fabData[0];
                  if (fabRecord.raNo && fabRecord.raNo.trim() !== "" && fabRecord.raNo !== "Not assigned yet") {
                    assignedRaNo = fabRecord.raNo;
                    console.log("Found existing RA NO:", assignedRaNo);
                  }
                }
              }
            } catch (error) {
              console.log("No existing fab module records found, using default RA NO");
            }

            setSelectedFiltersDisplay((prev) => ({
              ...prev,
              markNo,
              markQty: matchedData.markQty || "",
              eachMarkLength: matchedData.eachMarkLength || "",
              totalMarkLength: matchedData.totalMarkLength || "",
              raNo: assignedRaNo,
              subAgencyName: "", // Reset new field
              subAgencyWorkOrderName: "", // Reset new field
            }));
          } else {
            clearAutoPopulatedFields();
          }
        } else {
          console.error("Error fetching mark data:", response.status);
          clearAutoPopulatedFields();
        }
      } catch (error) {
        console.error("Error fetching mark data:", error);
        toast.error("Error fetching mark data: " + error.message);
        clearAutoPopulatedFields();
      } finally {
        setLoading(false);
      }
    }
  };

  // Clear auto-populated fields
  const clearAutoPopulatedFields = () => {
    setMarkQty("");
    setEachMarkLength("");
    setTotalMarkLength("");
  };

  // Calculate total mark length based on each mark length and mark qty
  const calculateTotalMarkLength = (eachLength, qty) => {
    const length = Number.parseFloat(eachLength) || 0;
    const quantity = Number.parseFloat(qty) || 0;
    return (length * quantity).toFixed(3);
  };

  // Handle edit mark qty
  const handleEditMarkQty = () => {
    setEditingMarkQty(true);
    setEditMarkQtyValue(markQty);
  };

  // Handle save mark qty
  const handleSaveMarkQty = () => {
    if (!editMarkQtyValue || editMarkQtyValue.trim() === "") {
      toast.warning("Please enter a valid Mark Qty");
      return;
    }
    setSavingMarkQty(true);

    try {
      // Update mark qty
      setMarkQty(editMarkQtyValue.trim());

      // Calculate and update total mark length
      const newTotalMarkLength = calculateTotalMarkLength(eachMarkLength, editMarkQtyValue.trim());
      setTotalMarkLength(newTotalMarkLength);

      // Update selected filters display
      setSelectedFiltersDisplay((prev) => ({
        ...prev,
        markQty: editMarkQtyValue.trim(),
        totalMarkLength: newTotalMarkLength,
      }));

      setEditingMarkQty(false);
      toast.success("Mark Qty updated successfully!");
    } catch (error) {
      console.error("Error updating mark qty:", error);
      toast.error("Error updating mark qty");
    } finally {
      setSavingMarkQty(false);
    }
  };

  // Handle cancel edit mark qty
  const handleCancelEditMarkQty = () => {
    setEditingMarkQty(false);
    setEditMarkQtyValue("");
  };

  // Initialize fabrication stages for a row
  const initializeFabricationStagesFromData = (id, rowData) => {
    setFabricationStages((prev) => ({
      ...prev,
      [id]: {
        cutting: false, // Always start with false for square_meter_module data
        fitUp: false,
        welding: false,
        finishing: false,
      },
    }));
  };

  // Handle fabrication stage checkbox change with sequential logic
  const handleStageChange = (id, stage, checked) => {
    setFabricationStages((prev) => {
      const currentStages = prev[id] || {
        cutting: false,
        fitUp: false,
        welding: false,
        finishing: false,
      };
      const newStages = { ...currentStages };
      const stageIndex = FABRICATION_STAGES.indexOf(stage);

      if (checked) {
        for (let i = 0; i <= stageIndex; i++) {
          newStages[FABRICATION_STAGES[i]] = true;
        }
      } else {
        for (let i = stageIndex; i < FABRICATION_STAGES.length; i++) {
          newStages[FABRICATION_STAGES[i]] = false;
        }
      }

      return {
        ...prev,
        [id]: newStages,
      };
    });
  };

  // Handle Assign RA NO button click
  const handleAssignRaNoClick = () => {
    setShowAssignRaNo(true);
  };

  // Handle Assign RA NO confirmation
  const handleAssignRaNoConfirm = async () => {
    if (!assignRaNoValue || assignRaNoValue.trim() === "") {
      toast.warning("Please enter RA NO value");
      return;
    }

    setSavingAssignRaNo(true);
    try {
      setSelectedFiltersDisplay((prev) => ({
        ...prev,
        raNo: assignRaNoValue.trim(),
      }));

      setShowAssignRaNo(false);
      toast.success(`RA NO assigned: ${assignRaNoValue.trim()}`);
      setAssignRaNoValue("");
    } catch (error) {
      console.error("Error assigning RA NO:", error);
      toast.error("Error assigning RA NO: " + error.message);
    } finally {
      setSavingAssignRaNo(false);
    }
  };

  // Handle Assign RA NO cancellation
  const handleAssignRaNoCancel = () => {
    setShowAssignRaNo(false);
    setAssignRaNoValue("");
  };

  // Handle Finish All button click
  const handleFinishAllClick = async () => {
    if (filteredData.length === 0) {
      toast.warning("No data to finish");
      return;
    }

    if (selectedFiltersDisplay.raNo === "Not assigned yet") {
      toast.warning("Please assign RA NO before finishing all");
      return;
    }

    setSavingFinishAll(true);
    try {
      // First: Select all stages for all rows
      const newFabricationStages = {};
      filteredData.forEach((row) => {
        newFabricationStages[row.id] = {
          cutting: true,
          fitUp: true,
          welding: true,
          finishing: true,
        };
      });

      setFabricationStages((prev) => ({
        ...prev,
        ...newFabricationStages,
      }));

      // Save fabrication entries to backend
      const fabricationEntries = filteredData.map((row) => ({
        orderId: selectedFilters.orderId || null,
        clientName: selectedFilters.clientName || null,
        workOrder: selectedFiltersDisplay.workOrder,
        buildingName: selectedFiltersDisplay.buildingName,
        drawingNo: selectedFiltersDisplay.drawingNo,
        markNo: selectedFiltersDisplay.markNo,
        markQty: Number.parseInt(selectedFiltersDisplay.markQty) || 0,
        eachMarkLength: Number.parseFloat(selectedFiltersDisplay.eachMarkLength) || 0.0,
        totalMarkLength: Number.parseFloat(selectedFiltersDisplay.totalMarkLength) || 0.0,
        raNo: selectedFiltersDisplay.raNo === "Not assigned yet" ? null : selectedFiltersDisplay.raNo,
        itemNo: row.itemNo,
        section: row.section,
        lengthMm: Number.parseFloat(row.lengthMm) || 0.0,
        widthMm: Number.parseFloat(row.widthMm) || 0.0, // Include width column for square meter
        itemQty: Number.parseInt(row.itemQty) || 0,
        totalArea: Number.parseFloat(row.totalArea) || 0.0, // Use totalArea instead of totalLength
        remarks: row.remarks,
        cuttingStage: "Y",
        fitUpStage: "Y",
        weldingStage: "Y",
        finishingStage: "Y",
        serviceDescription: selectedFiltersDisplay.serviceDescription,
        uom: selectedFiltersDisplay.uom,
        dataModule: selectedFiltersDisplay.dataModule,
        createdBy: "system",
        lastUpdatedBy: "system",
        status: "ACTIVE",
      }));

      console.log("Saving fabrication entries:", fabricationEntries);

      const response = await fetch(
        `${API_NATURAL.API_SQUARE_METER_FABRIACTION_DATABASESEARCH}/createSquareMeterFabModuleEntries/details`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(fabricationEntries),
        },
      );

      if (response.ok) {
        const result = await response.json();
        console.log("Fabrication save result:", result);

        if (result.success) {
          toast.success("Data saved to fabrication module successfully!");

          // Wait for 1 second to ensure data is saved
          setTimeout(async () => {
            // Fetch available mark numbers from square_meter_fab_module for popup
            await fetchAvailableMarkNosFromFabModule();
            setShowMoveToErectionPopup(true);
          }, 1000);
        } else {
          toast.error(result.message || "Failed to save fabrication data");
        }
      } else {
        const errorText = await response.text();
        console.error("Fabrication save error:", errorText);
        toast.error(`Failed to save fabrication data: ${response.status} - ${errorText}`);
      }
    } catch (error) {
      console.error("Error in finish all:", error);
      toast.error("Error in finish all: " + error.message);
    } finally {
      setSavingFinishAll(false);
    }
  };

  // Fetch available mark numbers from square_meter_fab_module
  const fetchAvailableMarkNosFromFabModule = async () => {
    try {
      console.log("Fetching mark numbers from fab module...");

      // First try to get all mark numbers for the current work order and building
      const response = await fetch(
        `${API_NATURAL.API_SQUARE_METER_FABRIACTION_DATABASESEARCH}/getSquareMeterFabModulesByWorkOrderAndBuilding/details?workOrder=${encodeURIComponent(selectedFiltersDisplay.workOrder)}&buildingName=${encodeURIComponent(selectedFiltersDisplay.buildingName)}`,
      );

      if (response.ok) {
        const data = await response.json();
        console.log("Fab module data:", data);

        // Extract unique mark numbers from the fab module data
        const uniqueMarkNos = [
          ...new Set(data.map((item) => item.markNo).filter((markNo) => markNo && markNo.trim() !== "")),
        ];
        console.log("Available mark numbers:", uniqueMarkNos);

        setAvailableMarkNos(uniqueMarkNos || []);
        // Pre-select the current mark no if it exists
        if (uniqueMarkNos.includes(selectedFiltersDisplay.markNo)) {
          setSelectedMarkNos([selectedFiltersDisplay.markNo]);
        } else {
          setSelectedMarkNos([]);
        }
      } else {
        console.error("Error fetching fab module data:", response.status);
        // Fallback to current mark no
        setAvailableMarkNos([selectedFiltersDisplay.markNo]);
        setSelectedMarkNos([selectedFiltersDisplay.markNo]);
      }
    } catch (error) {
      console.error("Error fetching available mark numbers:", error);
      // Fallback to current mark no
      setAvailableMarkNos([selectedFiltersDisplay.markNo]);
      setSelectedMarkNos([selectedFiltersDisplay.markNo]);
    }
  };

  // Handle Move to Erection confirmation
  const handleMoveToErectionConfirm = async () => {
    if (selectedMarkNos.length === 0) {
      toast.warning("Please select at least one Mark No");
      return;
    }

    setSavingMoveToErection(true);
    try {
      console.log("Moving to erection with mark numbers:", selectedMarkNos);

      // Fetch data from square_meter_fab_module for selected mark numbers
      const erectionEntries = [];

      for (const markNo of selectedMarkNos) {
        console.log(`Fetching fab data for mark: ${markNo}`);

        const response = await fetch(
          `${API_NATURAL.API_SQUARE_METER_FABRIACTION_DATABASESEARCH}/getSquareMeterFabModulesByWorkOrderBuildingDrawingMark/details?workOrder=${encodeURIComponent(selectedFiltersDisplay.workOrder)}&buildingName=${encodeURIComponent(selectedFiltersDisplay.buildingName)}&drawingNo=${encodeURIComponent(selectedFiltersDisplay.drawingNo)}&markNo=${encodeURIComponent(markNo)}`,
        );

        if (response.ok) {
          const fabData = await response.json();
          console.log(`Fab data for mark ${markNo}:`, fabData);

          // Transform fab data to erection data (remove fabrication stages)
          const erectionData = fabData.map((item) => ({
            orderId: item.orderId,
            clientName: item.clientName,
            workOrder: item.workOrder,
            buildingName: item.buildingName,
            drawingNo: item.drawingNo,
            markNo: item.markNo,
            markQty: item.markQty,
            eachMarkLength: item.eachMarkLength,
            totalMarkLength: item.totalMarkLength,
            raNo: item.raNo,
            itemNo: item.itemNo,
            section: item.section,
            lengthMm: item.lengthMm,
            widthMm: item.widthMm,
            heightMm: item.heightMm || 0, // Add heightMm field
            itemQty: item.itemQty,
            totalVolume: item.totalArea, // Map totalArea to totalVolume for erection
            remarks: item.remarks,
            serviceDescription: item.serviceDescription,
            uom: item.uom,
            dataModule: item.dataModule,
            createdBy: "system",
            lastUpdatedBy: "system",
            status: "ACTIVE",
          }));

          erectionEntries.push(...erectionData);
        } else {
          console.error(`Error fetching fab data for mark ${markNo}:`, response.status);
        }
      }

      console.log("Erection entries to save:", erectionEntries);

      if (erectionEntries.length === 0) {
        toast.error("No data found to move to erection");
        return;
      }

      // Save to square_meter_erection_module
      const erectionResponse = await fetch(
        `${API_NATURAL.API_SQUARE_METER_FABRIACTION_DATABASESEARCH}/createSquareMeterErectionModuleEntries/square/details`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(erectionEntries),
        },
      );

      console.log("Erection response status:", erectionResponse.status);

      if (erectionResponse.ok) {
        const result = await erectionResponse.json();
        console.log("Erection save result:", result);

        if (result.success) {
          setShowMoveToErectionPopup(false);

          // Show success popup
          const successPopup = document.createElement("div");
          successPopup.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #48bb78;
            color: white;
            padding: 20px 30px;
            border-radius: 8px;
            font-size: 16px;
            font-weight: 500;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 10000;
            animation: fadeInOut 3s ease-in-out forwards;
          `;
          successPopup.innerHTML = `✓ Saved to Erection Successfully!`;

          // Add animation keyframes
          const style = document.createElement("style");
          style.textContent = `
            @keyframes fadeInOut {
              0% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
              20% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
              80% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
              100% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
            }
          `;
          document.head.appendChild(style);
          document.body.appendChild(successPopup);

          // Remove popup after animation
          setTimeout(() => {
            if (successPopup.parentNode) {
              successPopup.parentNode.removeChild(successPopup);
            }
            if (style.parentNode) {
              style.parentNode.removeChild(style);
            }
          }, 3000);

          toast.success(`Successfully moved ${selectedMarkNos.length} mark(s) to erection module`);
          setSelectedMarkNos([]);
        } else {
          toast.error(result.message || "Failed to move data to erection module");
        }
      } else {
        const errorText = await erectionResponse.text();
        console.error("Erection save error:", errorText);
        toast.error(`Failed to move to erection: ${erectionResponse.status} - ${errorText}`);
      }
    } catch (error) {
      console.error("Error moving to erection:", error);
      toast.error("Error moving to erection: " + error.message);
    } finally {
      setSavingMoveToErection(false);
    }
  };

  // Handle Move to Erection cancellation
  const handleMoveToErectionCancel = () => {
    setShowMoveToErectionPopup(false);
    setSelectedMarkNos([]);
  };

  // Handle mark no selection in popup
  const handleMarkNoSelection = (markNo, checked) => {
    if (checked) {
      setSelectedMarkNos((prev) => [...prev, markNo]);
    } else {
      setSelectedMarkNos((prev) => prev.filter((m) => m !== markNo));
    }
  };

  // Handle search button click - now searches square_meter_module data and fetches sub agency details
  const handleSearch = async () => {
    if (!selectedWorkOrder || !selectedBuildingName || !selectedDrawingNo || !selectedMarkNo) {
      toast.warning("Please select Work Order, Building Name, Drawing No, and Mark No to search");
      return;
    }

    try {
      setLoading(true);
      // Use square_meter_module endpoint to get data for the selected criteria
      const response = await fetch(
        `${API_NATURAL.API_SQUARE_METER_FABRIACTION_DATABASESEARCH}/getSquareMeterModulesByWorkOrderAndBuildingName/details?workOrder=${encodeURIComponent(selectedWorkOrder)}&buildingName=${encodeURIComponent(selectedBuildingName)}`,
      );
      if (response.ok) {
        const data = await response.json();
        // Filter the data by drawing number and mark number
        const filteredData = data.filter(
          (item) => item.drawingNo === selectedDrawingNo && item.markNo === selectedMarkNo,
        );

        setTableData(filteredData);
        setFilteredData(filteredData);

        // Fetch sub agency details from work_order_out_entry
        let subAgencyName = "";
        let subAgencyWorkOrderName = "";
        try {
          const subAgencyResponse = await fetch(
            `${API_NATURAL.API_SQUARE_METER_FABRIACTION_DATABASESEARCH}/workOrderOut/getSubAgencyDetails?referenceWorkOrder=${encodeURIComponent(selectedWorkOrder)}`,
          );
          if (subAgencyResponse.ok) {
            const subAgencyData = await subAgencyResponse.json();
            console.log("Sub agency details:", subAgencyData);
            subAgencyName = subAgencyData.subAgencyName || "";
            subAgencyWorkOrderName = subAgencyData.subAgencyWorkOrderName || "";
          } else {
            console.error("Error fetching sub agency details:", subAgencyResponse.status);
          }
        } catch (error) {
          console.error("Error fetching sub agency details:", error);
          toast.error("Error fetching sub agency details: " + error.message);
        }

        // Update selected filters display with actual data from the fetched record
        if (filteredData.length > 0) {
          const firstRecord = filteredData[0];

          // Check if there's already an assigned RA NO in square_meter_fab_module
          let assignedRaNo = "Not assigned yet";
          try {
            const fabModuleResponse = await fetch(
              `${API_NATURAL.API_SQUARE_METER_FABRIACTION_DATABASESEARCH}/getSquareMeterFabModulesByWorkOrderBuildingDrawingMark/details?workOrder=${encodeURIComponent(selectedWorkOrder)}&buildingName=${encodeURIComponent(selectedBuildingName)}&drawingNo=${encodeURIComponent(selectedDrawingNo)}&markNo=${encodeURIComponent(selectedMarkNo)}`,
            );
            if (fabModuleResponse.ok) {
              const fabData = await fabModuleResponse.json();
              if (Array.isArray(fabData) && fabData.length > 0) {
                const fabRecord = fabData[0];
                if (fabRecord.raNo && fabRecord.raNo.trim() !== "" && fabRecord.raNo !== "Not assigned yet") {
                  assignedRaNo = fabRecord.raNo;
                  console.log("Found existing RA NO during search:", assignedRaNo);
                  toast.info(`Previously assigned RA NO found: ${assignedRaNo}`);
                }
              }
            }
          } catch (error) {
            console.log("No existing fab module records found during search");
          }

          setSelectedFiltersDisplay({
            workOrder: selectedWorkOrder,
            buildingName: selectedBuildingName,
            drawingNo: selectedDrawingNo,
            markNo: selectedMarkNo,
            markQty: firstRecord.markQty || "",
            eachMarkLength: firstRecord.eachMarkLength || "",
            totalMarkLength: firstRecord.totalMarkLength || "",
            raNo: assignedRaNo,
            serviceDescription: selectedFilters.serviceDescription || "",
            uom: selectedFilters.uom || "",
            dataModule: selectedFilters.dataModule || "",
            subAgencyName, // Set new field
            subAgencyWorkOrderName, // Set new field
          });
        } else {
          clearAutoPopulatedFields();
          setSelectedFiltersDisplay((prev) => ({
            ...prev,
            markQty: "",
            eachMarkLength: "",
            totalMarkLength: "",
            raNo: "Not assigned yet",
            subAgencyName: "", // Set new field
            subAgencyWorkOrderName: "", // Set new field
          }));
        }

        filteredData.forEach((row) => {
          initializeFabricationStagesFromData(row.id, row);
        });

        setSearchPerformed(true);
        toast.success(`Found ${filteredData.length} records`);
      } else {
        toast.error("Error searching data");
        setTableData([]);
        setFilteredData([]);
        setSearchPerformed(false);
      }
    } catch (error) {
      console.error("Error searching data:", error);
      toast.error("Error searching data: " + error.message);
      setTableData([]);
      setFilteredData([]);
      setSearchPerformed(false);
    } finally {
      setLoading(false);
    }
  };

  // Save fabrication stages to backend (not needed for square_meter_module, only for display)
  const handleSaveFabricationStages = async () => {
    // First: Select all stages for all rows
    const newFabricationStages = {};
    filteredData.forEach((row) => {
      newFabricationStages[row.id] = {
        cutting: true,
        fitUp: true,
        welding: true,
        finishing: true,
      };
    });

    setFabricationStages((prev) => ({
      ...prev,
      ...newFabricationStages,
    }));

    toast.success("All fabrication stages selected successfully!");
  };

  // Handle edit button click (not applicable for square_meter_module data)
  const handleEdit = (row) => {
    toast.info(
      "Edit functionality not available for Square Meter Module data. Use 'Save to Reports' to create editable entries.",
    );
  };

  // Handle delete click (not applicable for square_meter_module data)
  const handleDeleteClick = (id) => {
    toast.info("Delete functionality not available for Square Meter Module data.");
  };

  // Format number for display
  const formatNumber = (value) => {
    if (value === null || value === undefined) return "-";
    return Number.parseFloat(value).toFixed(3);
  };

  return (
    <div className="square-container-orangesquareation">
      {/* Header */}
      <div className="square-header-applesquareation">
        <div className="square-title-bananasquareation">
          <h3>{getHeading()}</h3>
        </div>
        <div className="square-header-buttons">
          {onClear && (
            <button
              className="square-button-cherrysquareation square-clear-btn"
              onClick={onClear}
              style={{
                background: "linear-gradient(135deg, #e53e3e 0%, #c53030 100%)",
                marginRight: "10px",
              }}
            >
              <span>Clear</span>
            </button>
          )}
          {searchPerformed && (
            <button
              className="square-button-cherrysquareation square-assign-ra-btn"
              onClick={handleAssignRaNoClick}
              disabled={loading}
              style={{
                background: "linear-gradient(135deg, #4299e1 0%, #3182ce 100%)",
                marginRight: "10px",
              }}
            >
              <span>Assign RA NO</span>
            </button>
          )}
          <button
            className="square-button-cherrysquareation square-save-stages-btn"
            onClick={handleSaveFabricationStages}
            disabled={saving || loading || filteredData.length === 0}
          >
            {saving ? (
              <>
                <AiOutlineLoading3Quarters className="square-spin-icon-grapesquareation" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <MdSave />
                <span>Save Stages</span>
              </>
            )}
          </button>
          <button
            className="square-button-cherrysquareation square-finish-all-btn"
            onClick={handleFinishAllClick}
            disabled={savingFinishAll || loading || filteredData.length === 0}
          >
            {savingFinishAll ? (
              <>
                <AiOutlineLoading3Quarters className="square-spin-icon-grapesquareation" />
                <span>Finishing All...</span>
              </>
            ) : (
              <>
                <MdSave />
                <span>Finish All</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Filter Section */}
      <div className="square-filter-section-kiwisquareation">
        <div className="square-filter-container-lemonsquareation">
          <div className="square-filter-row-limesquareation">
            <select
              className="square-dropdown-mangosquareation"
              value={selectedWorkOrder}
              onChange={(e) => handleWorkOrderChange(e.target.value)}
              disabled={loading}
            >
              <option value="">Select Work Order</option>
              {workOrders.map((workOrder, index) => (
                <option key={index} value={workOrder}>
                  {workOrder}
                </option>
              ))}
            </select>
            <select
              className="square-dropdown-mangosquareation"
              value={selectedBuildingName}
              onChange={(e) => handleBuildingNameChange(e.target.value)}
              disabled={!selectedWorkOrder || loading}
            >
              <option value="">Select Building Name</option>
              {buildingNames.map((buildingName, index) => (
                <option key={index} value={buildingName}>
                  {buildingName}
                </option>
              ))}
            </select>
            <select
              className="square-dropdown-mangosquareation"
              value={selectedDrawingNo}
              onChange={(e) => handleDrawingNoChange(e.target.value)}
              disabled={!selectedBuildingName || loading}
            >
              <option value="">Select Drawing No</option>
              {drawingNumbers.map((drawingNo, index) => (
                <option key={index} value={drawingNo}>
                  {drawingNo}
                </option>
              ))}
            </select>
            <select
              className="square-dropdown-mangosquareation"
              value={selectedMarkNo}
              onChange={(e) => handleMarkNoChange(e.target.value)}
              disabled={!selectedDrawingNo || loading}
            >
              <option value="">Select Mark No</option>
              {markNumbers.map((markNo, index) => (
                <option key={index} value={markNo}>
                  {markNo}
                </option>
              ))}
            </select>

            <input
              type="text"
              className="square-dropdown-mangosquareation square-readonly-input"
              value={eachMarkLength}
              placeholder="Each Mark Length"
              readOnly
            />

            <div
              className="square-mark-qty-container"
              style={{ position: "relative", display: "flex", alignItems: "center" }}
            >
              {editingMarkQty ? (
                <div style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%" }}>
                  <input
                    type="number"
                    className="square-dropdown-mangosquareation"
                    value={editMarkQtyValue}
                    onChange={(e) => setEditMarkQtyValue(e.target.value)}
                    placeholder="Enter Mark Qty"
                    disabled={savingMarkQty}
                    style={{ flex: 1 }}
                    autoFocus
                  />
                  <button
                    onClick={handleSaveMarkQty}
                    disabled={savingMarkQty || !editMarkQtyValue.trim()}
                    className="square-edit-save-button"
                    title="Save Mark Qty"
                    style={{
                      background: "#48bb78",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      padding: "6px 8px",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      minWidth: "32px",
                      height: "32px",
                    }}
                  >
                    {savingMarkQty ? (
                      <AiOutlineLoading3Quarters className="square-spin-icon-grapesquareation" size={16} />
                    ) : (
                      <MdCheck size={16} />
                    )}
                  </button>
                  <button
                    onClick={handleCancelEditMarkQty}
                    disabled={savingMarkQty}
                    className="square-edit-cancel-button"
                    title="Cancel Edit"
                    style={{
                      background: "#e53e3e",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      padding: "6px 8px",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      minWidth: "32px",
                      height: "32px",
                    }}
                  >
                    <MdClose size={16} />
                  </button>
                </div>
              ) : (
                <div style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%" }}>
                  <input
                    type="text"
                    className="square-dropdown-mangosquareation square-readonly-input"
                    value={markQty}
                    placeholder="Mark Qty"
                    readOnly
                    style={{ flex: 1 }}
                  />
                  <button
                    onClick={handleEditMarkQty}
                    className="square-edit-button"
                    title="Edit Mark Qty"
                    disabled={!markQty || loading}
                    style={{
                      background: "#4299e1",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      padding: "6px 8px",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      minWidth: "32px",
                      height: "32px",
                      opacity: !markQty || loading ? 0.5 : 1,
                    }}
                  >
                    <MdEdit size={16} />
                  </button>
                </div>
              )}
            </div>

            <div className="square-total-mark-length-container" style={{ position: "relative" }}>
              <input
                type="text"
                className="square-dropdown-mangosquareation square-readonly-input"
                value={totalMarkLength}
                placeholder="Total Mark Length"
                readOnly
                title={
                  eachMarkLength && markQty
                    ? `${eachMarkLength} × ${markQty} = ${totalMarkLength}`
                    : "Total Mark Length"
                }
              />
              {eachMarkLength && markQty && (
                <div
                  style={{
                    position: "absolute",
                    bottom: "-20px",
                    left: "0",
                    fontSize: "11px",
                    color: "#666",
                    fontStyle: "italic",
                  }}
                >
                  {eachMarkLength} × {markQty} = {totalMarkLength}
                </div>
              )}
            </div>

            <button
              className="square-search-button-peachsquareation"
              onClick={handleSearch}
              disabled={loading || !selectedMarkNo}
            >
              <span>Search</span>
            </button>
          </div>
        </div>
      </div>

      {/* Selected Filters Display */}
      {searchPerformed && (
        <div className="square-selected-filters-section">
          <div className="square-selected-filters-container">
            <h4>Selected Filters:</h4>
            <div className="square-selected-filters-grid">
              <div className="square-filter-item">
                <span className="square-filter-label">Work Order:</span>
                <span className="square-filter-value">{selectedFiltersDisplay.workOrder}</span>
              </div>
              <div className="square-filter-item">
                <span className="square-filter-label">Building Name:</span>
                <span className="square-filter-value">{selectedFiltersDisplay.buildingName}</span>
              </div>
              <div className="square-filter-item">
                <span className="square-filter-label">Drawing No:</span>
                <span className="square-filter-value">{selectedFiltersDisplay.drawingNo}</span>
              </div>
              <div className="square-filter-item">
                <span className="square-filter-label">Mark No:</span>
                <span className="square-filter-value">{selectedFiltersDisplay.markNo}</span>
              </div>
              <div className="square-filter-item">
                <span className="square-filter-label">Each Mark Length:</span>
                <span className="square-filter-value">{selectedFiltersDisplay.eachMarkLength}</span>
              </div>
              <div className="square-filter-item">
                <span className="square-filter-label">Mark Qty:</span>
                <span className="square-filter-value">{selectedFiltersDisplay.markQty}</span>
              </div>
              <div className="square-filter-item">
                <span className="square-filter-label">Total Mark Length:</span>
                <span className="square-filter-value">{selectedFiltersDisplay.totalMarkLength}</span>
              </div>
              <div className="square-filter-item">
                <span className="square-filter-label">RA NO:</span>
                <span
                  className={`square-filter-value ${
                    selectedFiltersDisplay.raNo === "Not assigned yet"
                      ? "square-filter-value-unassigned"
                      : "square-filter-value-assigned"
                  }`}
                >
                  {selectedFiltersDisplay.raNo}
                  {selectedFiltersDisplay.raNo !== "Not assigned yet" && (
                    <span className="square-ra-assigned-tag">RA NO Assigned</span>
                  )}
                </span>
              </div>
              <div className="square-filter-item">
                <span className="square-filter-label">Service Description:</span>
                <span className="square-filter-value">{selectedFiltersDisplay.serviceDescription || "-"}</span>
              </div>
              <div className="square-filter-item">
                <span className="square-filter-label">UOM:</span>
                <span className="square-filter-value">{selectedFiltersDisplay.uom || "-"}</span>
              </div>
              <div className="square-filter-item">
                <span className="square-filter-label">Data Module:</span>
                <span className="square-filter-value">{selectedFiltersDisplay.dataModule || "-"}</span>
              </div>
              <div className="square-filter-item">
                <span className="square-filter-label">Sub Agency Name:</span>
                <span className="square-filter-value">{selectedFiltersDisplay.subAgencyName || "-"}</span>
              </div>
              <div className="square-filter-item">
                <span className="square-filter-label">Sub Agency Work Order Number:</span>
                <span className="square-filter-value">{selectedFiltersDisplay.subAgencyWorkOrderName || "-"}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Table Section */}
      <div className="square-table-container-plumSquareation">
        {loading && (
          <div className="square-loading-overlay-strawberrysquareation">
            <div className="square-loading-spinner-watermelonsquareation">
              <AiOutlineLoading3Quarters />
            </div>
            <div className="square-loading-text-pineapplesquareation">Loading...</div>
          </div>
        )}
        <div className="square-table-wrapper-coconutsquareation">
          <table className="square-table-avocadosquareation">
            <thead>
              <tr>
                <th>Items</th>
                <th>Item No</th>
                <th>Section</th>
                <th>Length(mm)</th>
                <th>Width(mm)</th>
                <th>Item Qty</th>
                <th>Total Area (M2)</th>
                <th>Remarks</th>
                <th className="square-process-header">Cutting</th>
                <th className="square-process-header">Fit Up</th>
                <th className="square-process-header">Welding</th>
                <th className="square-process-header">Finishing</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((row) => (
                <tr key={`row_${row.id}`} className="square-table-row-papayasquareation">
                  <td>
                    <div className="square-order-icon-dragonfruitsquareation">
                      <IoMdOpen />
                    </div>
                  </td>
                  <td>{row.itemNo || "-"}</td>
                  <td>{row.section || "-"}</td>
                  <td>{formatNumber(row.lengthMm)}</td>
                  <td>{formatNumber(row.widthMm)}</td>
                  <td>{formatNumber(row.itemQty)}</td>
                  <td>{formatNumber(row.totalArea)}</td>
                  <td>{row.remarks || "-"}</td>
                  {FABRICATION_STAGES.map((stage) => (
                    <td key={`${row.id}_${stage}`} className="square-process-cell">
                      <div className="square-checkbox-container">
                        <input
                          type="checkbox"
                          id={`${row.id}_${stage}`}
                          checked={fabricationStages[row.id]?.[stage] || false}
                          onChange={(e) => handleStageChange(row.id, stage, e.target.checked)}
                          className="square-process-checkbox"
                        />
                        <label
                          htmlFor={`${row.id}_${stage}`}
                          className="square-checkbox-label"
                          title={`Mark ${STAGE_LABELS[stage]} as ${
                            fabricationStages[row.id]?.[stage] ? "incomplete" : "complete"
                          }`}
                        />
                      </div>
                    </td>
                  ))}
                  <td>
                    <div className="square-actions-container-figsquareation">
                      <button
                        onClick={() => handleEdit(row)}
                        className="square-action-button-passionsquareation square-edit-button-lycheesquareation"
                        title="Edit (Not available for Square Meter Module data)"
                      >
                        <MdEdit />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(row.id)}
                        className="square-action-button-passionsquareation square-delete-button-rambutansquareation"
                        title="Delete (Not available for Square Meter Module data)"
                      >
                        <MdDelete />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredData.length === 0 && !loading && (
                <tr className="square-empty-row-duriansquareation">
                  <td colSpan="13">
                    <div className="square-empty-state-jackfruitsquareation">
                      <div className="square-empty-text-starfruitsquareation">
                        {searchPerformed
                          ? "No records found for the selected criteria."
                          : "Please select all filters and click Search to view records."}
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign RA NO Popup */}
      {showAssignRaNo && (
        <div className="square-popup-overlay-guavasquareation">
          <div className="square-popup-container-longanSquareation">
            <div className="square-popup-header-lycheeSquareation">
              <h3>Assign RA NO</h3>
              <button onClick={handleAssignRaNoCancel} className="square-popup-close-rambutanSquareation">
                ✕
              </button>
            </div>
            <div className="square-popup-content-durianSquareation">
              <div className="square-multiselect-container-jackfruitSquareation">
                <div className="square-multiselect-label-starfruitSquareation">Please enter the RA NO:</div>
                <div style={{ marginTop: "15px" }}>
                  <input
                    type="text"
                    placeholder="Enter RA NO"
                    value={assignRaNoValue}
                    onChange={(e) => setAssignRaNoValue(e.target.value)}
                    className="square-edit-input-breadfruitsquareation"
                    style={{ width: "100%", fontSize: "16px", padding: "12px" }}
                    disabled={savingAssignRaNo}
                  />
                </div>
              </div>
            </div>
            <div className="square-popup-actions-mangosteenSquareation">
              <button
                onClick={handleAssignRaNoCancel}
                className="square-popup-button-tamarindSquareation square-cancel-button-passionfruitSquareation"
              >
                Cancel
              </button>
              <button
                onClick={handleAssignRaNoConfirm}
                className="square-popup-button-tamarindSquareation square-save-button-custardappleSquareation"
                disabled={savingAssignRaNo || !assignRaNoValue.trim()}
              >
                {savingAssignRaNo ? (
                  <>
                    <AiOutlineLoading3Quarters className="square-spin-icon-grapesquareation" />
                    <span>Assigning...</span>
                  </>
                ) : (
                  <>
                    <MdSave />
                    <span>OK</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Move to Erection Popup */}
      {showMoveToErectionPopup && (
        <div className="square-popup-overlay-guavasquareation">
          <div className="square-popup-container-longanSquareation" style={{ maxWidth: "500px" }}>
            <div className="square-popup-header-lycheeSquareation">
              <h3>Move to Erection</h3>
              <button onClick={handleMoveToErectionCancel} className="square-popup-close-rambutanSquareation">
                ✕
              </button>
            </div>
            <div className="square-popup-content-durianSquareation">
              <div className="square-multiselect-container-jackfruitSquareation">
                <div className="square-multiselect-label-starfruitSquareation">
                  Select Mark Numbers to move to erection:
                </div>
                <div
                  style={{
                    marginTop: "15px",
                    maxHeight: "300px",
                    overflowY: "auto",
                    border: "1px solid #e2e8f0",
                    borderRadius: "6px",
                    padding: "10px",
                  }}
                >
                  {availableMarkNos.length > 0 ? (
                    availableMarkNos.map((markNo, index) => (
                      <label
                        key={index}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          padding: "8px",
                          cursor: "pointer",
                          borderRadius: "4px",
                        }}
                        onMouseEnter={(e) => (e.target.style.backgroundColor = "#f7fafc")}
                        onMouseLeave={(e) => (e.target.style.backgroundColor = "transparent")}
                      >
                        <input
                          type="checkbox"
                          checked={selectedMarkNos.includes(markNo)}
                          onChange={(e) => handleMarkNoSelection(markNo, e.target.checked)}
                          style={{ marginRight: "10px", transform: "scale(1.2)" }}
                        />
                        <span style={{ fontSize: "14px", fontWeight: "500" }}>{markNo}</span>
                      </label>
                    ))
                  ) : (
                    <div style={{ textAlign: "center", padding: "20px", color: "#666" }}>Loading mark numbers...</div>
                  )}
                </div>
                <div style={{ marginTop: "10px", fontSize: "12px", color: "#666", fontStyle: "italic" }}>
                  Selected: {selectedMarkNos.length} of {availableMarkNos.length} mark numbers
                </div>
              </div>
            </div>
            <div className="square-popup-actions-mangosteenSquareation">
              <button
                onClick={handleMoveToErectionCancel}
                className="square-popup-button-tamarindSquareation square-cancel-button-passionfruitSquareation"
              >
                Cancel
              </button>
              <button
                onClick={handleMoveToErectionConfirm}
                className="square-popup-button-tamarindSquareation square-save-button-custardappleSquareation"
                disabled={savingMoveToErection || selectedMarkNos.length === 0}
              >
                {savingMoveToErection ? (
                  <>
                    <AiOutlineLoading3Quarters className="square-spin-icon-grapesquareation" />
                    <span>Moving...</span>
                  </>
                ) : (
                  <>
                    <MdSave />
                    <span>Move to Erection ({selectedMarkNos.length})</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SquareMeterFabrication;