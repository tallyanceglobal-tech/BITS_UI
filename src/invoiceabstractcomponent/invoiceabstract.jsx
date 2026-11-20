import { useState, useEffect } from "react";
import { FaSearch, FaEye, FaSave, FaDownload } from "react-icons/fa";
import { ArrowLeft } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import "../invoiceabstractcomponent/designinvoiceabstract.css";
import RestrictedRoles from "../restrictedrolescomponent/restrictedrolescode";
import { IoMdArrowDropdown } from "react-icons/io";
import api from "../config/apiinstance";
import API_NATURAL from "../config/api";

const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`;
const ERECTION_API = `${API_BASE_URL}/erection-production/report/erection-data`;
const ALIGNMENT_API = `${API_BASE_URL}/alignment-production/report/data`;

const formatDate = (date) => {
  const options = { day: "2-digit", month: "short", year: "numeric" };
  return new Date(date).toLocaleDateString("en-GB", options).replace(/ /g, "-");
};

const InvoiceAbstract = ({ onBack }) => {
  const [showPreview, setShowPreview] = useState(false);
  const [showDownloadPopup, setShowDownloadPopup] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState("");
  const [downloadFileName, setDownloadFileName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const [plantLocations, setPlantLocations] = useState([]);
  const [filteredPlantLocations, setFilteredPlantLocations] = useState([]);
  const [selectedPlantLocation, setSelectedPlantLocation] = useState("");
  const [plantLocationSearch, setPlantLocationSearch] = useState("");
  const [showPlantLocationDropdown, setShowPlantLocationDropdown] = useState(false);

  const [workOrders, setWorkOrders] = useState([]);
  const [filteredWorkOrders, setFilteredWorkOrders] = useState([]);
  const [selectedWorkOrder, setSelectedWorkOrder] = useState("");
  const [workOrderSearch, setWorkOrderSearch] = useState("");
  const [showWorkOrderDropdown, setShowWorkOrderDropdown] = useState(false);

  const [raNumbers, setRaNumbers] = useState([]);
  const [filteredRaNumbers, setFilteredRaNumbers] = useState([]);
  const [selectedRaNo, setSelectedRaNo] = useState("");
  const [raNoSearch, setRaNoSearch] = useState("");
  const [showRaNoDropdown, setShowRaNoDropdown] = useState(false);

  const [abstractData, setAbstractData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const [invoiceDetails, setInvoiceDetails] = useState({
    invoiceNumber: "",
    invoiceDate: "",
    serviceFromDate: "",
    serviceToDate: "",
    placeOfServiceRendered: ""
  });

  const [preparedBy, setPreparedBy] = useState({ name: "", desig: "" });
  const [checkedBy, setCheckedBy] = useState({ name: "", desig: "" });
  const [approvedBy, setApprovedBy] = useState({ name: "", desig: "" });
  const [contractorSign, setContractorSign] = useState("");

  const currentDate = formatDate(new Date());

  useEffect(() => {
    const fetchPlantLocations = async () => {
      try {
        let res = await api.get(`${API_BASE_URL}/getDistinctPlantLocationsAsClients/details`);
        if (!res.data || res.status === 404) {
          res = await api.get(`${API_BASE_URL}/getWorkOrdersByPlantLocation/details?plantLocation=ALL`);
        }
        const locations = Array.isArray(res.data)
          ? [...new Set(res.data.map(i => i.plantLocation || i).filter(Boolean))].sort()
          : [];
        setPlantLocations(locations);
        setFilteredPlantLocations(locations);
      } catch (err) {
        toast.error("Failed to load plant locations");
      }
    };
    fetchPlantLocations();
  }, []);

  useEffect(() => {
    setFilteredPlantLocations(
      plantLocations.filter(loc =>
        loc.toLowerCase().includes(plantLocationSearch.toLowerCase())
      )
    );
  }, [plantLocationSearch, plantLocations]);

  useEffect(() => {
    if (!selectedPlantLocation) {
      setWorkOrders([]);
      setFilteredWorkOrders([]);
      setSelectedWorkOrder("");
      return;
    }

    const fetchWorkOrders = async () => {
      try {
        const res = await api.get(
          `${API_BASE_URL}/getWorkOrdersByPlantLocation/details?plantLocation=${encodeURIComponent(selectedPlantLocation)}`
        );
        const woList = Array.isArray(res.data)
          ? res.data.map(item => (typeof item === "string" ? item : item.workOrder)).filter(Boolean)
          : [];
        const unique = [...new Set(woList)].sort();
        setWorkOrders(unique);
        setFilteredWorkOrders(unique);
      } catch (err) {
        setWorkOrders([]);
        toast.error("Failed to load work orders");
      }
    };
    fetchWorkOrders();
  }, [selectedPlantLocation]);

  useEffect(() => {
    setFilteredWorkOrders(
      workOrders.filter(wo =>
        wo.toLowerCase().includes(workOrderSearch.toLowerCase())
      )
    );
  }, [workOrderSearch, workOrders]);

  useEffect(() => {
    if (!selectedWorkOrder) {
      setRaNumbers([]);
      setFilteredRaNumbers([]);
      setSelectedRaNo("");
      return;
    }

    // Each source is isolated in its own try/catch so one missing/failing endpoint
    // (getPostFabricatedModuleGroupedByServiceDesc does not exist on the backend)
    // can't wipe out RA numbers that other sources already fetched successfully.
    const fetchRaNumbers = async () => {
      let fabRa = [];
      try {
        const fabRes = await api.get(`${API_BASE_URL}/getDistinctRaNoByWorkOrder/details?workOrder=${encodeURIComponent(selectedWorkOrder)}`);
        fabRa = fabRes.data?.data || [];
      } catch (err) {
        console.error("Error fetching fabrication RA numbers:", err);
      }

      let erecRa = [];
      try {
        const erecRes = await api.get(`${API_BASE_URL}/erection-production/getErectionGroupedByServiceDesc/details`, { params: { workOrder: selectedWorkOrder } });
        erecRa = (erecRes.data?.data || []).map(i => i.ra_no).filter(Boolean);
      } catch (err) {
        console.error("Error fetching erection RA numbers:", err);
      }

      let alignRa = [];
      try {
        const alignRes = await api.get(`${API_BASE_URL}/alignment-production/getAlignmentGroupedByServiceDesc/details`, { params: { workOrder: selectedWorkOrder } });
        alignRa = (alignRes.data?.data || []).map(i => i.ra_no).filter(Boolean);
      } catch (err) {
        console.error("Error fetching alignment RA numbers:", err);
      }

      let paintRa = [];
      try {
        const paintRes = await api.get(`${API_BASE_URL}/painting-production/getPaintingGroupedByServiceDesc/details`, { params: { workOrder: selectedWorkOrder } });
        paintRa = (paintRes.data?.data || []).map(i => i.ra_no).filter(Boolean);
      } catch (err) {
        console.error("Error fetching painting RA numbers:", err);
      }

      let prefabRa = [];
      try {
        const prefabRes = await api.get(`${API_BASE_URL}/getPostFabricatedModuleGroupedByServiceDesc/details`, { params: { workOrder: selectedWorkOrder } });
        prefabRa = (prefabRes.data?.data || []).map(i => i.ra_no).filter(Boolean);
      } catch (err) {
        console.error("Error fetching pre-fabricated RA numbers:", err);
      }

      const combined = [...new Set([...fabRa, ...erecRa, ...alignRa, ...paintRa, ...prefabRa])].sort();
      if (combined.length === 0) {
        toast.warn("RA numbers loaded partially");
      }
      setRaNumbers(combined);
      setFilteredRaNumbers(combined);
    };
    fetchRaNumbers();
  }, [selectedWorkOrder]);

  useEffect(() => {
    setFilteredRaNumbers(
      raNumbers.filter(ra =>
        ra.toLowerCase().includes(raNoSearch.toLowerCase())
      )
    );
  }, [raNoSearch, raNumbers]);

  const handleSearch = async () => {
    if (!selectedPlantLocation || !selectedWorkOrder || !selectedRaNo) {
      toast.error("Select Plant, Work Order & RA No");
      return;
    }
    setLoading(true);

    try {
      const encodedWorkOrder = btoa(selectedWorkOrder);
      const workOrderResponse = await api.get(`${API_BASE_URL}/getworkorder/base64/${encodedWorkOrder}`);
      const fetchedOrderId = workOrderResponse.data.orderId;
      setOrderId(fetchedOrderId);

      try {
        const invRes = await api.get(`${API_BASE_URL}/invoice-billing/get-invoice-by-order-id-and-ra-no_abstract`, {
          params: { orderId: fetchedOrderId, raNo: selectedRaNo },
          timeout: 10000
        });

        if (invRes.data.found) {
          setInvoiceDetails({
            invoiceNumber: invRes.data.invoiceNumber,
            invoiceDate: invRes.data.invoiceDate,
            serviceFromDate: invRes.data.serviceFromDate,
            serviceToDate: invRes.data.serviceToDate,
            placeOfServiceRendered: invRes.data.placeOfServiceRendered || "-"
          });
        } else {
          setInvoiceDetails({
            invoiceNumber: "Not Generated",
            invoiceDate: "-",
            serviceFromDate: "-",
            serviceToDate: "-",
            placeOfServiceRendered: "-"
          });
        }
      } catch {
        setInvoiceDetails({
          invoiceNumber: "Not Generated",
          invoiceDate: "-",
          serviceFromDate: "-",
          serviceToDate: "-",
          placeOfServiceRendered: "-"
        });
      }

      const invoiceResponse = await api.get(`${API_BASE_URL}/getInvoiceData/details?orderId=${fetchedOrderId}`);
      const baseLines = invoiceResponse.data;

      const prevFabMap = {};
      const presFabMap = {};
      const prevErecMap = {};
      const presErecMap = {};
      const prevAlignMap = {};
      const presAlignMap = {};
      const prevPaintMap = {};
      const presPaintMap = {};
      const prevPrefabMap = {};
      const presPrefabMap = {};

      const raIndex = raNumbers.indexOf(selectedRaNo);
      const prevRaNos = raNumbers.slice(0, raIndex);

      // Previous RAs
      for (const ra of prevRaNos) {
        try {
          const fabRes = await api.get(`${API_BASE_URL}/getFabricationGroupedByServiceDesc/details`, {
            params: { workOrder: selectedWorkOrder, raNos: ra }
          });
          if (fabRes.data && Array.isArray(fabRes.data.data)) {
            fabRes.data.data.forEach(item => {
              const lineId = item.line_id || item.parent_line_id;
              if (lineId) prevFabMap[lineId] = (prevFabMap[lineId] || 0) + (parseFloat(item.total_marked_wgt) || 0);
            });
          }
        } catch {}

        try {
          const erecRes = await api.get(`${API_BASE_URL}/erection-production/getErectionGroupedByServiceDesc/details`, {
            params: { workOrder: selectedWorkOrder, raNos: ra }
          });
          if (erecRes.data && Array.isArray(erecRes.data.data)) {
            erecRes.data.data.forEach(item => {
              const lineId = item.line_id || item.parent_line_id;
              if (lineId) prevErecMap[lineId] = (prevErecMap[lineId] || 0) + (parseFloat(item.total_mark_weight) || 0);
            });
          }
        } catch {}

        try {
          const alignRes = await api.get(`${API_BASE_URL}/alignment-production/getAlignmentGroupedByServiceDesc/details`, {
            params: { workOrder: selectedWorkOrder, raNos: ra }
          });
          if (alignRes.data && Array.isArray(alignRes.data.data)) {
            alignRes.data.data.forEach(item => {
              const lineId = item.line_id || item.parent_line_id;
              if (lineId) prevAlignMap[lineId] = (prevAlignMap[lineId] || 0) + (parseFloat(item.total_mark_weight) || 0);
            });
          }
        } catch {}

        try {
          const paintRes = await api.get(`${API_BASE_URL}/painting-production/getPaintingGroupedByServiceDesc/details`, {
            params: { workOrder: selectedWorkOrder, raNos: ra }
          });
          if (paintRes.data && Array.isArray(paintRes.data.data)) {
            paintRes.data.data.forEach(item => {
              const lineId = item.line_id || item.parent_line_id;
              if (lineId) prevPaintMap[lineId] = (prevPaintMap[lineId] || 0) + (parseFloat(item.total_mark_weight) || 0);
            });
          }
        } catch {}

        try {
          const prefabRes = await api.get(`${API_BASE_URL}/getPostFabricatedModuleGroupedByServiceDesc/details`, {
            params: { workOrder: selectedWorkOrder, raNos: ra }
          });
          if (prefabRes.data && Array.isArray(prefabRes.data.data)) {
            prefabRes.data.data.forEach(item => {
              const lineId = item.line_id || item.parent_line_id;
              if (lineId) prevPrefabMap[lineId] = (prevPrefabMap[lineId] || 0) + (parseFloat(item.total_mark_weight) || 0);
            });
          }
        } catch {}
      }

      // Present RA (selected)
      try {
        const fabRes = await api.get(`${API_BASE_URL}/getFabricationGroupedByServiceDesc/details`, {
          params: { workOrder: selectedWorkOrder, raNos: selectedRaNo }
        });
        if (fabRes.data && Array.isArray(fabRes.data.data)) {
          fabRes.data.data.forEach(item => {
            const lineId = item.line_id || item.parent_line_id;
            if (lineId) presFabMap[lineId] = (presFabMap[lineId] || 0) + (parseFloat(item.total_marked_wgt) || 0);
          });
        }
      } catch {}

      try {
        const erecRes = await api.get(`${API_BASE_URL}/erection-production/getErectionGroupedByServiceDesc/details`, {
          params: { workOrder: selectedWorkOrder, raNos: selectedRaNo }
        });
        if (erecRes.data && Array.isArray(erecRes.data.data)) {
          erecRes.data.data.forEach(item => {
            const lineId = item.line_id || item.parent_line_id;
            if (lineId) presErecMap[lineId] = (presErecMap[lineId] || 0) + (parseFloat(item.total_mark_weight) || 0);
          });
        }
      } catch {}

      try {
        const alignRes = await api.get(`${API_BASE_URL}/alignment-production/getAlignmentGroupedByServiceDesc/details`, {
          params: { workOrder: selectedWorkOrder, raNos: selectedRaNo }
        });
        if (alignRes.data && Array.isArray(alignRes.data.data)) {
          alignRes.data.data.forEach(item => {
            const lineId = item.line_id || item.parent_line_id;
            if (lineId) presAlignMap[lineId] = (presAlignMap[lineId] || 0) + (parseFloat(item.total_mark_weight) || 0);
          });
        }
      } catch {}

      try {
        const paintRes = await api.get(`${API_BASE_URL}/painting-production/getPaintingGroupedByServiceDesc/details`, {
          params: { workOrder: selectedWorkOrder, raNos: selectedRaNo }
        });
        if (paintRes.data && Array.isArray(paintRes.data.data)) {
          paintRes.data.data.forEach(item => {
            const lineId = item.line_id || item.parent_line_id;
            if (lineId) presPaintMap[lineId] = (presPaintMap[lineId] || 0) + (parseFloat(item.total_mark_weight) || 0);
          });
        }
      } catch {}

      try {
        const prefabRes = await api.get(`${API_BASE_URL}/getPostFabricatedModuleGroupedByServiceDesc/details`, {
          params: { workOrder: selectedWorkOrder, raNos: selectedRaNo }
        });
        if (prefabRes.data && Array.isArray(prefabRes.data.data)) {
          prefabRes.data.data.forEach(item => {
            const lineId = item.line_id || item.parent_line_id;
            if (lineId) presPrefabMap[lineId] = (presPrefabMap[lineId] || 0) + (parseFloat(item.total_mark_weight) || 0);
          });
        }
      } catch {}

      const updatedData = baseLines.map((item) => {
        let qtyUptoPrev = 0, qtyPresent = 0;
        const rate = parseFloat(item.unitPrice) || 0;
        const module = (item.dataModule || "").toLowerCase().trim();

        const fabModules = ["fabrication", "meterfab", "inchmeterfab", "sqmmeterfab", "cubicmeterfab", "nosfabrication", "eachfabrication"];

        if (fabModules.includes(module)) {
          qtyUptoPrev = (prevFabMap[item.lineId] || 0) / 1000;
          qtyPresent = (presFabMap[item.lineId] || 0) / 1000;
        } else if (module === "erection") {
          qtyUptoPrev = (prevErecMap[item.lineId] || 0) / 1000;
          qtyPresent = (presErecMap[item.lineId] || 0) / 1000;
        } else if (module === "alignment") {
          qtyUptoPrev = (prevAlignMap[item.lineId] || 0) / 1000;
          qtyPresent = (presAlignMap[item.lineId] || 0) / 1000;
        } else if (module === "painting") {
          qtyUptoPrev = (prevPaintMap[item.lineId] || 0) / 1000;
          qtyPresent = (presPaintMap[item.lineId] || 0) / 1000;
        } else if (module === "prefabricatederection") {
          qtyUptoPrev = (prevPrefabMap[item.lineId] || 0) / 1000;
          qtyPresent = (presPrefabMap[item.lineId] || 0) / 1000;
        }

        const amtPrev = qtyUptoPrev * rate;
        const amtPresent = qtyPresent * rate;
        const cumQty = qtyUptoPrev + qtyPresent;
        const cumAmt = cumQty * rate;

        return {
          slNo: item.serNo || "-",
          code: item.serviceCode || "-",
          description: item.serviceDesc || "No Description",
          uom: item.uom || "MT",
          totalQty: parseFloat(item.qty) || 0,
          rate: rate.toLocaleString("en-IN"),
          qtyUptoPrev: qtyUptoPrev.toFixed(3),
          amtPrev: amtPrev.toLocaleString("en-IN", { minimumFractionDigits: 2 }),
          qtyPresent: qtyPresent.toFixed(3),
          amtPresent: amtPresent.toLocaleString("en-IN", { minimumFractionDigits: 2 }),
          cumQty: cumQty.toFixed(3),
          cumAmt: cumAmt.toLocaleString("en-IN", { minimumFractionDigits: 2 }),
        };
      });

      setAbstractData(updatedData);
      toast.success(`RA ${selectedRaNo} Loaded!`);
    } catch (err) {
      console.error("Search error:", err);
      toast.error("Failed to load data");
      setAbstractData([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateSubtotal = (type) => {
    if (type === "prev") return abstractData.reduce((s, r) => s + (parseFloat(r.amtPrev.replace(/,/g, "") || 0)), 0);
    if (type === "present") return abstractData.reduce((s, r) => s + (parseFloat(r.amtPresent.replace(/,/g, "") || 0)), 0);
    if (type === "cum") return abstractData.reduce((s, r) => s + (parseFloat(r.cumAmt.replace(/,/g, "") || 0)), 0);
    return 0;
  };

  const cgst = (amt) => amt * 0.09;
  const sgst = (amt) => amt * 0.09;
  const totalWithTax = (amt) => amt + cgst(amt) + sgst(amt);

  const prevSub = calculateSubtotal("prev");
  const presSub = calculateSubtotal("present");
  const cumSub = calculateSubtotal("cum");
  const prevTotal = totalWithTax(prevSub);
  const presTotal = totalWithTax(presSub);
  const cumTotal = totalWithTax(cumSub);

  const numberToWords = (num) => {
    const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
    const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
    const scale = ["", "Thousand", "Lakh", "Crore"];
    const convert = (n) => {
      if (n < 20) return ones[n];
      if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
      if (n < 1000) return ones[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " + convert(n % 100) : "");
      for (let i = 0; i < scale.length; i++) {
        const size = Math.pow(1000, i + 1);
        if (n < size) return convert(Math.floor(n / (size / 1000))) + " " + scale[i] + (n % (size / 1000) ? " " + convert(n % (size / 1000)) : "");
      }
      return "";
    };
    return convert(Math.round(num)) + " Rupees Only";
  };

  const generateInvoiceHTML = () => {
    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8"/><style>
  body{font-family:Arial,Helvetica,sans-serif;margin:0;padding:20px;background:white;color:#000;font-size:12px;line-height:1.5;}
  .header{text-align:center;border-bottom:3px solid #3b82f6;padding-bottom:20px;margin-bottom:20px;}
  .title{font-size:28px;font-weight:800;color:#1e40af;margin:0;}
  .subtitle{font-size:16px;color:#6366f1;font-weight:600;margin:8px 0;}
  .compact-heading{font-size:14px;font-weight:bold;color:#1e40af;text-align:center;margin:15px 0;}
  table{width:100%;border-collapse:collapse;margin:20px 0;font-size:11px;}
  th{background:#1e40af;color:white;padding:10px;text-align:center;border:1px solid #475569;font-weight:600;font-size:10px;}
  td{padding:8px;border:1px solid #e5e7eb;text-align:center;font-size:10px;}
  tbody tr:nth-child(even){background:#f9fafb;}
  .highlight{background:#fef3c7 !important;font-weight:bold;}
  .total{background:#1e40af;color:white;font-weight:bold;}
  .summary{margin:20px 0;padding:20px;background:#f0f9ff;border-radius:12px;border:2px solid #3b82f6;font-size:14px;}
  .summary div{margin:10px 0;font-weight:600;display:flex;justify-content:space-between;}
  .words{font-style:italic;color:#6b7280;margin-top:15px;font-size:13px;text-align:right;}
  .signature{margin:50px 0 20px;display:grid;grid-template-columns:repeat(4,1fr);gap:25px;padding:25px;background:#f9fafb;border:2px dashed #cbd5e1;border-radius:12px;}
  .sig-box{background:white;padding:20px;border-radius:12px;box-shadow:0 4px 12px rgba(0,0,0,0.1);text-align:center;}
  .sig-box strong{display:block;margin-bottom:15px;color:#1e40af;font-size:16px;font-weight:700;}
  .sig-text{font-size:14px;color:#1f2937;margin:8px 0;font-weight:600;}
  .sig-line{border-bottom:3px solid #333;margin:20px 0;height:40px;}
  .seal{border:3px dashed #94a3b8;padding:30px;border-radius:12px;background:#fff;}
</style></head><body>
  <div class="header">
    <h1 class="title">INVOICE ABSTRACT</h1>
    <p class="subtitle">Bellary Infotech Solutions</p>
  </div>

  <div class="compact-heading">
    WORK ORDER: <strong>${selectedWorkOrder}</strong> &nbsp;&nbsp; DATE: <strong>${currentDate}</strong> &nbsp;&nbsp; 
    RA BILL NO: <strong>${selectedRaNo} & Final Abstract</strong>
  </div>

  <table>
    <thead>
      <tr><th>SL.NO</th><th>Description</th><th>UOM</th><th>Total</th><th>Rate</th>
      <th colspan="2">Previous Bill</th><th colspan="2">Present Billl</th><th colspan="2">Cumulative</th></tr>
      <tr><th></th><th></th><th></th><th></th><th></th><th>Qty</th><th>Amt</th><th>Qty</th><th>Amt</th><th>Qty</th><th>Amt</th></tr>
    </thead>
    <tbody>
      ${abstractData.map(r => `
        <tr>
          <td>${r.slNo}</td>
          <td style="text-align:left;">(${r.code}) ${r.description}</td>
          <td>${r.uom}</td>
          <td>${r.totalQty.toFixed(3)}</td>
          <td>${r.rate}</td>
          <td>${r.qtyUptoPrev}</td><td>${r.amtPrev}</td>
          <td class="highlight">${r.qtyPresent}</td><td class="highlight">${r.amtPresent}</td>
          <td>${r.cumQty}</td><td>${r.cumAmt}</td>
        </tr>`).join("")}
      <tr class="total"><td colspan="5">SUBTOTAL</td><td colspan="2">${prevSub.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td><td colspan="2">${presSub.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td><td colspan="2">${cumSub.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td></tr>
      <tr><td colspan="5">CGST 9%</td><td colspan="2">${cgst(prevSub).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td><td colspan="2">${cgst(presSub).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td><td colspan="2">${cgst(cumSub).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td></tr>
      <tr><td colspan="5">SGST 9%</td><td colspan="2">${sgst(prevSub).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td><td colspan="2">${sgst(presSub).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td><td colspan="2">${sgst(cumSub).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td></tr>
      <tr class="total"><td colspan="5">TOTAL</td><td colspan="2">${prevTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td><td colspan="2">${presTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td><td colspan="2">${cumTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td></tr>
    </tbody>
  </table>

  <div class="summary">
    <div><strong>1. GROSS AMOUNT UPTO DATE:</strong> <span>RS ${cumTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span></div>
    <div><strong>2. DEDUCT PREVIOUS BILL:</strong> <span>RS ${prevTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span></div>
    <div><strong>3. Present BillL AMOUNT:</strong> <span>RS ${presTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span></div>
    <div class="words">Rupees: ${numberToWords(presTotal)}</div>
  </div>

  <div class="signature">
    <div class="sig-box">
      <strong>Prepared by:</strong>
      <div class="sig-text">${preparedBy.name || ""}</div>
      <div class="sig-text">${preparedBy.desig || ""}</div>
      <div class="sig-line"></div><small>Signature & Date</small>
    </div>
    <div class="sig-box">
      <strong>Bill checked:</strong>
      <div class="sig-text">${checkedBy.name || ""}</div>
      <div class="sig-text">${checkedBy.desig || ""}</div>
      <div class="sig-line"></div><small>Signature & Date</small>
    </div>
    <div class="sig-box">
      <strong>Approved By:</strong>
      <div class="sig-text">${approvedBy.name || ""}</div>
      <div class="sig-text">${approvedBy.desig || ""}</div>
      <div class="sig-line"></div><small>Signature & Date</small>
    </div>
    <div class="sig-box">
      <strong>Contractor's Signature</strong>
      <div class="seal">
        <div class="sig-text">${contractorSign || ""}</div>
        <div class="sig-line" style="height:60px;"></div>
        <small>Signature & Date (with seal)</small>
      </div>
    </div>
  </div>
</body></html>`;
  };

  const generatePDFBlob = async () => {
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = generateInvoiceHTML();
    tempDiv.style.position = "absolute";
    tempDiv.style.left = "-9999px";
    tempDiv.style.width = "1200px";
    document.body.appendChild(tempDiv);
    await new Promise(r => setTimeout(r, 500));

    const canvas = await html2canvas(tempDiv, {
      scale: 1.5,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
      width: 1200
    });
    document.body.removeChild(tempDiv);

    const imgData = canvas.toDataURL("image/jpeg", 0.8);
    const pdf = new jsPDF("p", "mm", "a4");
    const pdfW = pdf.internal.pageSize.getWidth();
    const pdfH = pdf.internal.pageSize.getHeight() - 20;
    const imgW = pdfW - 20;
    const imgH = (canvas.height * imgW) / canvas.width;

    let heightLeft = imgH, pos = 10;
    pdf.addImage(imgData, "JPEG", 10, pos, imgW, imgH);
    heightLeft -= pdfH;
    while (heightLeft > 0) {
      pos = heightLeft - imgH;
      pdf.addPage();
      pdf.addImage(imgData, "JPEG", 10, pos, imgW, imgH);
      heightLeft -= pdfH;
    }

    return pdf.output('blob');
  };

  const generateAndSavePDF = async () => {
    if (!abstractData.length || !orderId) {
      toast.error("No data to save");
      return;
    }

    setIsSaving(true);
    toast.info("Generating & saving abstract...");

    try {
      const pdfBlob = await generatePDFBlob();

      const reader = new FileReader();
      reader.onload = async () => {
        const base64data = reader.result;
        try {
          const res = await api.post(`${API_BASE_URL}/invoice-billing/submit-abstract`, {
            orderId,
            workOrder: selectedWorkOrder,
            raNo: selectedRaNo,
            pdfBase64: base64data
          });

          if (res.data.success) {
            toast.success("Abstract saved!");

            setTimeout(() => {
              const url = `${API_BASE_URL}/invoice-billing/download-abstract?orderId=${orderId}&raNo=${selectedRaNo}&t=${Date.now()}`;
              setDownloadUrl(url);
              setDownloadFileName(res.data.fileName);
              setShowDownloadPopup(true);
              setIsSaving(false);
            }, 1000);
          } else {
            toast.error(res.data.message);
            setIsSaving(false);
          }
        } catch (err) {
          toast.error("Server error");
          setIsSaving(false);
        }
      };
      reader.readAsDataURL(pdfBlob);
    } catch (err) {
      toast.error("PDF generation failed");
      setIsSaving(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!abstractData.length) {
      toast.error("No data to download");
      return;
    }

    setIsDownloading(true);
    try {
      const pdfBlob = await generatePDFBlob();
      const url = window.URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${selectedWorkOrder}_RA_${selectedRaNo}_Abstract_${formatDate(new Date()).replace(/-/g, "")}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success("Abstract PDF downloaded!");
    } catch (err) {
      toast.error("Download failed");
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownloadFromPopup = () => {
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = downloadFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setShowDownloadPopup(false);
  };

  const handlePreview = () => setShowPreview(true);

  return (
    <div className="abstract-container">
      <button onClick={onBack} className="back-btn">
        <ArrowLeft size={18} /> Back
      </button>

      <div className="top-banner">
        <div className="banner-content">
          <h1>Invoice Abstract generation by Bellary Infotech Solutions</h1>
          <p>Search and generate your invoice below</p>
        </div>
        <div className="banner-buttons">
          <button className="banner-btn preview" onClick={handlePreview} disabled={!abstractData.length}>
            <FaEye /> Preview Invoice
          </button>
         <RestrictedRoles>
            <button className="banner-btn download" onClick={handleDownloadPDF} disabled={!abstractData.length || isDownloading}>
              {isDownloading ? "Downloading..." : <><FaDownload /> Download PDF</>}
            </button>
          </RestrictedRoles>
        </div>
      </div>

      <div className="content">
        <div className="search-card">
          <h3>Search RA Abstract</h3>
          <div className="search-grid" style={{ gridTemplateColumns: "1fr 1fr 1fr auto" }}>
            <div className="field">
              <label>Client Name</label>
              <div className="select-box" onClick={() => setShowPlantLocationDropdown(!showPlantLocationDropdown)}>
                <span>{selectedPlantLocation || "Select Plant"}</span>
                <span className="arrow"><IoMdArrowDropdown/></span>
              </div>
              {showPlantLocationDropdown && (
                <div className="dropdown">
                  <input
                    type="text"
                    placeholder="Search plant..."
                    value={plantLocationSearch}
                    onChange={(e) => setPlantLocationSearch(e.target.value)}
                    autoFocus
                  />
                  <div className="options">
                    {filteredPlantLocations.map((loc) => (
                      <div
                        key={loc}
                        className="option"
                        onClick={() => {
                          setSelectedPlantLocation(loc);
                          setShowPlantLocationDropdown(false);
                          setPlantLocationSearch("");
                          setSelectedWorkOrder("");
                          setSelectedRaNo("");
                        }}
                      >
                        {loc}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="field">
              <label>Work Order</label>
              <div className="select-box" onClick={() => setShowWorkOrderDropdown(!showWorkOrderDropdown)}>
                <span>{selectedWorkOrder || "Select Work Order"}</span>
                <span className="arrow"><IoMdArrowDropdown/></span>
              </div>
              {showWorkOrderDropdown && (
                <div className="dropdown">
                  <input type="text" placeholder="Search..." value={workOrderSearch} onChange={(e) => setWorkOrderSearch(e.target.value)} autoFocus />
                  <div className="options">
                    {filteredWorkOrders.map((wo) => (
                      <div key={wo} className="option" onClick={() => { setSelectedWorkOrder(wo); setShowWorkOrderDropdown(false); setWorkOrderSearch(""); }}>
                        {wo}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="field">
              <label>RA Number</label>
              <div className="select-box" onClick={() => setShowRaNoDropdown(!showRaNoDropdown)}>
                <span>{selectedRaNo || "Select RA No"}</span>
                <span className="arrow"><IoMdArrowDropdown/></span>
              </div>
              {showRaNoDropdown && (
                <div className="dropdown">
                  <input type="text" placeholder="Search RA..." value={raNoSearch} onChange={(e) => setRaNoSearch(e.target.value)} autoFocus />
                  <div className="options">
                    {filteredRaNumbers.map((ra) => (
                      <div key={ra} className="option" onClick={() => { setSelectedRaNo(ra); setShowRaNoDropdown(false); setRaNoSearch(""); }}>
                        {ra}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="field">
              <label>&nbsp;</label>
              <button onClick={handleSearch} disabled={loading} className="search-btn">
                {loading ? "Loading..." : <><FaSearch /> Search</>}
              </button>
            </div>
          </div>
        </div>

        {selectedWorkOrder && selectedRaNo && (
          <>
            <div className="info-bar">
              <span><strong>Work Order:</strong> {selectedWorkOrder}</span>
              <span><strong>RA Bill No:</strong> {selectedRaNo}</span>
            </div>

            <div className="invoice-details-card" style={{ background: "#f8f9fa", border: "1px solid #dee2e6", borderRadius: "8px", padding: "16px", margin: "16px 0" }}>
              <h4 style={{ margin: "0 0 12px 0", color: "#495057", fontSize: "16px" }}>Saved Invoice Details</h4>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "10px", fontSize: "14px" }}>
                <div><strong>Invoice No:</strong> {invoiceDetails.invoiceNumber}</div>
                <div><strong>Date:</strong> {invoiceDetails.invoiceDate}</div>
                <div><strong>From:</strong> {invoiceDetails.serviceFromDate}</div>
                <div><strong>To:</strong> {invoiceDetails.serviceToDate}</div>
                <div style={{ gridColumn: "1 / -1" }}><strong>Place:</strong> {invoiceDetails.placeOfServiceRendered}</div>
              </div>
            </div>
          </>
        )}

        {abstractData.length > 0 && (
          <>
            <div className="table-wrapper">
              <table className="abstract-table">
                <thead>
                  <tr><th>SL.NO</th><th>Description</th><th>UOM</th><th>Total</th><th>Rate</th>
                  <th colSpan="2">Previous Bill</th><th colSpan="2">Present Billl</th><th colSpan="2">Cumulative</th></tr>
                  <tr><th></th><th></th><th></th><th></th><th></th><th>Qty</th><th>Amt</th><th>Qty</th><th>Amt</th><th>Qty</th><th>Amt</th></tr>
                </thead>
                <tbody>
                  {abstractData.map((row, idx) => (
                    <tr key={idx}>
                      <td>{row.slNo}</td>
                      <td className="desc">({row.code}) {row.description}</td>
                      <td>{row.uom}</td>
                      <td>{row.totalQty.toFixed(3)}</td>
                      <td>{row.rate}</td>
                      <td>{row.qtyUptoPrev}</td><td>{row.amtPrev}</td>
                      <td className="highlight">{row.qtyPresent}</td><td className="highlight">{row.amtPresent}</td>
                      <td>{row.cumQty}</td><td>{row.cumAmt}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="subtotal">
                    <td colSpan="5">SUB TOTAL</td>
                    <td colSpan="2">{prevSub.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                    <td colSpan="2">{presSub.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                    <td colSpan="2">{cumSub.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                  </tr>
                  <tr>
                    <td colSpan="5">CGST @ 9%</td>
                    <td colSpan="2">{cgst(prevSub).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                    <td colSpan="2">{cgst(presSub).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                    <td colSpan="2">{cgst(cumSub).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                  </tr>
                  <tr>
                    <td colSpan="5">SGST @ 9%</td>
                    <td colSpan="2">{sgst(prevSub).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                    <td colSpan="2">{sgst(presSub).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                    <td colSpan="2">{sgst(cumSub).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                  </tr>
                  <tr className="total">
                    <td colSpan="5">TOTAL</td>
                    <td colSpan="2">{prevTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                    <td colSpan="2">{presTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                    <td colSpan="2">{cumTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="summary">
              <div><strong>1. GROSS AMOUNT UPTO DATE:</strong> <span>RS {cumTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span></div>
              <div><strong>2. DEDUCT PREVIOUS BILL:</strong> <span>RS {prevTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span></div>
              <div><strong>3. Present BillL AMOUNT:</strong> <span>RS {presTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span></div>
              <div className="words">Rupees in words: {numberToWords(presTotal)}</div>
            </div>

            <div className="signature-block">
              <div className="sig-col">
                <strong>Prepared by:</strong>
                <div className="sig-display">{preparedBy.name}</div>
                <div className="sig-display">{preparedBy.desig}</div>
                <div className="sig-line"></div>
                <small>Signature & Date</small>
              </div>
              <div className="sig-col">
                <strong>Bill checked:</strong>
                <div className="sig-display">{checkedBy.name}</div>
                <div className="sig-display">{checkedBy.desig}</div>
                <div className="sig-line"></div>
                <small>Signature & Date</small>
              </div>
              <div className="sig-col">
                <strong>Approved By:</strong>
                <div className="sig-display">{approvedBy.name}</div>
                <div className="sig-display">{approvedBy.desig}</div>
                <div className="sig-line"></div>
                <small>Signature & Date</small>
              </div>
              <div className="sig-col">
                <strong>Contractor's Signature</strong>
                <div className="seal-box">
                  <div className="sig-display">{contractorSign}</div>
                  <div className="sig-line" style={{ height: "60px" }}></div>
                  <small>Signature & Date (with seal)</small>
                </div>
              </div>
            </div>

            <div style={{ marginTop: "30px", padding: "20px", background: "#f0f9ff", borderRadius: "12px", display: showPreview ? "none" : "block" }}>
              <h4 style={{ color: "#1e40af", marginBottom: "15px" }}>Edit Signatures (Will Show in PDF)</h4>
              <div className="signature-block">
                <div className="sig-col">
                  <input type="text" placeholder="Name" value={preparedBy.name} onChange={(e) => setPreparedBy({ ...preparedBy, name: e.target.value })} />
                  <input type="text" placeholder="Designation" value={preparedBy.desig} onChange={(e) => setPreparedBy({ ...preparedBy, desig: e.target.value })} />
                </div>
                <div className="sig-col">
                  <input type="text" placeholder="Name" value={checkedBy.name} onChange={(e) => setCheckedBy({ ...checkedBy, name: e.target.value })} />
                  <input type="text" placeholder="Designation" value={checkedBy.desig} onChange={(e) => setCheckedBy({ ...checkedBy, desig: e.target.value })} />
                </div>
                <div className="sig-col">
                  <input type="text" placeholder="Name" value={approvedBy.name} onChange={(e) => setApprovedBy({ ...approvedBy, name: e.target.value })} />
                  <input type="text" placeholder="Designation" value={approvedBy.desig} onChange={(e) => setApprovedBy({ ...approvedBy, desig: e.target.value })} />
                </div>
                <div className="sig-col">
                  <input type="text" placeholder="Sign & Date" value={contractorSign} onChange={(e) => setContractorSign(e.target.value)} />
                </div>
              </div>
            </div>
          </>
        )}

        {showPreview && (
          <div className="invoice-pdf-lition-modal">
            <div className="invoice-pdf-lition-content">
              <div className="invoice-pdf-lition-header">
                <button onClick={() => setShowPreview(false)} className="invoice-pdf-lition-close">
                  ×
                </button>
              </div>
              <div className="invoice-pdf-lition-body" dangerouslySetInnerHTML={{ __html: generateInvoiceHTML() }} />
            </div>
          </div>
        )}

        {showDownloadPopup && (
          <div className="modal-overlay" style={{ zIndex: 10000 }}>
            <div className="modal" style={{ maxWidth: "400px", textAlign: "center", background: "#fff", borderRadius: "8px", padding: "20px" }}>
              <h3 style={{ color: "#1e40af" }}>Abstract Saved!</h3>
              <p>PDF stored successfully.</p>
              <button
                onClick={handleDownloadFromPopup}
                style={{
                  padding: "10px 20px",
                  background: "#1e40af",
                  color: "#fff",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  margin: "0 auto"
                }}
              >
                <FaDownload /> Download PDF
              </button>
            </div>
          </div>
        )}

        <ToastContainer />
      </div>
    </div>
  );
};

export default InvoiceAbstract;