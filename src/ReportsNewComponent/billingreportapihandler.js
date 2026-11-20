import { useState, useEffect } from "react";
import "react-toastify/dist/ReactToastify.css";
import { toast } from "react-toastify";
import api from "../config/apiinstance";
import API_NATURAL from "../config/api";

const Base_Billing_Report = `${API_NATURAL.MAIN_API}/api/V2.0`;

const ApiHandler = ({
  selectedClientName,
  selectedWorkOrder,
  selectedReportId,
  selectedRANo,
  selectedServiceDesc,
  setClientNameOptions,
  setWorkOrderOptions,
  setSelectedWorkOrder,
  setProjectNameOptions,
  setSelectedProjectName,
  setServiceDescOptions,
  setSelectedServiceDesc,
  setServiceDescDataModuleMap,
  setRaNoOptions,
  setSelectedRANo,
  setErectionRawData,
  setAlignmentRawData,
  setBillingData,
  setBillingTotals,
  setLoading,
  setTableLoading,
  processTrigger,
  setProcessTrigger,
  serviceDescDataModuleMap
}) => {

  useEffect(() => {
    const fetchClientNames = async () => {
      try {
        setLoading(true);
        const response = await api.get(`${Base_Billing_Report}/getDistinctPlantLocationsAsClients/details`);
        const data = Array.isArray(response.data)
          ? response.data.map(loc => ({ value: loc, label: loc }))
          : [];
        setClientNameOptions(data);
        if (data.length === 0) {
          toast.warn("No clients found");
        }
      } catch (error) {
        toast.error("Error fetching clients: " + (error.response?.data?.message || error.message));
        console.error("Clients Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchClientNames();
  }, []);

  useEffect(() => {
    const fetchWorkOrdersByClients = async () => {
      if (selectedClientName.length === 0) {
        setWorkOrderOptions([]);
        setSelectedWorkOrder([]);
        return;
      }
      try {
        setLoading(true);
        const promises = selectedClientName.map(client =>
          api.get(`${Base_Billing_Report}/getWorkOrdersByPlantLocation/details?plantLocation=${encodeURIComponent(client)}`)
            .then(res => Array.isArray(res.data) ? res.data : [])
            .catch(() => [])
        );
        const results = await Promise.all(promises);
        const allWOs = results.flat();
        const uniqueWOs = [...new Set(allWOs)];
        const formatted = uniqueWOs.map(wo => ({ value: wo, label: wo }));
        setWorkOrderOptions(formatted);
      } catch (error) {
        toast.error("Error fetching work orders: " + (error.response?.data?.message || error.message));
        console.error("Work Orders Error:", error);
        setWorkOrderOptions([]);
      } finally {
        setLoading(false);
      }
    };
    fetchWorkOrdersByClients();
  }, [selectedClientName]);

  useEffect(() => {
    const fetchWorkOrders = async () => {
      try {
        setLoading(true);
        const response = await api.get(`${Base_Billing_Report}/getworkorder/number`);
        const workOrders = Array.isArray(response.data)
          ? response.data.map((wo) => ({ value: wo, label: wo }))
          : [];
        setWorkOrderOptions(workOrders);
        if (workOrders.length === 0) {
          toast.warn("No work orders found in API response");
        }
      } catch (error) {
        toast.error("Error fetching work orders: " + (error.response?.data?.message || error.message));
        console.error("Work Orders Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchWorkOrders();
  }, [selectedReportId]);

  const fetchWorkOrderDetails = async (workOrder) => {
    const strategies = [
      { url: `${Base_Billing_Report}/getworkorder/base64/${btoa(workOrder)}` },
      { 
        method: "POST", 
        url: `${Base_Billing_Report}/getworkorder/number`, 
        body: { workOrder } 
      },
      { url: `${Base_Billing_Report}/getworkorder/number/${encodeURIComponent(workOrder)}` },
    ];

    for (const strategy of strategies) {
      try {
        const config = strategy.method === "POST"
          ? {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              data: strategy.body,
            }
          : { method: "GET" };

        const response = await api.request({ url: strategy.url, ...config });
        if (response.status === 200 && response.data) {
          return response.data;
        }
      } catch (error) {
        continue;
      }
    }
    return null;
  };

  useEffect(() => {
    const fetchProjectNamesAndOrderIds = async () => {
      if (selectedWorkOrder.length > 0) {
        try {
          setLoading(true);
          const projectNames = new Set();
          const orderIds = new Set();

          for (const workOrder of selectedWorkOrder) {
            const details = await fetchWorkOrderDetails(workOrder);
            if (details) {
              const department = details.department || details.project_name;
              const orderId = details.order_id || details.orderId;
              if (department) projectNames.add(department);
              if (orderId) orderIds.add(orderId);
            }
          }

          const filteredProjects = Array.from(projectNames).map((dept) => ({
            value: dept,
            label: dept,
          }));
          setProjectNameOptions(filteredProjects);
          setSelectedProjectName(filteredProjects.map((p) => p.value));

          if (filteredProjects.length === 0) {
            toast.warn("No project names found for selected work orders");
          }

          if (orderIds.size > 0) {
            await fetchServiceDescriptions(Array.from(orderIds));
          } else {
            setServiceDescOptions([]);
            setSelectedServiceDesc([]);
            setServiceDescDataModuleMap({});
          }
        } catch (error) {
          toast.error("Error fetching project names or order details");
          console.error("Project Names / Order Details Error:", error);
          setProjectNameOptions([]);
          setSelectedProjectName([]);
          setServiceDescOptions([]);
          setSelectedServiceDesc([]);
          setServiceDescDataModuleMap({});
        } finally {
          setLoading(false);
        }
      } else {
        setProjectNameOptions([]);
        setSelectedProjectName([]);
        setServiceDescOptions([]);
        setSelectedServiceDesc([]);
        setServiceDescDataModuleMap({});
      }
    };

    fetchProjectNamesAndOrderIds();
  }, [selectedWorkOrder]);

  const fetchServiceDescriptions = async (orderIds) => {
    try {
      setLoading(true);
      const serviceDescs = new Set();
      const dataModuleMap = {};
      const serviceToLineIds = {};
      for (const orderId of orderIds) {
        const response = await api.get(`${Base_Billing_Report}/getBitsLinesByOrderId/details`, {
          params: { orderId },
        });
        const lines = Array.isArray(response.data) ? response.data : [];
        lines.forEach((line) => {
          const desc = line.serviceDesc?.trim();
          if (desc) {
            serviceDescs.add(desc);
            dataModuleMap[desc] = line.dataModule || "Unknown";
            if (!serviceToLineIds[desc]) {
              serviceToLineIds[desc] = new Set();
            }
            if (line.lineId) {
              serviceToLineIds[desc].add(line.lineId);
            }
          }
        });
      }
      const filteredServiceDescs = Array.from(serviceDescs)
        .sort()
        .map((desc) => ({
          value: desc,
          label: desc,
        }));
      setServiceDescOptions(filteredServiceDescs);
      setSelectedServiceDesc(filteredServiceDescs.map((desc) => desc.value));
      setServiceDescDataModuleMap(dataModuleMap);
      if (filteredServiceDescs.length === 0) {
        toast.warn("No service descriptions found for selected work orders");
      }
    } catch (error) {
      toast.error("Error fetching service descriptions: " + (error.response?.data?.message || error.message));
      console.error("Service Descriptions Error:", error);
      setServiceDescOptions([]);
      setSelectedServiceDesc([]);
      setServiceDescDataModuleMap({});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchRANumbersFromAll = async () => {
      if (selectedWorkOrder.length > 0) {
        setLoading(true);
        const raNumbers = new Set();
        let anySourceFailed = false;

        // Each source is fetched independently, per work order, with its own try/catch.
        // Previously all four sources for every work order shared one try block, so a
        // single failing/missing endpoint (getDistinctRaNumbersByWorkOrderFromPostFabricatedModule
        // does not exist on the backend) threw and the outer catch wiped setRaNoOptions([]) -
        // erasing RA numbers that the other sources had already fetched successfully.
        for (const workOrder of selectedWorkOrder) {
          try {
            const response = await api.get(`${Base_Billing_Report}/getRaNumbersByWorkOrder/all`, {
              params: { workOrder },
            });
            const raList = Array.isArray(response.data) ? response.data : [];
            raList.forEach((ra) => raNumbers.add(ra));
          } catch (error) {
            anySourceFailed = true;
            console.error(`Error fetching fabrication RA numbers for WO ${workOrder}:`, error);
          }

          try {
            const alignResp = await api.get(
              `${Base_Billing_Report}/alignment-production/report/ra-nos`,
              { params: { workOrders: workOrder } }
            );
            const alignRaList = Array.isArray(alignResp.data) ? alignResp.data : [];
            alignRaList.forEach((ra) => raNumbers.add(ra));
          } catch (error) {
            anySourceFailed = true;
            console.error(`Error fetching alignment RA numbers for WO ${workOrder}:`, error);
          }

          try {
            const paintingRaResp = await api.get(
              `${Base_Billing_Report}/painting-production/report/ra-nos`,
              { params: { workOrders: workOrder } }
            );
            const paintingRaList = Array.isArray(paintingRaResp.data) ? paintingRaResp.data : [];
            paintingRaList.forEach((ra) => raNumbers.add(ra));
          } catch (error) {
            anySourceFailed = true;
            console.error(`Error fetching painting RA numbers for WO ${workOrder}:`, error);
          }

          try {
            const prefabRaResp = await api.get(
              `${Base_Billing_Report}/getDistinctRaNumbersByWorkOrderFromPostFabricatedModule/details`,
              { params: { workOrder } }
            );
            const prefabRaList = Array.isArray(prefabRaResp.data) ? prefabRaResp.data : [];
            prefabRaList.forEach((ra) => raNumbers.add(ra));
          } catch (error) {
            anySourceFailed = true;
            console.error(`Error fetching pre-fabricated RA numbers for WO ${workOrder}:`, error);
          }
        }

        const filteredRANos = Array.from(raNumbers)
          .sort((a, b) => {
            const aNum = parseInt(a.replace("RA.", ""));
            const bNum = parseInt(b.replace("RA.", ""));
            return aNum - bNum;
          })
          .map((ra) => ({
            value: ra,
            label: ra,
          }));
        setRaNoOptions(filteredRANos);
        setSelectedRANo([]);
        if (filteredRANos.length === 0) {
          toast.warn("No RA numbers found for selected work orders");
        } else if (anySourceFailed) {
          toast.warn("Some RA number sources could not be loaded; showing what is available.");
        }
        setLoading(false);
      } else {
        setRaNoOptions([]);
        setSelectedRANo([]);
      }
    };
    fetchRANumbersFromAll();
  }, [selectedWorkOrder]);

  const fetchErectionData = async (workOrders, raNumbers) => {
    try {
      const response = await api.get(`${Base_Billing_Report}/erection-production/report/erection-data`, {
        params: {
          workOrders: workOrders.join(","),
          raNos: raNumbers.join(","),
        },
      });
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error("Error fetching erection data:", error);
      toast.error("Failed to search erection data");
      return [];
    }
  };

  const fetchAlignmentData = async (workOrders, raNumbers) => {
    try {
      const response = await api.get(`${Base_Billing_Report}/alignment-production/report/data`, {
        params: {
          workOrders: workOrders.join(","),
          raNos: raNumbers.join(","),
        },
      });
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error("Error fetching alignment data:", error);
      toast.error("Failed to search alignment data");
      return [];
    }
  };

  const fetchPaintingData = async (workOrders, raNumbers) => {
    try {
      const response = await api.get(`${Base_Billing_Report}/painting-production/report/painting-data`, {
        params: {
          workOrders: workOrders.join(","),
          raNos: raNumbers.join(","),
        },
      });
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error("Error fetching painting data:", error);
      toast.error("Failed to search painting data");
      return [];
    }
  };

  const fetchPrefabErectionData = async (workOrders, raNumbers) => {
    try {
      const promises = workOrders.map(wo =>
        api.get(`${Base_Billing_Report}/getPostFabricatedModulesByWorkOrderAndRaNumber/details`, {
          params: {
            workOrder: wo,
            raNumber: raNumbers.join(",")
          }
        }).catch(() => ({ data: [] }))
      );
      const results = await Promise.all(promises);
      return results.flatMap(r => Array.isArray(r.data) ? r.data : []);
    } catch (error) {
      console.error("Error fetching prefabricated erection data:", error);
      toast.error("Failed to search prefabricated erection data");
      return [];
    }
  };

  const fetchPrefabBaseData = async (workOrders) => {
    try {
      const promises = workOrders.map(wo =>
        api.get(`${Base_Billing_Report}/getPreFabricatedEntriesByWorkOrder/details`, {
          params: { workOrder: wo }
        }).then(res => Array.isArray(res.data) ? res.data : [])
         .catch(() => [])
      );
      const results = await Promise.all(promises);
      return results.flat();
    } catch (error) {
      console.error("Error fetching pre_fabricated_drawing_entry data:", error);
      return [];
    }
  };

  const fetchErectionAssignedRaNoData = async (workOrders) => {
    try {
      const promises = workOrders.map(wo =>
        api.get(`${Base_Billing_Report}/erection-assigned-ra-no/searchAssignedRaNoByWorkOrder/details`, {
          params: { workOrder: wo }
        }).catch(() => ({ data: [] }))
      );
      const results = await Promise.all(promises);
      return results.flatMap(r => r.data);
    } catch (error) {
      console.error("Error fetching erection_assigned_ra_no:", error);
      return [];
    }
  };

  const fetchAlignmentAssignedRaNoData = async (workOrders) => {
    try {
      const promises = workOrders.map(wo =>
        api.get(`${Base_Billing_Report}/alignment-assigned-ra-no/searchAssignedRaNoByWorkOrder/details`, {
          params: { workOrder: wo }
        }).catch(() => ({ data: [] }))
      );
      const results = await Promise.all(promises);
      return results.flatMap(r => r.data);
    } catch (error) {
      console.error("Error fetching alignment_assigned_ra_no:", error);
      return [];
    }
  };

  const fetchPaintingAssignedRaNoData = async (workOrders) => {
    try {
      const promises = workOrders.map(wo =>
        api.get(`${Base_Billing_Report}/painting-assigned/searchAssignedRaNoByWorkOrder/details`, {
          params: { workOrder: wo }
        }).catch(() => ({ data: [] }))
      );
      const results = await Promise.all(promises);
      return results.flatMap(r => r.data);
    } catch (error) {
      console.error("Error fetching painting_assigned_ra_no:", error);
      return [];
    }
  };

  const fetchIndvWeightFromDrawingEntry = async (workOrders) => {
    try {
      const weightMap = {};
      for (const workOrder of workOrders) {
        const response = await api.get(`${Base_Billing_Report}/getTotalItemWeightByWorkOrder/details`, {
          params: { workOrder }
        });
        const data = Array.isArray(response.data) ? response.data : [];
        data.forEach(item => {
          const key = `${item.drawingNo}_${item.markNo}`;
          if (!weightMap[key]) {
            weightMap[key] = 0;
          }
          weightMap[key] += parseFloat(item.totalItemWeight || 0) / 1000;
        });
      }
      return weightMap;
    } catch (error) {
      console.error("Error fetching total_item_weight from bits_drawing_entry:", error);
      toast.warn("Could not search individual weights from drawing entry");
      return {};
    }
  };

  const fetchServiceToLineIds = async (orderIds) => {
    try {
      const serviceToLineIds = {};
      for (const orderId of orderIds) {
        const response = await api.get(`${Base_Billing_Report}/getBitsLinesByOrderId/details`, {
          params: { orderId },
        });
        const lines = Array.isArray(response.data) ? response.data : [];
        lines.forEach((line) => {
          const desc = line.serviceDesc?.trim();
          if (desc) {
            if (!serviceToLineIds[desc]) {
              serviceToLineIds[desc] = new Set();
            }
            if (line.lineId) {
              serviceToLineIds[desc].add(line.lineId);
            }
          }
        });
      }
      return serviceToLineIds;
    } catch (error) {
      console.error("Error fetching service to line_ids map:", error);
      toast.error("Failed to search service line mappings");
      return {};
    }
  };

  const fetchErectionGroupedData = async (workOrders, raNumbers) => {
    try {
      const promises = workOrders.map(wo =>
        api.get(`${Base_Billing_Report}/erection-production/getErectionGroupedByServiceDesc/details`, {
          params: {
            workOrder: wo,
            raNos: raNumbers.length > 0 ? raNumbers.join(",") : null
          }
        })
      );
      const results = await Promise.all(promises);
      const allData = results.flatMap(res => (res.data.success && Array.isArray(res.data.data)) ? res.data.data : []);
      return allData;
    } catch (error) {
      console.error("Error fetching erection grouped data:", error);
      toast.error("Failed to search erection grouped data");
      return [];
    }
  };

  const fetchAlignmentGroupedData = async (workOrders, raNumbers) => {
    try {
      const promises = workOrders.map(wo =>
        api.get(`${Base_Billing_Report}/alignment-production/getAlignmentGroupedByServiceDesc/details`, {
          params: {
            workOrder: wo,
            raNos: raNumbers.length > 0 ? raNumbers.join(",") : null
          }
        })
      );
      const results = await Promise.all(promises);
      const allData = results.flatMap(res => (res.data.success && Array.isArray(res.data.data)) ? res.data.data : []);
      return allData;
    } catch (error) {
      console.error("Error fetching alignment grouped data:", error);
      toast.error("Failed to search alignment grouped data");
      return [];
    }
  };

  const fetchPaintingGroupedData = async (workOrders, raNumbers) => {
    try {
      const promises = workOrders.map(wo =>
        api.get(`${Base_Billing_Report}/painting-production/getPaintingGroupedByServiceDesc/details`, {
          params: {
            workOrder: wo,
            raNos: raNumbers.length > 0 ? raNumbers.join(",") : null
          }
        })
      );
      const results = await Promise.all(promises);
      const allData = results.flatMap(res => (res.data.success && Array.isArray(res.data.data)) ? res.data.data : []);
      return allData;
    } catch (error) {
      console.error("Error fetching painting grouped data:", error);
      toast.error("Failed to search painting grouped data");
      return [];
    }
  };

  const fetchRawFabricationData = async (workOrders, raNumbers) => {
    const allFabData = [];
    for (const workOrder of workOrders) {
      for (const raNo of raNumbers) {
        try {
          const response = await api.get(
            `${Base_Billing_Report}/getRawFabricationDataByWorkOrderAndRaNo/details`,
            { params: { workOrder, raNo } }
          );
          if (response.data.success && Array.isArray(response.data.data)) {
            allFabData.push(...response.data.data.map(item => ({...item, raNo: raNo})));
          }
        } catch (error) {
          console.error(`Error fetching fab data for WO: ${workOrder}, RA: ${raNo}`, error);
        }
      }
    }
    return allFabData;
  };

  useEffect(() => {
    if (processTrigger) {
      processBillingReportsData();
      setProcessTrigger(false);
    }
  }, [processTrigger]);

  const processBillingReportsData = async () => {
    if (selectedWorkOrder.length === 0 || selectedRANo.length === 0 || selectedServiceDesc.length === 0) {
      toast.error("Please select at least one Work Order, RA Number, and Service Description");
      return;
    }

    try {
      setTableLoading(true);

      const indvWeightMap = await fetchIndvWeightFromDrawingEntry(selectedWorkOrder);

      const orderIds = new Set();
      for (const workOrder of selectedWorkOrder) {
        const details = await fetchWorkOrderDetails(workOrder);
        if (details) {
          const orderId = details.order_id || details.orderId;
          if (orderId) orderIds.add(orderId);
        }
      }

      const serviceToLineIds = await fetchServiceToLineIds(Array.from(orderIds));

      const prefabBaseData = await fetchPrefabBaseData(selectedWorkOrder);
      const prefabBaseMap = {};
      prefabBaseData.forEach(item => {
        const key = `${item.drawingNo}_${item.markNo}`;
        prefabBaseMap[key] = {
          drawingNo: item.drawingNo || "-",
          markNo: item.markNo || "-",
          markWeight: parseFloat(item.markWeight || 0) / 1000
        };
      });

      let allFabData = [];
      let erectionData = [];
      let alignmentData = [];
      let paintingData = [];
      let erectionAssignedData = [];
      let alignmentAssignedData = [];
      let paintingAssignedData = [];
      let prefabErectionRawData = [];
      let raNumbersToFetch = [...selectedRANo];
      let erectionGroupedData = [];
      let alignmentGroupedData = [];
      let paintingGroupedData = [];

      const selectedRaNo = selectedRANo[0];
      const currentRaNumber = parseInt(selectedRaNo.replace("RA.", "")) || 1;

      if (selectedRaNo !== "RA.01") {
        raNumbersToFetch = Array.from({ length: currentRaNumber }, (_, i) => `RA.${String(i + 1).padStart(2, "0")}`);
      }

      allFabData = await fetchRawFabricationData(selectedWorkOrder, raNumbersToFetch);

      erectionData = await fetchErectionData(selectedWorkOrder, raNumbersToFetch);
      setErectionRawData(erectionData);

      alignmentData = await fetchAlignmentData(selectedWorkOrder, raNumbersToFetch);
      setAlignmentRawData(alignmentData);

      paintingData = await fetchPaintingData(selectedWorkOrder, raNumbersToFetch);

      erectionAssignedData = await fetchErectionAssignedRaNoData(selectedWorkOrder);
      alignmentAssignedData = await fetchAlignmentAssignedRaNoData(selectedWorkOrder);
      paintingAssignedData = await fetchPaintingAssignedRaNoData(selectedWorkOrder);
      prefabErectionRawData = await fetchPrefabErectionData(selectedWorkOrder, raNumbersToFetch);

      erectionGroupedData = await fetchErectionGroupedData(selectedWorkOrder, raNumbersToFetch);
      alignmentGroupedData = await fetchAlignmentGroupedData(selectedWorkOrder, raNumbersToFetch);
      paintingGroupedData = await fetchPaintingGroupedData(selectedWorkOrder, raNumbersToFetch);

      if (allFabData.length === 0 && erectionData.length === 0 && alignmentData.length === 0 && paintingData.length === 0 &&
          erectionAssignedData.length === 0 && alignmentAssignedData.length === 0 && paintingAssignedData.length === 0 && prefabErectionRawData.length === 0 && Object.keys(prefabBaseMap).length === 0) {
        toast.warn("No data found for selected filters");
        setBillingData([]);
        return;
      }

      const assignedRaNoMap = {};

      erectionAssignedData.forEach(item => {
        const key = `${item.drawing_no || item.drawingNo}_${item.mark_no || item.markNo}`;
        if (!assignedRaNoMap[key]) {
          assignedRaNoMap[key] = { drawingNo: item.drawing_no || item.drawingNo, markNo: item.mark_no || item.markNo, markWeight: 0 };
        }
        assignedRaNoMap[key].markWeight += parseFloat(item.mark_weight || item.markWeight || 0);
      });

      alignmentAssignedData.forEach(item => {
        const key = `${item.drawing_no || item.drawingNo}_${item.mark_no || item.markNo}`;
        if (!assignedRaNoMap[key]) {
          assignedRaNoMap[key] = { drawingNo: item.drawing_no || item.drawingNo, markNo: item.mark_no || item.markNo, markWeight: 0 };
        }
        assignedRaNoMap[key].markWeight += parseFloat(item.mark_weight || item.markWeight || 0);
      });

      paintingAssignedData.forEach(item => {
        const key = `${item.drawing_no || item.drawingNo}_${item.mark_no || item.markNo}`;
        if (!assignedRaNoMap[key]) {
          assignedRaNoMap[key] = { drawingNo: item.drawing_no || item.drawingNo, markNo: item.mark_no || item.markNo, markWeight: 0 };
        }
        assignedRaNoMap[key].markWeight += parseFloat(item.mark_weight || item.markWeight || 0);
      });

      const fabGroupedByDesc = {};
      const fabricationDescs = selectedServiceDesc.filter(desc => (serviceDescDataModuleMap[desc] || "").toLowerCase() === "fabrication");
      fabricationDescs.forEach(desc => {
        const lineIdsForDesc = Array.from(serviceToLineIds[desc] || []);
        const filteredFabData = allFabData.filter(entry => lineIdsForDesc.includes(entry.parentlineId || entry.parent_line_id));
        
        fabGroupedByDesc[desc] = filteredFabData.reduce((acc, entry) => {
          const drawingNo = entry.drawingNo || entry.drawing_no || "-";
          const markNo = entry.markNo || entry.mark_no || "-";
          const raNo = entry.raNo || entry.ra_no || "-";
          const key = `${drawingNo}_${markNo}`;

          if (!acc[key]) acc[key] = { drawingNo, markNo, raData: {} };
          if (!acc[key].raData[raNo]) {
            acc[key].raData[raNo] = {
              totalItemWeight: 0,
              markedQty: parseFloat(entry.markedQty || entry.marked_qty || 0),
              totalMarkedWgt: 0,
              entryCount: 0,
            };
          }
          acc[key].raData[raNo].totalItemWeight += parseFloat(entry.totalItemWeight || entry.total_item_weight || 0);
          acc[key].raData[raNo].totalMarkedWgt += parseFloat(entry.totalMarkedWgt || entry.total_marked_wgt || 0);
          acc[key].raData[raNo].entryCount += 1;
          return acc;
        }, {});
      });

      const fabGrouped = allFabData.reduce((acc, entry) => {
        const drawingNo = entry.drawingNo || entry.drawing_no || "-";
        const markNo = entry.markNo || entry.mark_no || "-";
        const raNo = entry.raNo || entry.ra_no || "-";
        const key = `${drawingNo}_${markNo}`;

        if (!acc[key]) acc[key] = { drawingNo, markNo, raData: {} };
        if (!acc[key].raData[raNo]) {
          acc[key].raData[raNo] = {
            totalItemWeight: 0,
            markedQty: parseFloat(entry.markedQty || entry.marked_qty || 0),
            totalMarkedWgt: 0,
            entryCount: 0,
          };
        }
        acc[key].raData[raNo].totalItemWeight += parseFloat(entry.totalItemWeight || entry.total_item_weight || 0);
        acc[key].raData[raNo].totalMarkedWgt += parseFloat(entry.totalMarkedWgt || entry.total_marked_wgt || 0);
        acc[key].raData[raNo].entryCount += 1;
        return acc;
      }, {});

      const erectionGroupedByDesc = {};
      const erectionDescs = selectedServiceDesc.filter(desc => (serviceDescDataModuleMap[desc] || "").toLowerCase() === "erection");

      erectionDescs.forEach(desc => {
        const lineIdsForDesc = Array.from(serviceToLineIds[desc] || []);
        const filteredErectionData = erectionGroupedData.filter(entry => 
          entry.parent_line_id != null && lineIdsForDesc.includes(entry.parent_line_id)
        );

        erectionGroupedByDesc[desc] = filteredErectionData.reduce((acc, entry) => {
          const markNo = entry.mark_no || "-";
          const raNo = entry.ra_no || "-";
          const key = `unknown_${markNo}`;

          if (!acc[key]) acc[key] = { drawingNo: "unknown", markNo, raData: {} };
          if (!acc[key].raData[raNo]) {
            acc[key].raData[raNo] = {
              markQty: 0,
              totalMarkWeight: 0,
            };
          }
          acc[key].raData[raNo].markQty += parseFloat(entry.mark_qty || 0);
          acc[key].raData[raNo].totalMarkWeight += parseFloat(entry.total_mark_weight || 0);
          return acc;
        }, {});
      });

      const erectionGrouped = erectionData.reduce((acc, e) => {
        const key = `${e.drawingNo}_${e.markNo}_${e.raNo}`;
        if (!acc[key]) {
          acc[key] = {
            drawingNo: e.drawingNo,
            markNo: e.markNo,
            raNo: e.raNo,
            markQty: parseFloat(e.markQty || 0),
            totalMarkWeight: parseFloat(e.totalMarkWeight || 0),
          };
        }
        return acc;
      }, {});

      const alignmentGrouped = alignmentData.reduce((acc, e) => {
        const key = `${e.drawingNo}_${e.markNo}_${e.raNo}`;
        if (!acc[key]) {
          acc[key] = {
            drawingNo: e.drawingNo,
            markNo: e.markNo,
            raNo: e.raNo,
            markQty: parseFloat(e.markQty || 0),
            totalMarkWeight: parseFloat(e.totalMarkWeight || 0),
          };
        }
        return acc;
      }, {});

      const paintingGrouped = paintingData.reduce((acc, e) => {
        const key = `${e.drawingNo}_${e.markNo}_${e.raNo}`;
        if (!acc[key]) {
          acc[key] = {
            drawingNo: e.drawingNo,
            markNo: e.markNo,
            raNo: e.raNo,
            markQty: parseFloat(e.markQty || 0),
            totalMarkWeight: parseFloat(e.totalMarkWeight || 0),
          };
        }
        return acc;
      }, {});

      const prefabGrouped = prefabErectionRawData.reduce((acc, e) => {
        const key = `${e.drawingNo}_${e.markNo}_${e.raNumber}`;
        if (!acc[key]) {
          acc[key] = {
            drawingNo: e.drawingNo,
            markNo: e.markNo,
            raNo: e.raNumber,
            markQty: parseFloat(e.markQty || 0),
            totalMarkWeight: parseFloat(e.totalMarkWeight || 0),
          };
        }
        return acc;
      }, {});

      const raNo = selectedRANo[0];
      const raNumber = parseInt(raNo.replace("RA.", "")) || 1;

      const allKeys = new Set([
        ...Object.keys(fabGrouped),
        ...Object.keys(erectionGroupedByDesc).map(k => k),
        ...Object.keys(erectionGrouped).map(k => k.split('_').slice(0, 2).join('_')),
        ...Object.keys(alignmentGrouped).map(k => k.split('_').slice(0, 2).join('_')),
        ...Object.keys(paintingGrouped).map(k => k.split('_').slice(0, 2).join('_')),
        ...Object.keys(prefabGrouped).map(k => k.split('_').slice(0, 2).join('_')),
        ...Object.keys(prefabBaseMap),
        ...Object.keys(assignedRaNoMap),
      ]);

      const finalData = [];
      let index = 1;

      for (const key of allKeys) {
        let drawingNo = "-";
        let markNo = "-";

        if (prefabBaseMap[key]) {
          drawingNo = prefabBaseMap[key].drawingNo;
          markNo = prefabBaseMap[key].markNo;
        } else if (fabGrouped[key]) {
          drawingNo = fabGrouped[key].drawingNo;
          markNo = fabGrouped[key].markNo;
        } else if (assignedRaNoMap[key]) {
          drawingNo = assignedRaNoMap[key].drawingNo;
          markNo = assignedRaNoMap[key].markNo;
        }

        let sourceItemWeight = "0.000";
        if (prefabBaseMap[key]) {
          sourceItemWeight = typeof prefabBaseMap[key].markWeight === 'number' 
            ? prefabBaseMap[key].markWeight.toFixed(3) 
            : "0.000";
        }
        if (indvWeightMap[key]) {
          sourceItemWeight = indvWeightMap[key].toFixed(3);
        } else if (assignedRaNoMap[key]) {
          sourceItemWeight = (assignedRaNoMap[key].markWeight / 1000).toFixed(3);
        }

        const isBlankDrawing = !drawingNo || drawingNo.trim() === "" || drawingNo === "-";
        const isBlankMark = !markNo || markNo.trim() === "" || markNo === "-";
        const isZeroWeight = parseFloat(sourceItemWeight) === 0;

        if (isBlankDrawing && isBlankMark && isZeroWeight) {
          continue;
        }

        let fabUptoPrevQty = 0, fabUptoPrevWgt = 0;
        let fabPresentQty = 0, fabPresentWgt = 0;
        let fabUptoPrevRaNos = [];
        let fabPresentRaNos = [];

        if (raNo === "RA.01") {
          const fabRa = fabGrouped[key]?.raData[raNo] || {};
          fabPresentQty = fabRa.markedQty || 0;
          fabPresentWgt = fabRa.totalMarkedWgt || 0;
          if (fabPresentQty > 0 || fabPresentWgt > 0) fabPresentRaNos.push(raNo);
        } else {
          const fab = fabGrouped[key] || { raData: {} };
          for (const r in fab.raData) {
            const raNum = parseInt(r.replace("RA.", ""));
            if (raNum < raNumber) {
              fabUptoPrevQty += fab.raData[r].markedQty || 0;
              fabUptoPrevWgt += parseFloat(fab.raData[r].totalMarkedWgt || 0);
              if ((fab.raData[r].markedQty || 0) > 0 || parseFloat(fab.raData[r].totalMarkedWgt || 0) > 0) {
                fabUptoPrevRaNos.push(r);
              }
            }
          }
          const fabRa = fab.raData[raNo] || {};
          fabPresentQty = fabRa.markedQty || 0;
          fabPresentWgt = fabRa.totalMarkedWgt || 0;
          if (fabPresentQty > 0 || fabPresentWgt > 0) fabPresentRaNos.push(raNo);
        }
        const fabRaNoStr = [...fabUptoPrevRaNos, ...fabPresentRaNos].length > 0
          ? [...fabUptoPrevRaNos, ...fabPresentRaNos].sort((a, b) => parseInt(a.replace("RA.", "")) - parseInt(b.replace("RA.", ""))).join(", ")
          : "-";

        const fabPerDesc = {};
        fabricationDescs.forEach(desc => {
          const grouped = fabGroupedByDesc[desc] || {};
          const entry = grouped[key] || { raData: {} };

          let uptoPrevQty = 0, uptoPrevWgt = 0;
          let presentQty = 0, presentWgt = 0;
          let uptoPrevRaNos = [];
          let presentRaNos = [];

          if (raNo === "RA.01") {
            const fabRa = entry.raData[raNo] || {};
            presentQty = fabRa.markedQty || 0;
            presentWgt = fabRa.totalMarkedWgt || 0;
            if (presentQty > 0 || presentWgt > 0) presentRaNos.push(raNo);
          } else {
            for (const r in entry.raData) {
              const raNum = parseInt(r.replace("RA.", ""));
              if (raNum < raNumber) {
                uptoPrevQty += entry.raData[r].markedQty || 0;
                uptoPrevWgt += parseFloat(entry.raData[r].totalMarkedWgt || 0);
                if ((entry.raData[r].markedQty || 0) > 0 || parseFloat(entry.raData[r].totalMarkedWgt || 0) > 0) {
                  uptoPrevRaNos.push(r);
                }
              }
            }
            const fabRa = entry.raData[raNo] || {};
            presentQty = fabRa.markedQty || 0;
            presentWgt = fabRa.totalMarkedWgt || 0;
            if (presentQty > 0 || presentWgt > 0) presentRaNos.push(raNo);
          }
          const raNoStr = [...uptoPrevRaNos, ...presentRaNos].length > 0
            ? [...uptoPrevRaNos, ...presentRaNos].sort((a, b) => parseInt(a.replace("RA.", "")) - parseInt(b.replace("RA.", ""))).join(", ")
            : "-";

          fabPerDesc[desc] = {
            uptoPreviousQty: uptoPrevQty,
            uptoPreviousTotalWgt: (uptoPrevWgt / 1000).toFixed(3),
            presentQty: presentQty,
            presentTotalWgt: (presentWgt / 1000).toFixed(3),
            cumulativeQty: uptoPrevQty + presentQty,
            cumulativeTotalWgt: ((uptoPrevWgt + presentWgt) / 1000).toFixed(3),
            fabRaNo: raNoStr
          };
        });

        const erecPerDesc = {};
        erectionDescs.forEach(desc => {
          const grouped = erectionGroupedByDesc[desc] || {};
          const entry = grouped[key] || grouped[`unknown_${markNo}`] || { raData: {} };

          let uptoPrevQty = 0, uptoPrevWgt = 0;
          let presentQty = 0, presentWgt = 0;
          let uptoPrevRaNos = [];
          let presentRaNos = [];

          if (raNo === "RA.01") {
            const erecRa = entry.raData[raNo] || {};
            presentQty = erecRa.markQty || 0;
            presentWgt = erecRa.totalMarkWeight || 0;
            if (presentQty > 0 || presentWgt > 0) presentRaNos.push(raNo);
          } else {
            for (const r in entry.raData) {
              const raNum = parseInt(r.replace("RA.", ""));
              if (raNum < raNumber) {
                uptoPrevQty += entry.raData[r].markQty || 0;
                uptoPrevWgt += entry.raData[r].totalMarkWeight || 0;
                if ((entry.raData[r].markQty || 0) > 0 || entry.raData[r].totalMarkWeight > 0) {
                  uptoPrevRaNos.push(r);
                }
              }
            }
            const erecRa = entry.raData[raNo] || {};
            presentQty = erecRa.markQty || 0;
            presentWgt = erecRa.totalMarkWeight || 0;
            if (presentQty > 0 || presentWgt > 0) presentRaNos.push(raNo);
          }
          const raNoStr = [...uptoPrevRaNos, ...presentRaNos].length > 0
            ? [...uptoPrevRaNos, ...presentRaNos].sort((a, b) => parseInt(a.replace("RA.", "")) - parseInt(b.replace("RA.", ""))).join(", ")
            : "-";

          erecPerDesc[desc] = {
            uptoPreviousQty: uptoPrevQty,
            uptoPreviousTotalWgt: (uptoPrevWgt / 1000).toFixed(3),
            presentQty: presentQty,
            presentTotalWgt: (presentWgt / 1000).toFixed(3),
            cumulativeQty: uptoPrevQty + presentQty,
            cumulativeTotalWgt: ((uptoPrevWgt + presentWgt) / 1000).toFixed(3),
            erecRaNo: raNoStr
          };
        });

        const erecEntries = Object.values(erectionGrouped).filter(e => `${e.drawingNo}_${e.markNo}` === key);
        const presentErec = erecEntries.find(e => e.raNo === raNo);
        const prevErec = erecEntries.filter(e => parseInt(e.raNo.replace("RA.", "")) < raNumber);
        const erecPresentQty = presentErec ? presentErec.markQty : 0;
        const erecPresentWgt = presentErec ? presentErec.totalMarkWeight : 0;
        let erecUptoPrevQty = 0, erecUptoPrevWgt = 0;
        let erecUptoPrevRaNos = [];
        let erecPresentRaNos = [];
        prevErec.forEach(e => {
          erecUptoPrevQty += e.markQty;
          erecUptoPrevWgt += e.totalMarkWeight;
          if (e.markQty > 0 || e.totalMarkWeight > 0) erecUptoPrevRaNos.push(e.raNo);
        });
        if (erecPresentQty > 0 || erecPresentWgt > 0) erecPresentRaNos.push(raNo);
        const erectionRaNoStr = [...erecUptoPrevRaNos, ...erecPresentRaNos].length > 0
          ? [...erecUptoPrevRaNos, ...erecPresentRaNos].sort((a, b) => parseInt(a.replace("RA.", "")) - parseInt(b.replace("RA.", ""))).join(", ")
          : "-";

        const alignEntries = Object.values(alignmentGrouped).filter(e => `${e.drawingNo}_${e.markNo}` === key);
        const presentAlign = alignEntries.find(e => e.raNo === raNo);
        const prevAlign = alignEntries.filter(e => parseInt(e.raNo.replace("RA.", "")) < raNumber);
        const alignPresentQty = presentAlign ? presentAlign.markQty : 0;
        const alignPresentWgt = presentAlign ? presentAlign.totalMarkWeight : 0;
        let alignUptoPrevQty = 0, alignUptoPrevWgt = 0;
        let alignUptoPrevRaNos = [];
        let alignPresentRaNos = [];
        prevAlign.forEach(e => {
          alignUptoPrevQty += e.markQty;
          alignUptoPrevWgt += e.totalMarkWeight;
          if (e.markQty > 0 || e.totalMarkWeight > 0) alignUptoPrevRaNos.push(e.raNo);
        });
        if (alignPresentQty > 0 || alignPresentWgt > 0) alignPresentRaNos.push(raNo);
        const alignmentRaNoStr = [...alignUptoPrevRaNos, ...alignPresentRaNos].length > 0
          ? [...alignUptoPrevRaNos, ...alignPresentRaNos].sort((a, b) => parseInt(a.replace("RA.", "")) - parseInt(b.replace("RA.", ""))).join(", ")
          : "-";

        const paintEntries = Object.values(paintingGrouped).filter(e => `${e.drawingNo}_${e.markNo}` === key);
        const presentPaint = paintEntries.find(e => e.raNo === raNo);
        const prevPaint = paintEntries.filter(e => parseInt(e.raNo.replace("RA.", "")) < raNumber);
        const paintPresentQty = presentPaint ? presentPaint.markQty : 0;
        const paintPresentWgt = presentPaint ? presentPaint.totalMarkWeight : 0;
        let paintUptoPrevQty = 0, paintUptoPrevWgt = 0;
        let paintUptoPrevRaNos = [];
        let paintPresentRaNos = [];
        prevPaint.forEach(e => {
          paintUptoPrevQty += e.markQty;
          paintUptoPrevWgt += e.totalMarkWeight;
          if (e.markQty > 0 || e.totalMarkWeight > 0) paintUptoPrevRaNos.push(e.raNo);
        });
        if (paintPresentQty > 0 || paintPresentWgt > 0) paintPresentRaNos.push(raNo);
        const paintingRaNoStr = [...paintUptoPrevRaNos, ...paintPresentRaNos].length > 0
          ? [...paintUptoPrevRaNos, ...paintPresentRaNos].sort((a, b) => parseInt(a.replace("RA.", "")) - parseInt(b.replace("RA.", ""))).join(", ")
          : "-";

        const prefabEntries = Object.values(prefabGrouped).filter(e => `${e.drawingNo}_${e.markNo}` === key);
        const presentPrefab = prefabEntries.find(e => e.raNo === raNo);
        const prevPrefab = prefabEntries.filter(e => parseInt(e.raNo.replace("RA.", "")) < raNumber);
        const prefabPresentQty = presentPrefab ? presentPrefab.markQty : 0;
        const prefabPresentWgt = presentPrefab ? presentPrefab.totalMarkWeight : 0;
        let prefabUptoPrevQty = 0, prefabUptoPrevWgt = 0;
        let prefabUptoPrevRaNos = [];
        let prefabPresentRaNos = [];
        prevPrefab.forEach(e => {
          prefabUptoPrevQty += e.markQty;
          prefabUptoPrevWgt += e.totalMarkWeight;
          if (e.markQty > 0 || e.totalMarkWeight > 0) prefabUptoPrevRaNos.push(e.raNo);
        });
        if (prefabPresentQty > 0 || prefabPresentWgt > 0) prefabPresentRaNos.push(raNo);
        const prefabRaNoStr = [...prefabUptoPrevRaNos, ...prefabPresentRaNos].length > 0
          ? [...prefabUptoPrevRaNos, ...prefabPresentRaNos].sort((a, b) => parseInt(a.replace("RA.", "")) - parseInt(b.replace("RA.", ""))).join(", ")
          : "-";

        const alignGroupedByDesc = {};
        const alignmentDescs = selectedServiceDesc.filter(desc => (serviceDescDataModuleMap[desc] || "").toLowerCase() === "alignment");
        alignmentDescs.forEach(desc => {
          const lineIdsForDesc = Array.from(serviceToLineIds[desc] || []);
          const filteredAlignmentData = alignmentGroupedData.filter(entry => 
            entry.parent_line_id != null && lineIdsForDesc.includes(entry.parent_line_id)
          );

          alignGroupedByDesc[desc] = filteredAlignmentData.reduce((acc, entry) => {
            const markNo = entry.mark_no || "-";
            const raNo = entry.ra_no || "-";
            const key = `unknown_${markNo}`;

            if (!acc[key]) acc[key] = { drawingNo: "unknown", markNo, raData: {} };
            if (!acc[key].raData[raNo]) {
              acc[key].raData[raNo] = {
                markQty: 0,
                totalMarkWeight: 0,
              };
            }
            acc[key].raData[raNo].markQty += parseFloat(entry.mark_qty || 0);
            acc[key].raData[raNo].totalMarkWeight += parseFloat(entry.total_mark_weight || 0);
            return acc;
          }, {});
        });

        const alignPerDesc = {};
        alignmentDescs.forEach(desc => {
          const grouped = alignGroupedByDesc[desc] || {};
          const entry = grouped[key] || grouped[`unknown_${markNo}`] || { raData: {} };

          let uptoPrevQty = 0, uptoPrevWgt = 0;
          let presentQty = 0, presentWgt = 0;
          let uptoPrevRaNos = [];
          let presentRaNos = [];

          if (raNo === "RA.01") {
            const alignRa = entry.raData[raNo] || {};
            presentQty = alignRa.markQty || 0;
            presentWgt = alignRa.totalMarkWeight || 0;
            if (presentQty > 0 || presentWgt > 0) presentRaNos.push(raNo);
          } else {
            for (const r in entry.raData) {
              const raNum = parseInt(r.replace("RA.", ""));
              if (raNum < raNumber) {
                uptoPrevQty += entry.raData[r].markQty || 0;
                uptoPrevWgt += entry.raData[r].totalMarkWeight || 0;
                if ((entry.raData[r].markQty || 0) > 0 || entry.raData[r].totalMarkWeight > 0) {
                  uptoPrevRaNos.push(r);
                }
              }
            }
            const alignRa = entry.raData[raNo] || {};
            presentQty = alignRa.markQty || 0;
            presentWgt = alignRa.totalMarkWeight || 0;
            if (presentQty > 0 || presentWgt > 0) presentRaNos.push(raNo);
          }
          const raNoStr = [...uptoPrevRaNos, ...presentRaNos].length > 0
            ? [...uptoPrevRaNos, ...presentRaNos].sort((a, b) => parseInt(a.replace("RA.", "")) - parseInt(b.replace("RA.", ""))).join(", ")
            : "-";

          alignPerDesc[desc] = {
            uptoPreviousQty: uptoPrevQty,
            uptoPreviousTotalWgt: (uptoPrevWgt / 1000).toFixed(3),
            presentQty: presentQty,
            presentTotalWgt: (presentWgt / 1000).toFixed(3),
            cumulativeQty: uptoPrevQty + presentQty,
            cumulativeTotalWgt: ((uptoPrevWgt + presentWgt) / 1000).toFixed(3),
            alignRaNo: raNoStr
          };
        });

        const paintGroupedByDesc = {};
        const paintingDescs = selectedServiceDesc.filter(desc => (serviceDescDataModuleMap[desc] || "").toLowerCase() === "painting");
        paintingDescs.forEach(desc => {
          const lineIdsForDesc = Array.from(serviceToLineIds[desc] || []);
          const filteredPaintingData = paintingGroupedData.filter(entry => 
            entry.parent_line_id != null && lineIdsForDesc.includes(entry.parent_line_id)
          );

          paintGroupedByDesc[desc] = filteredPaintingData.reduce((acc, entry) => {
            const markNo = entry.mark_no || "-";
            const raNo = entry.ra_no || "-";
            const key = `unknown_${markNo}`;

            if (!acc[key]) acc[key] = { drawingNo: "unknown", markNo, raData: {} };
            if (!acc[key].raData[raNo]) {
              acc[key].raData[raNo] = {
                markQty: 0,
                totalMarkWeight: 0,
              };
            }
            acc[key].raData[raNo].markQty += parseFloat(entry.mark_qty || 0);
            acc[key].raData[raNo].totalMarkWeight += parseFloat(entry.total_mark_weight || 0);
            return acc;
          }, {});
        });

        const paintPerDesc = {};
        paintingDescs.forEach(desc => {
          const grouped = paintGroupedByDesc[desc] || {};
          const entry = grouped[key] || grouped[`unknown_${markNo}`] || { raData: {} };

          let uptoPrevQty = 0, uptoPrevWgt = 0;
          let presentQty = 0, presentWgt = 0;
          let uptoPrevRaNos = [];
          let presentRaNos = [];

          if (raNo === "RA.01") {
            const paintRa = entry.raData[raNo] || {};
            presentQty = paintRa.markQty || 0;
            presentWgt = paintRa.totalMarkWeight || 0;
            if (presentQty > 0 || presentWgt > 0) presentRaNos.push(raNo);
          } else {
            for (const r in entry.raData) {
              const raNum = parseInt(r.replace("RA.", ""));
              if (raNum < raNumber) {
                uptoPrevQty += entry.raData[r].markQty || 0;
                uptoPrevWgt += entry.raData[r].totalMarkWeight || 0;
                if ((entry.raData[r].markQty || 0) > 0 || entry.raData[r].totalMarkWeight > 0) {
                  uptoPrevRaNos.push(r);
                }
              }
            }
            const paintRa = entry.raData[raNo] || {};
            presentQty = paintRa.markQty || 0;
            presentWgt = paintRa.totalMarkWeight || 0;
            if (presentQty > 0 || presentWgt > 0) presentRaNos.push(raNo);
          }
          const raNoStr = [...uptoPrevRaNos, ...presentRaNos].length > 0
            ? [...uptoPrevRaNos, ...presentRaNos].sort((a, b) => parseInt(a.replace("RA.", "")) - parseInt(b.replace("RA.", ""))).join(", ")
            : "-";

          paintPerDesc[desc] = {
            uptoPreviousQty: uptoPrevQty,
            uptoPreviousTotalWgt: (uptoPrevWgt / 1000).toFixed(3),
            presentQty: presentQty,
            presentTotalWgt: (presentWgt / 1000).toFixed(3),
            cumulativeQty: uptoPrevQty + presentQty,
            cumulativeTotalWgt: ((uptoPrevWgt + presentWgt) / 1000).toFixed(3),
            paintRaNo: raNoStr
          };
        });

        const rowData = {
          sNo: index++,
          drawingNo,
          markNo,
          itemWeight: sourceItemWeight,
          uptoPreviousQty: fabUptoPrevQty,
          uptoPreviousTotalWgt: (fabUptoPrevWgt / 1000).toFixed(3),
          presentQty: fabPresentQty,
          presentTotalWgt: (fabPresentWgt / 1000).toFixed(3),
          cumulativeQty: fabUptoPrevQty + fabPresentQty,
          cumulativeTotalWgt: ((fabUptoPrevWgt + fabPresentWgt) / 1000).toFixed(3),

          erectionUptoPreviousQty: erecUptoPrevQty,
          erectionUptoPreviousTotalWgt: (erecUptoPrevWgt / 1000).toFixed(3),
          erectionPresentQty: erecPresentQty,
          erectionPresentTotalWgt: (erecPresentWgt / 1000).toFixed(3),
          erectionCumulativeQty: erecUptoPrevQty + erecPresentQty,
          erectionCumulativeTotalWgt: ((erecUptoPrevWgt + erecPresentWgt) / 1000).toFixed(3),

          alignmentUptoPreviousQty: alignUptoPrevQty,
          alignmentUptoPreviousTotalWgt: (alignUptoPrevWgt / 1000).toFixed(3),
          alignmentPresentQty: alignPresentQty,
          alignmentPresentTotalWgt: (alignPresentWgt / 1000).toFixed(3),
          alignmentCumulativeQty: alignUptoPrevQty + alignPresentQty,
          alignmentCumulativeTotalWgt: ((alignUptoPrevWgt + alignPresentWgt) / 1000).toFixed(3),

          paintingUptoPreviousQty: paintUptoPrevQty,
          paintingUptoPreviousTotalWgt: (paintUptoPrevWgt / 1000).toFixed(3),
          paintingPresentQty: paintPresentQty,
          paintingPresentTotalWgt: (paintPresentWgt / 1000).toFixed(3),
          paintingCumulativeQty: paintUptoPrevQty + paintPresentQty,
          paintingCumulativeTotalWgt: ((paintUptoPrevWgt + paintPresentWgt) / 1000).toFixed(3),

          prefabUptoPreviousQty: prefabUptoPrevQty,
          prefabUptoPreviousTotalWgt: (prefabUptoPrevWgt / 1000).toFixed(3),
          prefabPresentQty: prefabPresentQty,
          prefabPresentTotalWgt: (prefabPresentWgt / 1000).toFixed(3),
          prefabCumulativeQty: prefabUptoPrevQty + prefabPresentQty,
          prefabCumulativeTotalWgt: ((prefabUptoPrevWgt + prefabPresentWgt) / 1000).toFixed(3),

          fabRaNo: fabRaNoStr,
          erectionRaNo: erectionRaNoStr,
          alignmentRaNo: alignmentRaNoStr,
          paintingRaNo: paintingRaNoStr,
          prefabRaNo: prefabRaNoStr,

          fabPerDesc,
          erecPerDesc,
          alignPerDesc,
          paintPerDesc,
        };

        finalData.push(rowData);
      }

      let perServiceTotals = {};   

      finalData.forEach(row => {
        if (row.fabPerDesc) {
          Object.keys(row.fabPerDesc).forEach(desc => {
            if (!perServiceTotals[desc]) {
              perServiceTotals[desc] = {
                uptoPreviousQty: 0,
                uptoPreviousTotalWgt: 0,
                presentQty: 0,
                presentTotalWgt: 0,
                cumulativeQty: 0,
                cumulativeTotalWgt: 0,
              };
            }
            const d = row.fabPerDesc[desc];
            perServiceTotals[desc].uptoPreviousQty += d.uptoPreviousQty || 0;
            perServiceTotals[desc].uptoPreviousTotalWgt += parseFloat(d.uptoPreviousTotalWgt || 0);
            perServiceTotals[desc].presentQty += d.presentQty || 0;
            perServiceTotals[desc].presentTotalWgt += parseFloat(d.presentTotalWgt || 0);
            perServiceTotals[desc].cumulativeQty += d.cumulativeQty || 0;
            perServiceTotals[desc].cumulativeTotalWgt += parseFloat(d.cumulativeTotalWgt || 0);
          });
        }

        if (row.erecPerDesc) {
          Object.keys(row.erecPerDesc).forEach(desc => {
            if (!perServiceTotals[desc]) {
              perServiceTotals[desc] = {
                uptoPreviousQty: 0,
                uptoPreviousTotalWgt: 0,
                presentQty: 0,
                presentTotalWgt: 0,
                cumulativeQty: 0,
                cumulativeTotalWgt: 0,
              };
            }
            const d = row.erecPerDesc[desc];
            perServiceTotals[desc].uptoPreviousQty += d.uptoPreviousQty || 0;
            perServiceTotals[desc].uptoPreviousTotalWgt += parseFloat(d.uptoPreviousTotalWgt || 0);
            perServiceTotals[desc].presentQty += d.presentQty || 0;
            perServiceTotals[desc].presentTotalWgt += parseFloat(d.presentTotalWgt || 0);
            perServiceTotals[desc].cumulativeQty += d.cumulativeQty || 0;
            perServiceTotals[desc].cumulativeTotalWgt += parseFloat(d.cumulativeTotalWgt || 0);
          });
        }

        if (row.alignPerDesc) {
          Object.keys(row.alignPerDesc).forEach(desc => {
            if (!perServiceTotals[desc]) {
              perServiceTotals[desc] = {
                uptoPreviousQty: 0,
                uptoPreviousTotalWgt: 0,
                presentQty: 0,
                presentTotalWgt: 0,
                cumulativeQty: 0,
                cumulativeTotalWgt: 0,
              };
            }
            const d = row.alignPerDesc[desc];
            perServiceTotals[desc].uptoPreviousQty += d.uptoPreviousQty || 0;
            perServiceTotals[desc].uptoPreviousTotalWgt += parseFloat(d.uptoPreviousTotalWgt || 0);
            perServiceTotals[desc].presentQty += d.presentQty || 0;
            perServiceTotals[desc].presentTotalWgt += parseFloat(d.presentTotalWgt || 0);
            perServiceTotals[desc].cumulativeQty += d.cumulativeQty || 0;
            perServiceTotals[desc].cumulativeTotalWgt += parseFloat(d.cumulativeTotalWgt || 0);
          });
        }

        if (row.paintPerDesc) {
          Object.keys(row.paintPerDesc).forEach(desc => {
            if (!perServiceTotals[desc]) {
              perServiceTotals[desc] = {
                uptoPreviousQty: 0,
                uptoPreviousTotalWgt: 0,
                presentQty: 0,
                presentTotalWgt: 0,
                cumulativeQty: 0,
                cumulativeTotalWgt: 0,
              };
            }
            const d = row.paintPerDesc[desc];
            perServiceTotals[desc].uptoPreviousQty += d.uptoPreviousQty || 0;
            perServiceTotals[desc].uptoPreviousTotalWgt += parseFloat(d.uptoPreviousTotalWgt || 0);
            perServiceTotals[desc].presentQty += d.presentQty || 0;
            perServiceTotals[desc].presentTotalWgt += parseFloat(d.presentTotalWgt || 0);
            perServiceTotals[desc].cumulativeQty += d.cumulativeQty || 0;
            perServiceTotals[desc].cumulativeTotalWgt += parseFloat(d.cumulativeTotalWgt || 0);
          });
        }
      });

      Object.keys(perServiceTotals).forEach(desc => {
        const t = perServiceTotals[desc];
        t.uptoPreviousTotalWgt = Number(t.uptoPreviousTotalWgt.toFixed(3));
        t.presentTotalWgt = Number(t.presentTotalWgt.toFixed(3));
        t.cumulativeTotalWgt = Number(t.cumulativeTotalWgt.toFixed(3));
      });

      setBillingData(finalData);
      setBillingTotals(perServiceTotals);
     
    } catch (error) {
      console.error("Error in processBillingReportsData:", error);
      toast.error("Error processing data: " + (error.response?.data?.message || error.message));
      setBillingData([]);
    } finally {
      setTableLoading(false);
    }
  };

  return null;
};

export default ApiHandler;