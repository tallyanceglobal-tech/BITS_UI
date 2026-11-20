import { useState, useEffect } from "react";
import { IoMdOpen } from "react-icons/io";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { MdSave, MdEdit, MdCheck, MdClose } from "react-icons/md";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../Fabrication Design/inchmeterfabricationdatabasesearch.css";
import API_NATURAL from "../config/api";
import { MdDelete } from "react-icons/md";

const InchMeterFabrication = ({ onClear, selectedFilters = {} }) => {
  // State management
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);

  // Dropdown data - Using INCH_METER_MODULE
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

  // RA NO states
  const [editingRaNo, setEditingRaNo] = useState(false);
  const [raNoValue, setRaNoValue] = useState("");
  const [savingRaNo, setSavingRaNo] = useState(false);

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
    subAgencyName: "",
    subAgencyWorkOrderName: "",
  });

  // Fabrication process states
  const [fabricationStages, setFabricationStages] = useState({});

  // State to track if search has been performed
  const [searchPerformed, setSearchPerformed] = useState(false);

  // Finish All checkbox state
  const [savingFinishAll, setSavingFinishAll] = useState(false);

  // Move to Erection popup states
  const [showMoveToErectionPopup, setShowMoveToErectionPopup] = useState(false);
  const [markNosFromFabModule, setMarkNosFromFabModule] = useState([]);
  const [selectedMarkNoForErection, setSelectedMarkNoForErection] = useState("");
  const [savingToErection, setSavingToErection] = useState(false);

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
    return "Inch Meter Production";
  };

  // Fetch work orders from inch_meter_module and auto-populate from selectedFilters
  useEffect(() => {
    if (
      selectedFilters.workOrder &&
      selectedFilters.workOrderSource?.includes("inch_meter_module")
    ) {
      setSelectedWorkOrder(selectedFilters.workOrder);
      handleWorkOrderChange(selectedFilters.workOrder, true);
    } else {
      fetchWorkOrders();
    }
  }, [selectedFilters]);

  // Fetch work orders from inch_meter_module
  const fetchWorkOrders = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${API_NATURAL.API_INCH_METER_FABRICATION_MODULE__URL}/getDistinctWorkOrdersFromInchMeterModule/details`
      );
      if (response.ok) {
        const data = await response.json();
        setWorkOrders(data || []);
        if (
          selectedFilters.workOrder &&
          data.includes(selectedFilters.workOrder)
        ) {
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

  // Handle Work Order selection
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
        const buildingResponse = await fetch(
          `${API_NATURAL.API_INCH_METER_FABRICATION_MODULE__URL}/getDistinctBuildingNamesByWorkOrderFromInchMeterModule/details?workOrder=${encodeURIComponent(
            workOrder
          )}`
        );
        if (buildingResponse.ok) {
          const data = await buildingResponse.json();
          setBuildingNames(data || []);
          if (
            isInitialLoad &&
            selectedFilters.buildingName &&
            data.includes(selectedFilters.buildingName)
          ) {
            handleBuildingNameChange(selectedFilters.buildingName, true);
          }
        } else {
          console.error("Error fetching building names:", buildingResponse.status);
          setBuildingNames([]);
        }

        let subAgencyDetails = {
          subAgencyName: "",
          subAgencyWorkOrderName: "",
        };
        try {
          const subAgencyResponse = await fetch(
            `${API_NATURAL.API_INCH_METER_FABRICATION_MODULE__URL}/getSubAgencyDetailsByReferenceWorkOrder/details?referenceWorkOrder=${encodeURIComponent(
              workOrder
            )}`
          );
          if (subAgencyResponse.ok) {
            subAgencyDetails = await subAgencyResponse.json();
          } else {
            console.error(
              "Error fetching sub-agency details:",
              subAgencyResponse.status
            );
          }
        } catch (error) {
          console.error("Error fetching sub-agency details:", error);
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
          subAgencyName: subAgencyDetails?.subAgencyName || "",
          subAgencyWorkOrderName: subAgencyDetails?.subAgencyWorkOrderName || "",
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

  // Handle Building Name selection
  const handleBuildingNameChange = async (
    buildingName,
    isInitialLoad = false
  ) => {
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
        const response = await fetch(
          `${API_NATURAL.API_INCH_METER_FABRICATION_MODULE__URL}/getDistinctDrawingNosByWorkOrderAndBuildingFromInchMeterModule/details?workOrder=${encodeURIComponent(
            selectedWorkOrder
          )}&buildingName=${encodeURIComponent(buildingName)}`
        );
        if (response.ok) {
          const data = await response.json();
          setDrawingNumbers(data || []);
          if (
            isInitialLoad &&
            selectedFilters.drawingNo &&
            data.includes(selectedFilters.drawingNo)
          ) {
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

  // Handle Drawing No selection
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
        const response = await fetch(
          `${API_NATURAL.API_INCH_METER_FABRICATION_MODULE__URL}/getDistinctMarkNosByWorkOrderBuildingDrawingFromInchMeterModule/details?workOrder=${encodeURIComponent(
            selectedWorkOrder
          )}&buildingName=${encodeURIComponent(
            selectedBuildingName
          )}&drawingNo=${encodeURIComponent(drawingNo)}`
        );
        if (response.ok) {
          const data = await response.json();
          setMarkNumbers(data || []);
          if (
            isInitialLoad &&
            selectedFilters.markNo &&
            data.includes(selectedFilters.markNo)
          ) {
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

  // Handle Mark No selection and auto-populate fields
  const handleMarkNoChange = async (markNo, isInitialLoad = false) => {
    setSelectedMarkNo(markNo);
    clearAutoPopulatedFields();
    setTableData([]);
    setFilteredData([]);
    setSearchPerformed(false);

    if (selectedWorkOrder && selectedBuildingName && selectedDrawingNo && markNo) {
      try {
        setLoading(true);
        const response = await fetch(
          `${API_NATURAL.API_INCH_METER_FABRICATION_MODULE__URL}/getInchMeterModulesByWorkOrderBuildingDrawingMark/details?workOrder=${encodeURIComponent(
            selectedWorkOrder
          )}&buildingName=${encodeURIComponent(
            selectedBuildingName
          )}&drawingNo=${encodeURIComponent(
            selectedDrawingNo
          )}&markNo=${encodeURIComponent(markNo)}`
        );
        if (response.ok) {
          const data = await response.json();
          const matchedData = data.find(
            (item) =>
              item.drawingNo === selectedDrawingNo && item.markNo === markNo
          );
          if (matchedData) {
            setMarkQty(matchedData.markQty || "");
            setEachMarkLength(matchedData.eachMarkLength || "");
            setTotalMarkLength(matchedData.totalMarkLength || "");

            let assignedRaNo = "Not assigned yet";
            try {
              const fabModuleResponse = await fetch(
                `${API_NATURAL.API_INCH_METER_FABRICATION_MODULE__URL}/getInchMeterFabModulesByWorkOrderAndBuildingNameAndDrawingNoAndMarkNo/details?workOrder=${encodeURIComponent(
                  selectedWorkOrder
                )}&buildingName=${encodeURIComponent(
                  selectedBuildingName
                )}&drawingNo=${encodeURIComponent(
                  selectedDrawingNo
                )}&markNo=${encodeURIComponent(markNo)}`
              );
              if (fabModuleResponse.ok) {
                const fabData = await fabModuleResponse.json();
                if (Array.isArray(fabData) && fabData.length > 0) {
                  const fabRecord = fabData[0];
                  if (
                    fabRecord.raNo &&
                    fabRecord.raNo.trim() !== "" &&
                    fabRecord.raNo !== "Not assigned yet"
                  ) {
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
      setMarkQty(editMarkQtyValue.trim());
      const newTotalMarkLength = calculateTotalMarkLength(
        eachMarkLength,
        editMarkQtyValue.trim()
      );
      setTotalMarkLength(newTotalMarkLength);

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

  // Handle Assign RA NO button click
  const handleAssignRaNoClick = () => {
    setEditingRaNo(true);
    setRaNoValue(selectedFiltersDisplay.raNo === "Not assigned yet" ? "" : selectedFiltersDisplay.raNo);
  };

  // Handle save RA NO
  const handleSaveRaNo = () => {
    if (!raNoValue || raNoValue.trim() === "") {
      toast.warning("Please enter a valid RA NO");
      return;
    }
    setSavingRaNo(true);
    try {
      setSelectedFiltersDisplay((prev) => ({
        ...prev,
        raNo: raNoValue.trim(),
      }));
      setEditingRaNo(false);
      toast.success(`RA NO assigned: ${raNoValue.trim()}`);
    } catch (error) {
      console.error("Error assigning RA NO:", error);
      toast.error("Error assigning RA NO: " + error.message);
    } finally {
      setSavingRaNo(false);
    }
  };

  // Handle cancel RA NO
  const handleCancelRaNo = () => {
    setEditingRaNo(false);
    setRaNoValue("");
  };

  // Initialize fabrication stages for a row
  const initializeFabricationStagesFromData = (id, rowData) => {
    setFabricationStages((prev) => ({
      ...prev,
      [id]: {
        cutting: false,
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

  // Fetch distinct mark numbers from inch_meter_fab_module
  const fetchMarkNosFromFabModule = async () => {
    try {
      const response = await fetch(
        `${API_NATURAL.API_INCH_METER_FABRICATION_MODULE__URL}/getDistinctMarkNosFromInchMeterFabModule/details`
      );
      if (response.ok) {
        const data = await response.json();
        setMarkNosFromFabModule(data || []);
      } else {
        console.error("Error fetching mark numbers from fab module:", response.status);
        toast.error("Error fetching mark numbers from fab module");
      }
    } catch (error) {
      console.error("Error fetching mark numbers from fab module:", error);
      toast.error("Error fetching mark numbers from fab module: " + error.message);
    }
  };

  // Handle Move to Erection
  const handleMoveToErection = async () => {
    if (!selectedMarkNoForErection) {
      toast.warning("Please select a Mark No to move to erection");
      return;
    }

    setSavingToErection(true);
    try {
      // Fetch data for the selected mark_no from inch_meter_fab_module
      const response = await fetch(
        `${API_NATURAL.API_INCH_METER_FABRICATION_MODULE__URL}/getInchMeterFabModulesByMarkNo/details?markNo=${encodeURIComponent(
          selectedMarkNoForErection
        )}`
      );
      if (response.ok) {
        const fabData = await response.json();
        if (Array.isArray(fabData) && fabData.length > 0) {
          // Map fab module data to erection module format
          const erectionEntries = fabData.map((row) => ({
            orderId: row.orderId || null,
            clientName: row.clientName || null,
            workOrder: row.workOrder,
            buildingName: row.buildingName,
            drawingNo: row.drawingNo,
            markNo: row.markNo,
            markQty: row.markQty,
            eachMarkLength: row.eachMarkLength,
            totalMarkLength: row.totalMarkLength,
            raNo: row.raNo,
            itemNo: row.itemNo,
            section: row.section,
            lengthMm: row.lengthMm,
            widthMm: row.diaMm, // Mapping diaMm to widthMm as per erection module
            heightMm: 0, // Default value as not available in fab module
            itemQty: row.itemQty,
            totalVolume: row.totalLength, // Mapping totalLength to totalVolume
            remarks: row.remarks,
            createdBy: "system",
            createdDate: new Date().toISOString(),
            lastUpdatedBy: "system",
            lastUpdatedDate: new Date().toISOString(),
            status: "ACTIVE",
            serviceDescription: row.serviceDescription,
            uom: row.uom,
            dataModule: row.dataModule,
          }));

          // Save to inch_meter_erection_module
          const erectionResponse = await fetch(
            `${API_NATURAL.API_INCH_METER_ERECTION_MODULE__URL}/createInchMeterErectionModuleEntries/inch/details`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify(erectionEntries),
            }
          );

          if (erectionResponse.ok) {
            const result = await erectionResponse.json();
            if (result.success) {
              toast.success("Successfully stored in erection", {
                autoClose: 2000,
                style: { padding: "8px", minHeight: "40px" },
              });
              setShowMoveToErectionPopup(false);
              setSelectedMarkNoForErection("");
            } else {
              toast.error(result.message || "Failed to store in erection module");
            }
          } else {
            const errorText = await erectionResponse.text();
            toast.error(`Failed to store in erection module: ${errorText}`);
          }
        } else {
          toast.error("No data found for the selected Mark No");
        }
      } else {
        toast.error("Error fetching data for the selected Mark No");
      }
    } catch (error) {
      console.error("Error moving to erection:", error);
      toast.error("Error moving to erection: " + error.message);
    } finally {
      setSavingToErection(false);
    }
  };

  // Handle Finish All button click
  const handleFinishAllClick = async () => {
    if (filteredData.length === 0) {
      toast.warning("No data to finish");
      return;
    }

    if (selectedFiltersDisplay.raNo === "Not assigned yet") {
      toast.warning("Please assign RA NO first before finishing all");
      return;
    }

    setSavingFinishAll(true);
    try {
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

      const fabricationEntries = filteredData.map((row) => ({
        workOrder: selectedFiltersDisplay.workOrder,
        buildingName: selectedFiltersDisplay.buildingName,
        drawingNo: selectedFiltersDisplay.drawingNo,
        markNo: selectedFiltersDisplay.markNo,
        markQty: Number.parseInt(selectedFiltersDisplay.markQty) || 0,
        eachMarkLength: Number.parseFloat(selectedFiltersDisplay.eachMarkLength) || 0.0,
        totalMarkLength: Number.parseFloat(selectedFiltersDisplay.totalMarkLength) || 0.0,
        raNo: selectedFiltersDisplay.raNo,
        itemNo: row.itemNo,
        section: row.section,
        lengthMm: Number.parseFloat(row.lengthMm) || 0.0,
        diaMm: Number.parseFloat(row.diaMm) || 0.0,
        itemQty: Number.parseInt(row.itemQty) || 0,
        totalLength: Number.parseFloat(row.totalLength) || 0.0,
        remarks: row.remarks,
        cuttingStage: "Y",
        fitUpStage: "Y",
        weldingStage: "Y",
        finishingStage: "Y",
        serviceDescription: selectedFiltersDisplay.serviceDescription,
        uom: selectedFiltersDisplay.uom,
        dataModule: selectedFiltersDisplay.dataModule,
        orderId: selectedFilters.orderId || null,
        clientName: selectedFilters.clientName || null,
        createdBy: "system",
        lastUpdatedBy: "system",
        status: "ACTIVE",
      }));

      const response = await fetch(
        `${API_NATURAL.API_INCH_METER_FABRICATION_MODULE__URL}/createInchMeterFabModuleEntries/details`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(fabricationEntries),
        }
      );

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          toast.success("Fabrication completed successfully!");
          // After saving, fetch mark numbers and show popup after 1 second
          await fetchMarkNosFromFabModule();
          setTimeout(() => {
            setShowMoveToErectionPopup(true);
          }, 1000);
        } else {
          toast.error(result.message || "Failed to save fabrication data");
        }
      } else {
        const errorText = await response.text();
        toast.error(`Failed to save fabrication data: ${response.status} - ${errorText}`);
      }
    } catch (error) {
      console.error("Error in finish all:", error);
      toast.error("Error in finish all: " + error.message);
    } finally {
      setSavingFinishAll(false);
    }
  };

  // Handle search button click
  const handleSearch = async () => {
    if (
      !selectedWorkOrder ||
      !selectedBuildingName ||
      !selectedDrawingNo ||
      !selectedMarkNo
    ) {
      toast.warning(
        "Please select Work Order, Building Name, Drawing No, and Mark No to search"
      );
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(
        `${API_NATURAL.API_INCH_METER_FABRICATION_MODULE__URL}/getInchMeterModulesByWorkOrderBuildingDrawingMark/details?workOrder=${encodeURIComponent(
          selectedWorkOrder
        )}&buildingName=${encodeURIComponent(
          selectedBuildingName
        )}&drawingNo=${encodeURIComponent(
          selectedDrawingNo
        )}&markNo=${encodeURIComponent(selectedMarkNo)}`
      );

      if (response.ok) {
        const data = await response.json();
        setTableData(data);
        setFilteredData(data);

        if (data.length > 0) {
          const firstRecord = data[0];

          let assignedRaNo = "Not assigned yet";
          try {
            const fabModuleResponse = await fetch(
              `${API_NATURAL.API_INCH_METER_FABRICATION_MODULE__URL}/getInchMeterFabModulesByWorkOrderAndBuildingNameAndDrawingNoAndMarkNo/details?workOrder=${encodeURIComponent(
                selectedWorkOrder
              )}&buildingName=${encodeURIComponent(
                selectedBuildingName
              )}&drawingNo=${encodeURIComponent(
                selectedDrawingNo
              )}&markNo=${encodeURIComponent(selectedMarkNo)}`
            );
            if (fabModuleResponse.ok) {
              const fabData = await fabModuleResponse.json();
              if (Array.isArray(fabData) && fabData.length > 0) {
                const fabRecord = fabData[0];
                if (
                  fabRecord.raNo &&
                  fabRecord.raNo.trim() !== "" &&
                  fabRecord.raNo !== "Not assigned yet"
                ) {
                  assignedRaNo = fabRecord.raNo;
                  console.log("Found existing RA NO during search:", assignedRaNo);
                  toast.info(`Previously assigned RA NO found: ${assignedRaNo}`);
                }
              }
            }
          } catch (error) {
            console.log("No existing fab module records found during search");
          }

          setSelectedFiltersDisplay((prev) => ({
            ...prev,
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
          }));
        } else {
          clearAutoPopulatedFields();
          setSelectedFiltersDisplay((prev) => ({
            ...prev,
            markQty: "",
            eachMarkLength: "",
            totalMarkLength: "",
            raNo: "Not assigned yet",
          }));
        }

        data.forEach((row) => {
          initializeFabricationStagesFromData(row.id, row);
        });

        setSearchPerformed(true);
        toast.success(`Found ${data.length} records`);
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

  // Save fabrication stages to backend
  const handleSaveFabricationStages = async () => {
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

  // Handle edit button click
  const handleEdit = (row) => {
    toast.info(
      "Edit functionality not available for Inch Meter Module data. Use 'Save to Reports' to create editable entries."
    );
  };

  // Handle delete click
  const handleDeleteClick = (id) => {
    toast.info("Delete functionality not available for Inch Meter Module data.");
  };

  // Format number for display
  const formatNumber = (value) => {
    if (value === null || value === undefined) return "-";
    return Number.parseFloat(value).toFixed(3);
  };

  return (
    <div className="inch-container-elephantasion">
      {/* Header */}
      <div className="inch-header-tigerasion">
        <div className="inch-title-lionasion">
          <h3>{getHeading()}</h3>
        </div>
        <div className="inch-header-buttons">
          {onClear && (
            <button
              className="inch-button-giraffeasion inch-clear-btn"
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
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <button
                className="inch-button-giraffeasion inch-assign-ra-btn"
                onClick={handleAssignRaNoClick}
                disabled={loading}
                style={{
                  background: "linear-gradient(135deg, #4299e1 0%, #3182ce 100%)",
                  marginRight: "10px",
                }}
              >
                <span>Assign RA NO</span>
              </button>
              {editingRaNo && (
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <input
                    type="text"
                    className="inch-dropdown-cheetahasion"
                    value={raNoValue}
                    onChange={(e) => setRaNoValue(e.target.value)}
                    placeholder="Enter RA NO"
                    disabled={savingRaNo}
                    style={{ width: "150px", padding: "8px" }}
                    autoFocus
                  />
                  <button
                    onClick={handleSaveRaNo}
                    disabled={savingRaNo || !raNoValue.trim()}
                    className="inch-edit-save-button"
                    title="Save RA NO"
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
                    {savingRaNo ? (
                      <AiOutlineLoading3Quarters
                        className="inch-spin-icon-polarasion"
                        size={16}
                      />
                    ) : (
                      <MdCheck size={16} />
                    )}
                  </button>
                  <button
                    onClick={handleCancelRaNo}
                    disabled={savingRaNo}
                    className="inch-edit-cancel-button"
                    title="Cancel"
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
              )}
            </div>
          )}
          <button
            className="inch-button-giraffeasion inch-save-stages-btn"
            onClick={handleSaveFabricationStages}
            disabled={saving || loading || filteredData.length === 0}
          >
            {saving ? (
              <>
                <AiOutlineLoading3Quarters className="inch-spin-icon-polarasion" />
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
            className="inch-button-giraffeasion inch-finish-all-btn"
            onClick={handleFinishAllClick}
            disabled={savingFinishAll || loading || filteredData.length === 0}
          >
            {savingFinishAll ? (
              <>
                <AiOutlineLoading3Quarters className="inch-spin-icon-polarasion" />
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
      <div className="inch-filter-section-zebraasion">
        <div className="inch-filter-container-hippoasion">
          <div className="inch-filter-row-rhinoasion">
            <select
              className="inch-dropdown-cheetahasion"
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
              className="inch-dropdown-cheetahasion"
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
              className="inch-dropdown-cheetahasion"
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
              className="inch-dropdown-cheetahasion"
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
              className="inch-dropdown-cheetahasion inch-readonly-input"
              value={eachMarkLength}
              placeholder="Each Mark Length"
              readOnly
            />
            <div
              className="inch-mark-qty-container"
              style={{ position: "relative", display: "flex", alignItems: "center" }}
            >
              {editingMarkQty ? (
                <div
                  style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%" }}
                >
                  <input
                    type="number"
                    className="inch-dropdown-cheetahasion"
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
                    className="inch-edit-save-button"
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
                      <AiOutlineLoading3Quarters
                        className="inch-spin-icon-polarasion"
                        size={16}
                      />
                    ) : (
                      <MdCheck size={16} />
                    )}
                  </button>
                  <button
                    onClick={handleCancelEditMarkQty}
                    disabled={savingMarkQty}
                    className="inch-edit-cancel-button"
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
                <div
                  style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%" }}
                >
                  <input
                    type="text"
                    className="inch-dropdown-cheetahasion inch-readonly-input"
                    value={markQty}
                    placeholder="Mark Qty"
                    readOnly
                    style={{ flex: 1 }}
                  />
                  <button
                    onClick={handleEditMarkQty}
                    className="inch-edit-button"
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
            <div className="inch-total-mark-length-container" style={{ position: "relative" }}>
              <input
                type="text"
                className="inch-dropdown-cheetahasion inch-readonly-input"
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
              className="inch-search-button-leopardasion"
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
        <div className="inch-selected-filters-section">
          <div className="inch-selected-filters-container">
            <h4>Selected Filters:</h4>
            <div className="inch-selected-filters-grid">
              <div className="inch-filter-item">
                <span className="inch-filter-label">Work Order:</span>
                <span className="inch-filter-value">{selectedFiltersDisplay.workOrder}</span>
              </div>
              <div className="inch-filter-item">
                <span className="inch-filter-label">Building Name:</span>
                <span className="inch-filter-value">{selectedFiltersDisplay.buildingName}</span>
              </div>
              <div className="inch-filter-item">
                <span className="inch-filter-label">Drawing No:</span>
                <span className="inch-filter-value">{selectedFiltersDisplay.drawingNo}</span>
              </div>
              <div className="inch-filter-item">
                <span className="inch-filter-label">Mark No:</span>
                <span className="inch-filter-value">{selectedFiltersDisplay.markNo}</span>
              </div>
              <div className="inch-filter-item">
                <span className="inch-filter-label">Each Mark Length:</span>
                <span className="inch-filter-value">{selectedFiltersDisplay.eachMarkLength}</span>
              </div>
              <div className="inch-filter-item">
                <span className="inch-filter-label">Mark Qty:</span>
                <span className="inch-filter-value">{selectedFiltersDisplay.markQty}</span>
              </div>
              <div className="inch-filter-item">
                <span className="inch-filter-label">Total Mark Length:</span>
                <span className="inch-filter-value">{selectedFiltersDisplay.totalMarkLength}</span>
              </div>
              <div className="inch-filter-item">
                <span className="inch-filter-label">RA NO:</span>
                <span
                  className={`inch-filter-value ${
                    selectedFiltersDisplay.raNo === "Not assigned yet"
                      ? "inch-filter-value-unassigned"
                      : "inch-filter-value-assigned"
                  }`}
                >
                  {selectedFiltersDisplay.raNo}
                  {selectedFiltersDisplay.raNo !== "Not assigned yet" && (
                    <span className="inch-ra-assigned-tag">RA NO Assigned</span>
                  )}
                </span>
              </div>
              <div className="inch-filter-item">
                <span className="inch-filter-label">Service Description:</span>
                <span className="inch-filter-value">
                  {selectedFiltersDisplay.serviceDescription || "-"}
                </span>
              </div>
              <div className="inch-filter-item">
                <span className="inch-filter-label">UOM:</span>
                <span className="inch-filter-value">{selectedFiltersDisplay.uom || "-"}</span>
              </div>
              <div className="inch-filter-item">
                <span className="inch-filter-label">Data Module:</span>
                <span className="inch-filter-value">
                  {selectedFiltersDisplay.dataModule || "-"}
                </span>
              </div>
              <div className="inch-filter-item">
                <span className="inch-filter-label">Sub Agency Name:</span>
                <span className="inch-filter-value">
                  {selectedFiltersDisplay.subAgencyName || "-"}
                </span>
              </div>
              <div className="inch-filter-item">
                <span className="inch-filter-label">Sub Agency Work Order Number:</span>
                <span className="inch-filter-value">
                  {selectedFiltersDisplay.subAgencyWorkOrderName || "-"}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Table Section */}
      <div className="inch-table-container-lynxasion">
        {loading && (
          <div className="inch-loading-overlay-pantherasion">
            <div className="inch-loading-spinner-jaguarasion">
              <AiOutlineLoading3Quarters />
            </div>
            <div className="inch-loading-text-cougarasion">Loading...</div>
          </div>
        )}
        <div className="inch-table-wrapper-bearasion">
          <table className="inch-table-wolfasion">
            <thead>
              <tr>
                <th>Items</th>
                <th>Item No</th>
                <th>Section</th>
                <th>Length(mm)</th>
                <th>Dia(mm)</th>
                <th>Item Qty</th>
                <th>Total Length</th>
                <th>Remarks</th>
                <th className="inch-process-header">Cutting</th>
                <th className="inch-process-header">Fit Up</th>
                <th className="inch-process-header">Welding</th>
                <th className="inch-process-header">Finishing</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((row) => (
                <tr key={`row_${row.id}`} className="inch-table-row-foxasion">
                  <td>
                    <div className="inch-order-icon-rabbitasion">
                      <IoMdOpen />
                    </div>
                  </td>
                  <td>{row.itemNo || "-"}</td>
                  <td>{row.section || "-"}</td>
                  <td>{formatNumber(row.lengthMm)}</td>
                  <td>{formatNumber(row.diaMm)}</td>
                  <td>{formatNumber(row.itemQty)}</td>
                  <td>{formatNumber(row.totalLength)}</td>
                  <td>{row.remarks || "-"}</td>
                  {FABRICATION_STAGES.map((stage) => (
                    <td key={`${row.id}_${stage}`} className="inch-process-cell">
                      <div className="inch-checkbox-container">
                        <input
                          type="checkbox"
                          id={`${row.id}_${stage}`}
                          checked={fabricationStages[row.id]?.[stage] || false}
                          onChange={(e) => handleStageChange(row.id, stage, e.target.checked)}
                          className="inch-process-checkbox"
                        />
                        <label
                          htmlFor={`${row.id}_${stage}`}
                          className="inch-checkbox-label"
                          title={`Mark ${STAGE_LABELS[stage]} as ${
                            fabricationStages[row.id]?.[stage] ? "incomplete" : "complete"
                          }`}
                        />
                      </div>
                    </td>
                  ))}
                  <td>
                    <div className="inch-actions-container-yakaasion">
                      <button
                        onClick={() => handleEdit(row)}
                        className="inch-action-button-elkasion inch-edit-button-impalaasion"
                        title="Edit (Not available for Inch Meter Module data)"
                      >
                        <MdEdit />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(row.id)}
                        className="inch-action-button-elkasion inch-delete-button-bisonasion"
                        title="Delete (Not available for Inch Meter Module data)"
                      >
                        <MdDelete />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredData.length === 0 && !loading && (
                <tr className="inch-empty-row-camelasion">
                  <td colSpan="13">
                    <div className="inch-empty-state-llamaasion">
                      <div className="inch-empty-text-alpacaasion">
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

      {/* Move to Erection Popup */}
      {showMoveToErectionPopup && (
        <div className="inch-popup-overlay-sharkaasion">
          <div className="inch-popup-container-whaleasion">
            <div className="inch-popup-header-dolphinasion">
              <h3>Move to Erection</h3>
              <button
                onClick={() => setShowMoveToErectionPopup(false)}
                className="inch-popup-close-octopusasion"
              >
                ✕
              </button>
            </div>
            <div className="inch-popup-content-squidasion">
              <div className="inch-multiselect-container-jellyfishasion">
                <div className="inch-multiselect-label-starfishasion">
                  Select Mark No to move to erection:
                </div>
                <select
                  value={selectedMarkNoForErection}
                  onChange={(e) => setSelectedMarkNoForErection(e.target.value)}
                  className="inch-dropdown-cheetahasion"
                  style={{ width: "100%", marginTop: "15px", padding: "12px" }}
                  disabled={savingToErection}
                >
                  <option value="">Select Mark No</option>
                  {markNosFromFabModule.map((markNo, index) => (
                    <option key={index} value={markNo}>
                      {markNo}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="inch-popup-actions-turtleasion">
              <button
                onClick={() => setShowMoveToErectionPopup(false)}
                className="inch-popup-button-sealasion inch-cancel-button-walrusasion"
              >
                Cancel
              </button>
              <button
                onClick={handleMoveToErection}
                className="inch-popup-button-sealasion inch-save-button-penguinasion"
                disabled={savingToErection || !selectedMarkNoForErection}
              >
                {savingToErection ? (
                  <>
                    <AiOutlineLoading3Quarters className="inch-spin-icon-polarasion" />
                    <span>Moving...</span>
                  </>
                ) : (
                  <>
                    <MdSave />
                    <span>Move to Erection</span>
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

export default InchMeterFabrication;