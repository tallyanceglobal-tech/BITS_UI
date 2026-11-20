// src/components/UseProductionData.js
import { useState } from "react";
import { toast } from "react-toastify";
import API_NATURAL from "../config/api";

export const useProductionData = ({
  setLoading,
  setClientOptions,
  setWorkOrders,
  setServiceDescriptions,
  setRaNumbers,
  setWorkOrderSources,
  setServiceDescSources,
  setRaNumberSources,
  setSearchResults,
  setShowSearchResults,
  workOrderSources,
  serviceDescSources,
  raNumberSources,
}) => {
  const [tableData, setTableData] = useState([]);

  // Fetch client names from bits_po_entry_header
  const fetchClients = async () => {
    try {
      console.log("🔄 Fetching client names (plant locations) from bits_po_entry_header...");
      setLoading(true);

      const response = await fetch(
        `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctPlantLocationsAsClients/details`
      );
      if (response.ok) {
        const data = await response.json();
        console.log("✅ Raw client data from bits_po_entry_header:", data);

        if (Array.isArray(data) && data.length > 0) {
          const formattedOptions = data.map((plantLocation) => ({
            value: plantLocation,
            label: plantLocation,
          }));
          setClientOptions(formattedOptions);
          console.log("✅ Successfully fetched client names:", formattedOptions);
        } else {
          console.warn("⚠️ No client names found in bits_po_entry_header");
          setClientOptions([]);
          toast.warning("No client names found in database. Please add some plant locations first.");
        }
      } else {
        console.error("❌ Failed to fetch client names, status:", response.status);
        const errorText = await response.text();
        console.error("Error response:", errorText);
        setClientOptions([]);
        toast.error(`Failed to fetch client names: ${response.status} - ${errorText}`);
      }
    } catch (error) {
      console.error("❌ Error fetching client names:", error);
      setClientOptions([]);
      toast.error(`Error connecting to server: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Fetch work orders by selected plant location (client name)
  const fetchCombinedWorkOrders = async (selectedClientName = "") => {
    try {
      setLoading(true);
      console.log("🔄 Fetching work orders for client:", selectedClientName);

      if (!selectedClientName) {
        setWorkOrders([]);
        setWorkOrderSources({});
        return;
      }

      const response = await fetch(
        `${API_NATURAL.API_USE_PRODUCTION_DATA}/getWorkOrdersByPlantLocation/details?plantLocation=${encodeURIComponent(
          selectedClientName
        )}`
      );
      if (response.ok) {
        const workOrders = await response.json();
        console.log("✅ Work orders for client:", workOrders);

        const sourcesMap = {};
        workOrders.forEach((workOrder) => {
          sourcesMap[workOrder] = ["bits_po_entry_header"];
        });

        setWorkOrders(workOrders);
        setWorkOrderSources(sourcesMap);
        console.log("✅ Work orders set:", workOrders);
      } else {
        console.error("❌ Failed to fetch work orders");
        setWorkOrders([]);
        setWorkOrderSources({});
        toast.error("Failed to fetch work orders");
      }
    } catch (error) {
      console.error("❌ Error fetching work orders:", error);
      setWorkOrders([]);
      setWorkOrderSources({});
      toast.error(`Error fetching work orders: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Fetch service descriptions from bits_po_entry_lines based on work order
  const fetchCombinedServiceDescriptionsByWorkOrder = async (workOrder) => {
    try {
      setLoading(true);
      console.log("🔄 Fetching service descriptions for work order:", workOrder);

      if (!workOrder) {
        setServiceDescriptions([]);
        setServiceDescSources({});
        return;
      }

      const response = await fetch(
        `${API_NATURAL.API_USE_PRODUCTION_DATA}/getServiceDescriptionsByWorkOrder/details?workOrder=${encodeURIComponent(
          workOrder
        )}`
      );
      if (response.ok) {
        const serviceDescriptions = await response.json();
        console.log("✅ Service descriptions for work order:", serviceDescriptions);

        const sourcesMap = {};
        serviceDescriptions.forEach((serviceDesc) => {
          sourcesMap[serviceDesc] = ["bits_po_entry_lines"];
        });

        setServiceDescriptions(serviceDescriptions);
        setServiceDescSources(sourcesMap);
        console.log("✅ Service descriptions set:", serviceDescriptions);
      } else {
        console.error("❌ Failed to fetch service descriptions");
        setServiceDescriptions([]);
        setServiceDescSources({});
        toast.error("Failed to fetch service descriptions");
      }
    } catch (error) {
      console.error("❌ Error fetching service descriptions:", error);
      setServiceDescriptions([]);
      setServiceDescSources({});
      toast.error(`Error fetching service descriptions: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Fetch RA numbers from fabrication_drawing_entry based on work order
  const fetchCombinedRaNumbersByWorkOrder = async (workOrder) => {
    try {
      setLoading(true);
      console.log("🔄 Fetching RA numbers for work order:", workOrder);

      if (!workOrder) {
        setRaNumbers([]);
        setRaNumberSources({});
        return;
      }

      const response = await fetch(
        `${API_NATURAL.API_USE_PRODUCTION_DATA}/getRaNumbersByWorkOrder/details?workOrder=${encodeURIComponent(
          workOrder
        )}`
      );
      if (response.ok) {
        const raNumbers = await response.json();
        console.log("✅ RA numbers for work order:", raNumbers);

        const sourcesMap = {};
        raNumbers.forEach((raNo) => {
          sourcesMap[raNo] = ["fabrication_drawing_entry"];
        });

        setRaNumbers(raNumbers);
        setRaNumberSources(sourcesMap);
        console.log("✅ RA numbers set:", raNumbers);
      } else {
        console.error("❌ Failed to fetch RA numbers");
        setRaNumbers([]);
        setRaNumberSources({});
        toast.error("Failed to fetch RA numbers");
      }
    } catch (error) {
      console.error("❌ Error fetching RA numbers:", error);
      setRaNumbers([]);
      setRaNumberSources({});
      toast.error(`Error fetching RA numbers: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Handle search and prepare table data
  const handleSearch = async (selectedWorkOrder, selectedRaNo) => {
    try {
      setLoading(true);
      console.log("🔄 Searching fabrication entries with:", {
        workOrder: selectedWorkOrder,
        raNo: selectedRaNo,
      });

      const response = await fetch(
        `${API_NATURAL.API_USE_PRODUCTION_DATA}/searchFabricationEntriesByWorkOrderAndRaNo/details?workOrder=${encodeURIComponent(
          selectedWorkOrder
        )}&raNo=${encodeURIComponent(selectedRaNo)}`
      );

      if (response.ok) {
        const results = await response.json();
        console.log("✅ Search results:", results);

        // Group by drawing_no and mark_no, taking the first entry
        const groupedData = {};
        results.forEach((entry) => {
          const key = `${entry.drawingNo}_${entry.markNo}`;
          if (!groupedData[key]) {
            groupedData[key] = {
              drawingNo: entry.drawingNo,
              markNo: entry.markNo,
              markedQty: entry.markedQty,
              totalMarkedWgt: entry.totalMarkedWgt ?? 0, // Fallback to 0 if undefined or null
              status: "Assigned to Reports",
            };
          }
        });

        const tableRows = Object.values(groupedData).map((item, index) => ({
          sNo: index + 1,
          ...item,
        }));

        setTableData(tableRows);
        setSearchResults(tableRows);
        setShowSearchResults(true);

        if (tableRows.length > 0) {
          toast.success(`Found ${tableRows.length} records for RA NO: ${selectedRaNo}`);
        } else {
          toast.info("No records found for the selected criteria");
        }
      } else {
        console.error("❌ Failed to search fabrication entries");
        setTableData([]);
        setSearchResults([]);
        setShowSearchResults(false);
        toast.error("Failed to search fabrication entries");
      }
    } catch (error) {
      console.error("❌ Error during search:", error);
      setTableData([]);
      setSearchResults([]);
      setShowSearchResults(false);
      toast.error(`Search error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Delete fabrication entry by mark_no
  const deleteFabricationEntry = async (markNo, workOrder, raNo) => {
    try {
      setLoading(true);
      console.log("🔄 Deleting fabrication entry for markNo:", markNo);

      const response = await fetch(
        `${API_NATURAL.API_USE_PRODUCTION_DATA}/deleteFabricationEntryByMarkNo/details?markNo=${encodeURIComponent(
          markNo
        )}&workOrder=${encodeURIComponent(workOrder)}&raNo=${encodeURIComponent(raNo)}`,
        {
          method: "DELETE",
        }
      );

      if (response.ok) {
        toast.success("Fabrication entry deleted successfully!");
        // Refresh table data
        handleSearch(workOrder, raNo);
      } else {
        console.error("❌ Failed to delete fabrication entry");
        toast.error("Failed to delete fabrication entry");
      }
    } catch (error) {
      console.error("❌ Error deleting fabrication entry:", error);
      toast.error(`Error deleting fabrication entry: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Display label functions
  const getWorkOrderDisplayLabel = (workOrder) => workOrder || "";
  const getServiceDescDisplayLabel = (serviceDesc) => serviceDesc || "";
  const getRaNoDisplayLabel = (raNo) => raNo || "";

  return {
    fetchClients,
    fetchCombinedWorkOrders,
    fetchCombinedServiceDescriptionsByWorkOrder,
    fetchCombinedRaNumbersByWorkOrder,
    handleSearch,
    deleteFabricationEntry,
    getWorkOrderDisplayLabel,
    getServiceDescDisplayLabel,
    getRaNoDisplayLabel,
    tableData,
  };
};



