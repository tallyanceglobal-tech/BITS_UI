import { useState, useEffect } from "react";
import { FaFileInvoice, FaTimes, FaSearch, FaEye } from "react-icons/fa";
import { ArrowLeft } from "lucide-react";
import { MdOutlineFileDownload } from "react-icons/md";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../InvoiceComponent/Invoice.css";
import "../InvoiceComponent/InvoiceSeparatInline.css";
import LetterHead from "../InvoiceComponent/LetterHead";
import InvoiceContent from "../InvoiceComponent/InvoiceContent";
import PreviewModal from "../InvoiceComponent/PreviewModal";
import { generateInvoicePDFContentWithLetterhead } from "../InvoiceComponent/TemplateMain";
import html2pdf from "html2pdf.js";
import RestrictedRoles from "../restrictedrolescomponent/restrictedrolescode";
import { IoMdArrowDropdown } from "react-icons/io";
import api from "../config/apiinstance";
import API_NATURAL from "../config/api";

const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`;
const VENDOR_API_BASE_URL = `${API_NATURAL.MAIN_API}/api/vendor-profile`;
const INVOICE_BILLING_API = `${API_NATURAL.MAIN_API}/api/V2.0/invoice-billing`;

const Invoice = ({ onBack }) => {
  const [workOrders, setWorkOrders] = useState([]);
  const [filteredWorkOrders, setFilteredWorkOrders] = useState([]);
  const [selectedWorkOrder, setSelectedWorkOrder] = useState("");
  const [selectedRaNo, setSelectedRaNo] = useState("");
  const [workOrderSearch, setWorkOrderSearch] = useState("");
  const [showWorkOrderDropdown, setShowWorkOrderDropdown] = useState(false);
  const [invoiceData, setInvoiceData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split("T")[0]);
  const [invoiceDetails, setInvoiceDetails] = useState(null);
  const [serviceFromDate, setServiceFromDate] = useState("");
  const [serviceToDate, setServiceToDate] = useState("");
  const [placeOfServiceRendered, setPlaceOfServiceRendered] = useState("");
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [customerDetails, setCustomerDetails] = useState(null);
  const [workOrderDetails, setWorkOrderDetails] = useState(null);
  const [vendorDetails, setVendorDetails] = useState(null);
  const [residenceTelephone, setResidenceTelephone] = useState("");
  const [officeTelephone, setOfficeTelephone] = useState("");
  const [raNumbers, setRaNumbers] = useState([]);
  const [filteredRaNumbers, setFilteredRaNumbers] = useState([]);
  const [raNoSearch, setRaNoSearch] = useState("");
  const [showRaNoDropdown, setShowRaNoDropdown] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [preparedBy, setPreparedBy] = useState("");
  const [checkedBy, setCheckedBy] = useState("");
  const [showInvoiceInLetterhead, setShowInvoiceInLetterhead] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [savedInvoiceId, setSavedInvoiceId] = useState(null);
  const [showDownloadPopup, setShowDownloadPopup] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const [plantLocations, setPlantLocations] = useState([]);
  const [filteredPlantLocations, setFilteredPlantLocations] = useState([]);
  const [selectedPlantLocation, setSelectedPlantLocation] = useState("");
  const [plantLocationSearch, setPlantLocationSearch] = useState("");
  const [showPlantLocationDropdown, setShowPlantLocationDropdown] = useState(false);

  useEffect(() => {
    const fetchPlantLocations = async () => {
      try {
        const response = await api.get(`${API_BASE_URL}/getDistinctPlantLocationsAsClients/details`);
        const locations = response.data || [];
        setPlantLocations(locations);
        setFilteredPlantLocations(locations);
      } catch (error) {
        console.error("Error fetching plant locations:", error);
        toast.error("Failed to load client names");
      }
    };
    fetchPlantLocations();
    fetchCustomers();
    fetchLatestVendorProfile();
  }, []);

  useEffect(() => {
    if (plantLocationSearch) {
      const filtered = plantLocations.filter(loc =>
        loc.toLowerCase().includes(plantLocationSearch.toLowerCase())
      );
      setFilteredPlantLocations(filtered);
    } else {
      setFilteredPlantLocations(plantLocations);
    }
  }, [plantLocationSearch, plantLocations]);

  useEffect(() => {
    if (!selectedPlantLocation) {
      setWorkOrders([]);
      setFilteredWorkOrders([]);
      setSelectedWorkOrder("");
      setSelectedRaNo("");
      setInvoiceData([]);
      setInvoiceDetails(null);
      return;
    }
    const fetchWorkOrdersByPlant = async () => {
      try {
        const response = await api.get(
          `${API_BASE_URL}/getWorkOrdersByPlantLocation/details?plantLocation=${encodeURIComponent(selectedPlantLocation)}`
        );
        const woList = response.data || [];
        setWorkOrders(woList);
        setFilteredWorkOrders(woList);
      } catch (error) {
        console.error("Error fetching work orders for plant:", error);
        toast.error("Failed to load work orders for selected client");
        setWorkOrders([]);
        setFilteredWorkOrders([]);
      }
    };
    fetchWorkOrdersByPlant();
  }, [selectedPlantLocation]);

  const fetchCustomers = async () => {
    try {
      const response = await api.get(`${API_BASE_URL}/getAllCustomers/details`);
      setCustomers(response.data);
      setFilteredCustomers(response.data);
    } catch (error) {
      console.error("Error fetching customers:", error);
    }
  };

  const fetchLatestVendorProfile = async () => {
    try {
      const response = await api.get(`${VENDOR_API_BASE_URL}/latest`);
      if (response.data) setVendorDetails(response.data);
    } catch (error) {
      console.error("Error fetching vendor profile:", error);
    }
  };

  useEffect(() => {
    if (selectedWorkOrder) fetchRaNumbersForWorkOrder();
    else {
      setRaNumbers([]);
      setFilteredRaNumbers([]);
      setSelectedRaNo("");
    }
  }, [selectedWorkOrder]);

  const fetchRaNumbersForWorkOrder = async () => {
    if (!selectedWorkOrder) return;

    // Each source is now isolated in its own try/catch (matching the pattern already
    // used in handleSearch for these same five endpoints). Previously all six calls
    // shared one try block, so a single failing/missing source (getPostFabricatedModuleGroupedByServiceDesc
    // does not exist on the backend) threw and the outer catch wiped setRaNumbers([])/
    // setFilteredRaNumbers([]) even when the other sources had already succeeded.
    try {
      const encodedWO = btoa(selectedWorkOrder);
      await api.get(`${API_BASE_URL}/getworkorder/base64/${encodedWO}`);
    } catch (error) {
      console.error("Error fetching work order by base64:", error);
    }

    let fabRaList = [];
    try {
      const fabResponse = await api.get(
        `${API_BASE_URL}/getDistinctRaNoByWorkOrder/details?workOrder=${encodeURIComponent(selectedWorkOrder)}`
      );
      fabRaList = fabResponse.data?.data || [];
    } catch (error) {
      console.error("Error fetching fabrication RA numbers:", error);
    }

    let erecRaList = [];
    try {
      const erecResponse = await api.get(`${API_BASE_URL}/erection-production/getErectionGroupedByServiceDesc/details`, {
        params: { workOrder: selectedWorkOrder },
      });
      erecRaList = (erecResponse.data?.data || []).map(item => item.ra_no).filter(Boolean);
    } catch (error) {
      console.error("Error fetching erection RA numbers:", error);
    }

    let alignRaList = [];
    try {
      const alignResponse = await api.get(`${API_BASE_URL}/alignment-production/getAlignmentGroupedByServiceDesc/details`, {
        params: { workOrder: selectedWorkOrder },
      });
      alignRaList = (alignResponse.data?.data || []).map(item => item.ra_no).filter(Boolean);
    } catch (error) {
      console.error("Error fetching alignment RA numbers:", error);
    }

    let paintRaList = [];
    try {
      const paintResponse = await api.get(`${API_BASE_URL}/painting-production/getPaintingGroupedByServiceDesc/details`, {
        params: { workOrder: selectedWorkOrder },
      });
      paintRaList = (paintResponse.data?.data || []).map(item => item.ra_no).filter(Boolean);
    } catch (error) {
      console.error("Error fetching painting RA numbers:", error);
    }

    let prefabRaList = [];
    try {
      const prefabResponse = await api.get(`${API_BASE_URL}/getPostFabricatedModuleGroupedByServiceDesc/details`, {
        params: { workOrder: selectedWorkOrder },
      });
      prefabRaList = (prefabResponse.data?.data || []).map(item => item.ra_no).filter(Boolean);
    } catch (error) {
      console.error("Error fetching pre-fabricated RA numbers:", error);
    }

    const combinedRa = [...new Set([...fabRaList, ...erecRaList, ...alignRaList, ...paintRaList, ...prefabRaList])].sort();

    if (combinedRa.length === 0) {
      toast.warn("RA numbers loaded partially");
    }

    setRaNumbers(combinedRa);
    setFilteredRaNumbers(combinedRa);
  };

  const formatVendorAddress = vendor => {
    if (!vendor) return "";
    const parts = [vendor.street, vendor.area, vendor.villagePost, vendor.mandalTq, vendor.district, vendor.state, vendor.pinCode]
      .filter(Boolean);
    return parts.join(", ");
  };

  const fetchWorkOrderAndCustomerDetails = async (workOrder, customerId) => {
    try {
      const response = await api.get(`${API_BASE_URL}/getWorkOrderWithCustomer/details`, {
        params: { workOrder: encodeURIComponent(workOrder), customerId },
      });
      if (response.data) {
        setWorkOrderDetails(response.data);
        const cust = response.data.customerDetails;
        if (cust) {
          const orig = customers.find(c => c.id === customerId);
          setCustomerDetails({
            ...cust,
            gstin: cust.gstin || orig?.gstin,
            pan: cust.pan || orig?.pan,
            ledgerName: cust.ledgerName || orig?.ledgerName,
          });
        }
      }
    } catch (error) {
      console.error("Error fetching work order & customer:", error);
    }
  };

  const handleSearch = async () => {
    if (!selectedPlantLocation) return toast.error("Please select a Client Name");
    if (!selectedWorkOrder) return toast.error("Please select a work order");
    if (!selectedRaNo) return toast.error("Please select an RA number");

    setLoading(true);
    try {
      const encodedWO = btoa(selectedWorkOrder);
      const woRes = await api.get(`${API_BASE_URL}/getworkorder/base64/${encodedWO}`);
      const fetchedOrderId = woRes.data.orderId;
      setOrderId(fetchedOrderId);

      const invoiceRes = await api.get(`${API_BASE_URL}/getInvoiceData/details?orderId=${fetchedOrderId}`);
      let baseInvoiceData = invoiceRes.data;

      let fabricationMap = {};
      try {
        const fabRes = await api.get(`${API_BASE_URL}/getFabricationGroupedByServiceDesc/details`, {
          params: {
            workOrder: selectedWorkOrder,
            raNos: selectedRaNo,
          },
        });

        if (fabRes.data && Array.isArray(fabRes.data.data)) {
          fabRes.data.data.forEach(item => {
            const lineId = item.line_id || item.parent_line_id;
            if (lineId) {
              fabricationMap[lineId] = (fabricationMap[lineId] || 0) + (parseFloat(item.total_marked_wgt) || 0);
            }
          });
        }
      } catch (e) {}

      let erectionMap = {};
      try {
        const erecRes = await api.get(`${API_BASE_URL}/erection-production/getErectionGroupedByServiceDesc/details`, {
          params: {
            workOrder: selectedWorkOrder,
            raNos: selectedRaNo,
          },
        });

        if (erecRes.data && Array.isArray(erecRes.data.data)) {
          erecRes.data.data.forEach(item => {
            const lineId = item.line_id || item.parent_line_id;
            if (lineId) {
              erectionMap[lineId] = (erectionMap[lineId] || 0) + (parseFloat(item.total_mark_weight) || 0);
            }
          });
        }
      } catch (e) {}

      let alignmentMap = {};
      try {
        const alignRes = await api.get(`${API_BASE_URL}/alignment-production/getAlignmentGroupedByServiceDesc/details`, {
          params: {
            workOrder: selectedWorkOrder,
            raNos: selectedRaNo,
          },
        });

        if (alignRes.data && Array.isArray(alignRes.data.data)) {
          alignRes.data.data.forEach(item => {
            const lineId = item.line_id || item.parent_line_id;
            if (lineId) {
              alignmentMap[lineId] = (alignmentMap[lineId] || 0) + (parseFloat(item.total_mark_weight) || 0);
            }
          });
        }
      } catch (e) {}

      let paintingMap = {};
      try {
        const paintRes = await api.get(`${API_BASE_URL}/painting-production/getPaintingGroupedByServiceDesc/details`, {
          params: {
            workOrder: selectedWorkOrder,
            raNos: selectedRaNo,
          },
        });

        if (paintRes.data && Array.isArray(paintRes.data.data)) {
          paintRes.data.data.forEach(item => {
            const lineId = item.line_id || item.parent_line_id;
            if (lineId) {
              paintingMap[lineId] = (paintingMap[lineId] || 0) + (parseFloat(item.total_mark_weight) || 0);
            }
          });
        }
      } catch (e) {}

      let prefabricatedErectionMap = {};
      try {
        const prefabRes = await api.get(`${API_BASE_URL}/getPostFabricatedModuleGroupedByServiceDesc/details`, {
          params: {
            workOrder: selectedWorkOrder,
            raNos: selectedRaNo,
          },
        });

        if (prefabRes.data && Array.isArray(prefabRes.data.data)) {
          prefabRes.data.data.forEach(item => {
            const lineId = item.line_id || item.parent_line_id;
            if (lineId) {
              prefabricatedErectionMap[lineId] = (prefabricatedErectionMap[lineId] || 0) + (parseFloat(item.total_mark_weight) || 0);
            }
          });
        }
      } catch (e) {}

      const updatedInvoiceData = baseInvoiceData.map(item => {
        let actualQty = 0;
        const module = (item.dataModule || "").toLowerCase().trim();

        const fabModules = ["fabrication"];

        if (fabModules.includes(module)) {
          actualQty = fabricationMap[item.lineId] || 0;
        } else if (module === "erection") {
          actualQty = erectionMap[item.lineId] || 0;
        } else if (module === "alignment") {
          actualQty = alignmentMap[item.lineId] || 0;
        } else if (module === "painting") {
          actualQty = paintingMap[item.lineId] || 0;
        } else if (module === "prefabricatederection") {
          actualQty = prefabricatedErectionMap[item.lineId] || 0;
        } else {
          actualQty = parseFloat(item.qty) || 0;
        }

        const displayedQty = actualQty / 1000;
        const totalPrice = displayedQty * (parseFloat(item.unitPrice) || 0);

        return {
          ...item,
          qty: displayedQty.toFixed(3),
          totalPrice: parseFloat(totalPrice.toFixed(3)),
          actualQty,
        };
      });

      setInvoiceData(updatedInvoiceData);

      if (selectedCustomer) {
        const cust = customers.find(c => c.ledgerName === selectedCustomer);
        if (cust) await fetchWorkOrderAndCustomerDetails(selectedWorkOrder, cust.id);
      }
    } catch (error) {
      console.error("Search error:", error);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleInvoiceClick = () => setShowInvoiceModal(true);

  const handleInvoiceSubmit = () => {
    if (!invoiceNumber || !serviceFromDate || !serviceToDate) {
      toast.error("Fill all invoice fields");
      return;
    }
    const cust = customers.find(c => c.ledgerName === selectedCustomer);
    setInvoiceDetails({
      invoiceNumber,
      invoiceDate,
      serviceFromDate,
      serviceToDate,
      placeOfServiceRendered,
      workOrder: selectedWorkOrder,
      raNo: selectedRaNo,
      customer: selectedCustomer,
      customerDetails: customerDetails || cust,
      workOrderDetails,
    });
    setShowInvoiceModal(false);
    setInvoiceNumber("");
    setServiceFromDate("");
    setServiceToDate("");
    setPlaceOfServiceRendered("");
  };

  const numberToWords = num => {
    if (num === 0) return "Zero Rupees Only";
    const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
    const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
    const convertHundreds = n => {
      let str = "";
      if (n > 99) { str += ones[Math.floor(n / 100)] + " Hundred "; n %= 100; }
      if (n > 19) { str += tens[Math.floor(n / 10)] + " "; n %= 10; }
      if (n > 0) str += ones[n] + " ";
      return str;
    };
    const convert = n => {
      if (n >= 10000000) return convert(Math.floor(n / 10000000)) + " Crore " + convert(n % 10000000);
      if (n >= 100000) return convert(Math.floor(n / 100000)) + " Lakh " + convert(n % 100000);
      if (n >= 1000) return convertHundreds(Math.floor(n / 1000)) + " Thousand " + convertHundreds(n % 1000);
      return convertHundreds(n);
    };
    const rupees = Math.floor(num);
    const paise = Math.round((num - rupees) * 100);
    let result = convert(rupees).trim() + " Rupees";
    if (paise > 0) result += " and " + convert(paise).trim() + " Paise";
    return result + " Only";
  };

  const generatePDF = async () => {
    const total = calculateTotal();
    const totalAfterTax = calculateTotalAfterTax();
    const sgst = calculateSGST();
    const cgst = calculateCGST();
    const totalTax = calculateTotalTax();

    const pdfContent = generateInvoicePDFContentWithLetterhead({
      invoiceDetails: { ...invoiceDetails, placeOfServiceRendered: placeOfServiceRendered || invoiceDetails?.placeOfServiceRendered },
      customerDetails: customerDetails || invoiceDetails?.customerDetails,
      vendorDetails: { ...vendorDetails, address: formatVendorAddress(vendorDetails), residenceTelephone, officeTelephone },
      workOrderDetails: workOrderDetails || invoiceDetails?.workOrderDetails,
      tableData: invoiceData,
      amountInWords: numberToWords(totalAfterTax),
      remarks,
      preparedBy,
      checkedBy,
      totals: { subtotal: total, sgst, cgst, totalTax, grandTotal: totalAfterTax },
    });

    const el = document.createElement("div");
    el.innerHTML = pdfContent;
    document.body.appendChild(el);

    const now = new Date();
    const ts = now.toISOString().replace(/[-:T]/g, "").slice(0, 17);
    const safeInv = (invoiceDetails?.invoiceNumber || "INV").replace(/[^a-zA-Z0-9]/g, "_");
    const filename = `${selectedWorkOrder}_OrderID_${orderId}_INV_${safeInv}_${ts}.pdf`;

    const opt = {
      margin: [0.5, 0.5, 0.5, 0.5],
      filename,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, letterRendering: true },
      jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
    };

    const pdfBlob = await html2pdf().set(opt).from(el).output("blob");
    document.body.removeChild(el);
    return { pdf: pdfBlob, filename };
  };

  const handleDownloadAndSaveInvoice = async () => {
    if (!invoiceDetails || !invoiceData.length) return toast.error("Complete invoice details first");
    const loadingToast = toast.loading("Generating & saving invoice...");
    try {
      const { pdf, filename } = await generatePDF();
      const reader = new FileReader();
      reader.readAsDataURL(pdf);
      await new Promise(res => (reader.onload = res));
      const pdfBase64 = reader.result;

      const payload = {
        orderId,
        workOrder: selectedWorkOrder,
        clientName: selectedCustomer,
        raNo: selectedRaNo,
        totalBeforeTax: calculateTotal().toFixed(3),
        sgst9: calculateSGST().toFixed(3),
        cgst9: calculateCGST().toFixed(3),
        totalTaxGst: calculateTotalTax().toFixed(3),
        totalAfterTax: calculateTotalAfterTax().toFixed(3),
        invoiceNumber: invoiceDetails.invoiceNumber,
        invoiceDate: invoiceDetails.invoiceDate,
        serviceFromDate: invoiceDetails.serviceFromDate,
        serviceToDate: invoiceDetails.serviceToDate,
        placeOfServiceRendered: invoiceDetails.placeOfServiceRendered || placeOfServiceRendered,
        pdfBase64,
      };

      const res = await api.post(`${INVOICE_BILLING_API}/submit`, payload);
      if (res.data.success) {
        setSavedInvoiceId(res.data.invoiceId);
        toast.dismiss(loadingToast);
        toast.success("Invoice saved & downloaded!");
        const url = URL.createObjectURL(pdf);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
        setShowDownloadPopup(true);
      }
    } catch (err) {
      toast.dismiss(loadingToast);
      toast.error("Failed to save invoice");
    }
  };

  const handlePreviewInvoice = () => {
    if (!invoiceDetails || !invoiceData.length) return toast.error("Complete details first");
    setShowPreviewModal(true);
  };

  const handleWorkOrderSelect = wo => {
    setSelectedWorkOrder(wo);
    setSelectedRaNo("");
    setShowWorkOrderDropdown(false);
    setWorkOrderSearch("");
    setInvoiceData([]);
    setInvoiceDetails(null);
  };

  const handleCustomerSelect = cust => {
    setSelectedCustomer(cust.ledgerName);
    setShowCustomerDropdown(false);
    setCustomerSearch("");
  };

  const handleRaNoSelect = ra => {
    setSelectedRaNo(ra);
    setShowRaNoDropdown(false);
    setRaNoSearch("");
  };

  const formatCurrency = amt => (amt ? Number.parseFloat(amt).toFixed(3) : "0.000");
  const formatServiceDescription = (code, desc) => (code && desc ? `(${code}) ${desc}` : code || desc || "-");

  const calculateTotal = () => invoiceData.reduce((s, i) => s + (parseFloat(i.totalPrice) || 0), 0);
  const calculateSGST = () => (calculateTotal() * 9) / 100;
  const calculateCGST = () => (calculateTotal() * 9) / 100;
  const calculateTotalTax = () => calculateSGST() + calculateCGST();
  const calculateTotalAfterTax = () => calculateTotal() + calculateTotalTax();

  const handleDownloadFromPopup = async () => {
    try {
      const res = await api.get(`${INVOICE_BILLING_API}/download/${savedInvoiceId}`, { responseType: "blob" });
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = `${selectedWorkOrder}_INV_${invoiceDetails.invoiceNumber}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      setShowDownloadPopup(false);
      toast.success("Downloaded again!");
    } catch (err) {
      toast.error("Download failed");
    }
  };

  if (showInvoiceInLetterhead && invoiceDetails && invoiceData.length > 0) {
    return (
      <div style={{ height: "100vh", overflow: "auto" }}>
        <LetterHead>
          <InvoiceContent
            invoiceDetails={invoiceDetails}
            customerDetails={customerDetails}
            vendorDetails={{ ...vendorDetails, address: formatVendorAddress(vendorDetails), residenceTelephone, officeTelephone }}
            workOrderDetails={workOrderDetails}
            tableData={invoiceData}
            totals={{ subtotal: calculateTotal(), sgst: calculateSGST(), cgst: calculateCGST(), totalTax: calculateTotalTax(), grandTotal: calculateTotalAfterTax() }}
            amountInWords={numberToWords(calculateTotalAfterTax())}
            remarks={remarks}
            preparedBy={preparedBy}
            checkedBy={checkedBy}
            formatCurrency={formatCurrency}
          />
        </LetterHead>
        <div style={{ position: "fixed", top: "20px", right: "20px", zIndex: 1000 }}>
          <button onClick={() => setShowInvoiceInLetterhead(false)} className="invoice-mango_octopus">Back to Form</button>
        </div>
        <ToastContainer position="top-right" />
      </div>
    );
  }

  return (
    <div className="invoice-mango_orca">
      <div style={{ position: "relative", minHeight: "100vh", backgroundColor: "#fff" }}>
        <button onClick={onBack} className="invoice-new-back-wrapper">
          <ArrowLeft size={20} style={{ color: "#fff" }} />
          Back to Selection
        </button>

        <div style={{ padding: "80px 20px 20px" }}>
          <div className="invoice-mango_dolphin">
            <div className="invoice-mango_narwhal">
              <div className="invoice-mango_bluewhale">
                <h1 className="invoice-mango_humpback">Invoice generation by Bellary Infotech Solutions</h1>
                <p className="invoice-mango_manta">Search and generate your invoice below</p>
              </div>
              <div className="invoice-mango_seal">
                <button className="invoice-mango_shark" onClick={handleInvoiceClick}>Invoice No</button>
                <RestrictedRoles>
                  {/* <button className="invoice-mango_octopus" onClick={handlePreviewInvoice}><FaEye /> Preview Invoice</button> */}
                </RestrictedRoles>
              <RestrictedRoles>
                  <button className="invoice-mango_octopus" onClick={handleDownloadAndSaveInvoice}><MdOutlineFileDownload /> Download & Save PDF</button>
                </RestrictedRoles>
              </div>
            </div>
          </div>

          {invoiceDetails && (
            <div className="invoice-mango_seahorse">
              <div className="invoice-mango_seaturtle"><h3>Invoice Details</h3></div>
              <div className="invoice-mango_beluga">
                <div className="invoice-mango_porpoise"><span className="invoice-mango_squid">Invoice No</span><span className="invoice-mango_crab">{invoiceDetails.invoiceNumber}</span></div>
                <div className="invoice-mango_porpoise"><span className="invoice-mango_squid">Invoice Date</span><span className="invoice-mango_crab">{invoiceDetails.invoiceDate}</span></div>
                <div className="invoice-mango_porpoise"><span className="invoice-mango_squid">Service Period</span><span className="invoice-mango_crab">{invoiceDetails.serviceFromDate} to {invoiceDetails.serviceToDate}</span></div>
                <div className="invoice-mango_porpoise"><span className="invoice-mango_squid">Work Order</span><span className="invoice-mango_crab">{invoiceDetails.workOrder}</span></div>
                {invoiceDetails.workOrderDetails?.workOrderDate && <div className="invoice-mango_porpoise"><span className="invoice-mango_squid">WO Date</span><span className="invoice-mango_crab">{invoiceDetails.workOrderDetails.workOrderDate}</span></div>}
                {invoiceDetails.workOrderDetails?.department && <div className="invoice-mango_porpoise"><span className="invoice-mango_squid">Department</span><span className="invoice-mango_crab">{invoiceDetails.workOrderDetails.department}</span></div>}
                {invoiceDetails.placeOfServiceRendered && <div className="invoice-mango_porpoise"><span className="invoice-mango_squid">Service Location</span><span className="invoice-mango_crab">{invoiceDetails.placeOfServiceRendered}</span></div>}
                {invoiceDetails.raNo && <div className="invoice-mango_porpoise"><span className="invoice-mango_squid">RA Number</span><span className="invoice-mango_crab">{invoiceDetails.raNo}</span></div>}
              </div>

              {vendorDetails && (
                <div className="invoice-mango_sealion">
                  <h4 className="invoice-mango_anglerfish">Vendor Information</h4>
                  <div className="invoice-mango_beluga">
                    <div className="invoice-mango_porpoise"><span className="invoice-mango_squid">Service Provider</span><span className="invoice-mango_crab">{vendorDetails.companyName || "N/A"}</span></div>
                    <div className="invoice-mango_porpoise invoice-mango_fullwidth"><span className="invoice-mango_squid">Address</span><span className="invoice-mango_crab">{formatVendorAddress(vendorDetails) || "N/A"}</span></div>
                    <div className="invoice-mango_porpoise"><span className="invoice-mango_squid">GST Number</span><span className="invoice-mango_crab">{vendorDetails.gstNo || "Not Available"}</span></div>
                    <div className="invoice-mango_porpoise"><span className="invoice-mango_squid">PAN Number</span><span className="invoice-mango_crab">{vendorDetails.panNo || "Not Available"}</span></div>
                    <div className="invoice-mango_porpoise"><span className="invoice-mango_squid">Contact Person</span><span className="invoice-mango_crab">{vendorDetails.contactPerson || "N/A"}</span></div>
                    <div className="invoice-mango_porpoise"><span className="invoice-mango_squid">Contact Number</span><span className="invoice-mango_crab">{vendorDetails.contactNumber || "N/A"}</span></div>
                    <div className="invoice-mango_porpoise"><span className="invoice-mango_squid">Email</span><span className="invoice-mango_crab">{vendorDetails.email || "N/A"}</span></div>
                    <div className="invoice-mango_porpoise"><span className="invoice-mango_squid">Residence Phone</span><input type="text" value={residenceTelephone} onChange={(e) => setResidenceTelephone(e.target.value)} placeholder="Enter residence telephone" className="invoice-mango_lobster" /></div>
                    <div className="invoice-mango_porpoise"><span className="invoice-mango_squid">Office Phone</span><input type="text" value={officeTelephone} onChange={(e) => setOfficeTelephone(e.target.value)} placeholder="Enter office telephone" className="invoice-mango_lobster" /></div>
                  </div>
                </div>
              )}

              {invoiceDetails.customerDetails && (
                <div className="invoice-mango_manatee">
                  <h4 className="invoice-mango_anglerfish">Customer Information</h4>
                  <div className="invoice-mango_beluga">
                    <div className="invoice-mango_porpoise"><span className="invoice-mango_squid">Service Receiver</span><span className="invoice-mango_crab">{invoiceDetails.customerDetails.ledgerName || "N/A"}</span></div>
                    <div className="invoice-mango_porpoise"><span className="invoice-mango_squid">GST Number</span><span className="invoice-mango_crab">{invoiceDetails.customerDetails.gstin || "Not Available"}</span></div>
                    <div className="invoice-mango_porpoise"><span className="invoice-mango_squid">PAN Number</span><span className="invoice-mango_crab">{invoiceDetails.customerDetails.pan || "Not Available"}</span></div>
                    {invoiceDetails.customerDetails.fullAddress && <div className="invoice-mango_porpoise invoice-mango_fullwidth"><span className="invoice-mango_squid">Address</span><span className="invoice-mango_crab">{invoiceDetails.customerDetails.fullAddress}</span></div>}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="invoice-mango_jellyfish">
            <div className="invoice-mango_seatiger">
              <h3>Search Criteria</h3><p>Select your search parameters</p>
            </div>
            <div className="invoice-mango_penguin">

              <div className="invoice-mango_clownfish">
                <label className="invoice-mango_seaurchin">Client Name</label>
                <div className="invoice-mango_seadragon">
                  <div className="invoice-mango_mackerel">
                    <div
                      className="invoice-mango_kraken"
                      onClick={() => setShowPlantLocationDropdown(!showPlantLocationDropdown)}
                    >
                      <span className="invoice-mango_shrimp">
                        {selectedPlantLocation || "Select Client Name"}
                      </span>
                      <span className={`invoice-mango_seasnake ${showPlantLocationDropdown ? "open" : ""}`}><IoMdArrowDropdown/></span>
                    </div>
                    {showPlantLocationDropdown && (
                      <div className="invoice-mango_reefshark upward">
                        <div className="invoice-mango_stingray">
                          <input
                            type="text"
                            placeholder="Search client..."
                            value={plantLocationSearch}
                            onChange={(e) => setPlantLocationSearch(e.target.value)}
                            className="invoice-mango_seaotter"
                            autoFocus
                          />
                        </div>
                        <div className="invoice-mango_seagrass">
                          {filteredPlantLocations.length > 0 ? (
                            filteredPlantLocations.map((loc, i) => (
                              <div
                                key={i}
                                className="invoice-mango_seaweed"
                                onClick={() => {
                                  setSelectedPlantLocation(loc);
                                  setShowPlantLocationDropdown(false);
                                  setPlantLocationSearch("");
                                  setSelectedWorkOrder("");
                                  setSelectedRaNo("");
                                  setInvoiceData([]);
                                  setInvoiceDetails(null);
                                }}
                              >
                                {loc}
                              </div>
                            ))
                          ) : (
                            <div className="invoice-mango_seaweed no-results">No clients found</div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="invoice-mango_clownfish">
                <label className="invoice-mango_seaurchin">Work Order Number</label>
                <div className="invoice-mango_seadragon">
                  <div className="invoice-mango_mackerel">
                    <div className="invoice-mango_kraken" onClick={() => setShowWorkOrderDropdown(!showWorkOrderDropdown)}>
                      <span className="invoice-mango_shrimp">{selectedWorkOrder || "Select Work Order"}</span>
                      <span className={`invoice-mango_seasnake ${showWorkOrderDropdown ? "open" : ""}`}><IoMdArrowDropdown/></span>
                    </div>
                    {showWorkOrderDropdown && (
                      <div className="invoice-mango_reefshark upward">
                        <div className="invoice-mango_stingray">
                          <input type="text" placeholder="Search work orders..." value={workOrderSearch} onChange={(e) => setWorkOrderSearch(e.target.value)} className="invoice-mango_seaotter" autoFocus />
                        </div>
                        <div className="invoice-mango_seagrass">
                          {filteredWorkOrders.map((wo, i) => (
                            <div key={i} className="invoice-mango_seaweed" onClick={() => handleWorkOrderSelect(wo)}>{wo}</div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="invoice-mango_clownfish">
                <label className="invoice-mango_seaurchin">Customer Name</label>
                <div className="invoice-mango_seadragon">
                  <div className="invoice-mango_mackerel">
                    <div className="invoice-mango_kraken" onClick={() => setShowCustomerDropdown(!showCustomerDropdown)}>
                      <span className="invoice-mango_shrimp">{selectedCustomer || "Select Customer"}</span>
                      <span className={`invoice-mango_seasnake ${showCustomerDropdown ? "open" : ""}`}><IoMdArrowDropdown/></span>
                    </div>
                    {showCustomerDropdown && (
                      <div className="invoice-mango_reefshark upward">
                        <div className="invoice-mango_stingray">
                          <div className="invoice-mango_seacucumber">
                            <FaSearch className="search-icon" />
                            <input type="text" placeholder="Search customers, GSTIN, PAN..." value={customerSearch} onChange={(e) => setCustomerSearch(e.target.value)} className="invoice-mango_seaotter with-icon" autoFocus />
                          </div>
                        </div>
                        <div className="invoice-mango_seagrass">
                          {filteredCustomers.map((c) => (
                            <div key={c.id} className="invoice-mango_seaweed invoice-mango_seacoral" onClick={() => handleCustomerSelect(c)}>
                              <div className="invoice-mango_seaanemone">{c.ledgerName}</div>
                              <div className="invoice-mango_seasponge">
                                {c.gstin && <span>GSTIN: {c.gstin}</span>}
                                {c.pan && <span>PAN: {c.pan}</span>}
                              </div>
                              {c.state && c.district && <div className="invoice-mango_seashell">{c.district}, {c.state}</div>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="invoice-mango_clownfish">
                <label className="invoice-mango_seaurchin">RA Number</label>
                <div className="invoice-mango_seadragon">
                  <div className="invoice-mango_mackerel">
                    <div className="invoice-mango_kraken" onClick={() => setShowRaNoDropdown(!showRaNoDropdown)}>
                      <span className="invoice-mango_shrimp">{selectedRaNo || "Select RA Number"}</span>
                      <span className={`invoice-mango_seasnake ${showRaNoDropdown ? "open" : ""}`}><IoMdArrowDropdown/></span>
                    </div>
                    {showRaNoDropdown && (
                      <div className="invoice-mango_reefshark upward">
                        <div className="invoice-mango_stingray">
                          <div className="invoice-mango_seacucumber">
                            <FaSearch className="search-icon" />
                            <input type="text" placeholder="Search RA numbers..." value={raNoSearch} onChange={(e) => setRaNoSearch(e.target.value)} className="invoice-mango_seaotter with-icon" autoFocus />
                          </div>
                        </div>
                        <div className="invoice-mango_seagrass">
                          {filteredRaNumbers.length > 0 ? (
                            filteredRaNumbers.map((ra, i) => (
                              <div key={i} className="invoice-mango_seaweed" onClick={() => handleRaNoSelect(ra)}>{ra}</div>
                            ))
                          ) : (
                            <div className="invoice-mango_seaweed no-results">No RA numbers found</div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="invoice-mango_clownfish">
                <label className="invoice-mango_seaurchin">&nbsp;</label>
                <button onClick={handleSearch} disabled={loading} className="invoice-mango_sealionbutton">
                  {loading ? <><span className="invoice-mango_spinnaker"></span> Searching...</> : <><FaSearch /> Search</>}
                </button>
              </div>
            </div>
          </div>

          <div className="invoice-mango_starfish">
            <div className="invoice-mango_seatiger">
              <h3>Invoice Data</h3>
              {invoiceData.length > 0 && <span className="invoice-mango_seacount">{invoiceData.length} records found</span>}
            </div>
            <div className="invoice-mango_seawrapper">
              <table className="invoice-mango_seatable">
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>SL NO</th>
                    <th>Service Description</th>
                    <th>UOM</th>
                    <th>QTY (in MT)</th>
                    <th>Rate (Rs)</th>
                    <th>Amount Total</th>
                  </tr>
                </thead>
                <tbody>
                  {invoiceData.length > 0 ? (
                    invoiceData.map((item, i) => (
                      <tr key={item.lineId || i} className="invoice-mango_searow">
                        <td className="invoice-mango_seaicon"><FaFileInvoice className="invoice-mango_seainvoiceicon" /></td>
                        <td>{item.serNo || "-"}</td>
                        <td className="invoice-mango_seadescription">{formatServiceDescription(item.serviceCode, item.serviceDesc)}</td>
                        <td>{item.uom || "-"}</td>
                        <td className="invoice-mango_seanumber">{formatCurrency(item.qty)}</td>
                        <td className="invoice-mango_seacurrency">₹{formatCurrency(item.unitPrice)}</td>
                        <td className="invoice-mango_seacurrency invoice-mango_seatotal">₹{formatCurrency(item.totalPrice)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="invoice-mango_seaempty">
                        <div className="invoice-mango_seacontent">
                          <div className="invoice-mango_seaemptyicon">No Data</div>
                          <h4>No Data Available</h4>
                          <p>Please select Work Order, Customer, and RA Number, then click Search</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
                {invoiceData.length > 0 && (
                  <tfoot>
                    <tr className="invoice-mango_seasubtotal">
                      <td colSpan="6" className="invoice-mango_seasubtotallabel">Total (Before Tax):</td>
                      <td className="invoice-mango_seasubtotalamount">₹{formatCurrency(calculateTotal())}</td>
                    </tr>
                    <tr className="invoice-mango_seatax">
                      <td colSpan="6" className="invoice-mango_seataxlabel">SGST @ 9%:</td>
                      <td className="invoice-mango_seataxamount">₹{formatCurrency(calculateSGST())}</td>
                    </tr>
                    <tr className="invoice-mango_seatax">
                      <td colSpan="6" className="invoice-mango_seataxlabel">CGST @ 9%:</td>
                      <td className="invoice-mango_seataxamount">₹{formatCurrency(calculateCGST())}</td>
                    </tr>
                    <tr className="invoice-mango_seatax">
                      <td colSpan="6" className="invoice-mango_seataxlabel">IGST:</td>
                      <td className="invoice-mango_seataxamount">-</td>
                    </tr>
                    <tr className="invoice-mango_seataxtotal">
                      <td colSpan="6" className="invoice-mango_seataxtotallabel">Total Tax (GST):</td>
                      <td className="invoice-mango_seataxtotalamount">₹{formatCurrency(calculateTotalTax())}</td>
                    </tr>
                    <tr className="invoice-mango_seagrandtotalcalc">
                      <td colSpan="6" className="invoice-mango_seagrandtotalcalclabel">
                        {formatCurrency(calculateTotal())} + {formatCurrency(calculateTotalTax())} =
                      </td>
                      <td className="invoice-mango_seagrandtotalcalcamount">
                        ₹{formatCurrency(calculateTotalAfterTax())}
                      </td>
                    </tr>
                    <tr className="invoice-mango_seagrandtotal">
                      <td colSpan="6" className="invoice-mango_seagrandtotallabel" style={{color:'#000000'}}>Total (After Tax):</td>
                      <td className="invoice-mango_seagrandtotalamount">₹{formatCurrency(calculateTotalAfterTax())}</td>
                    </tr>
                    <tr className="invoice-mango_seawords">
                      <td colSpan="7" className="invoice-mango_seaamountwords">
                        <strong>Amount in Words: </strong>{numberToWords(calculateTotalAfterTax())}
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>

          {invoiceData.length > 0 && (
            <div className="invoice-mango_coral">
              <div className="invoice-mango_seasummaryform">
                <div className="invoice-mango_searowform invoice-mango_fullwidthform">
                  <div className="invoice-mango_seagroup">
                    <label className="invoice-mango_sealabel">Remarks</label>
                    <input type="text" value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Enter any remarks..." className="invoice-mango_seainput" />
                  </div>
                </div>
                <div className="invoice-mango_searowform">
                  <div className="invoice-mango_seagroup">
                    <label className="invoice-mango_sealabel">Prepared By</label>
                    <input type="text" value={preparedBy} onChange={(e) => setPreparedBy(e.target.value)} placeholder="Name" className="invoice-mango_seainput" />
                  </div>
                  <div className="invoice-mango_seagroup">
                    <label className="invoice-mango_sealabel">Checked By</label>
                    <input type="text" value={checkedBy} onChange={(e) => setCheckedBy(e.target.value)} placeholder="Name" className="invoice-mango_seainput" />
                  </div>
                </div>
                <div className="invoice-mango_seasignature">
                  <div className="invoice-mango_seasignaturebox">
                    <div className="invoice-mango_seasignaturelabel">Signature of Authorized Agent</div>
                    <div className="invoice-mango_seasignatureline"></div>
                    <div className="invoice-mango_seacompanyname">For Bellary InfoTech Solutions</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {showInvoiceModal && (
            <div className="invoice-mango_seaoverlay">
              <div className="invoice-mango_seacontentmodal">
                <div className="invoice-mango_seaheader">
                  <h3>Invoice Details</h3>
                  <button className="invoice-mango_seaclosebtn" onClick={() => setShowInvoiceModal(false)}><FaTimes /></button>
                </div>
                <div className="invoice-mango_seabody">
                  <div className="invoice-mango_seagroupmodal">
                    <label>Invoice Number</label>
                    <input type="text" placeholder="Enter invoice number" value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} className="invoice-mango_seainputmodal" />
                  </div>
                  <div className="invoice-mango_seagroupmodal">
                    <label>Invoice Date</label>
                    <input type="text" value={invoiceDate} className="invoice-mango_seainputmodal" readOnly />
                  </div>
                  <div className="invoice-mango_seagroupmodal">
                    <label>Service Rendered Period</label>
                    <div style={{ display: "flex", gap: "12px" }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: "13px", color: "#666" }}>From</label>
                        <input type="date" value={serviceFromDate} onChange={(e) => setServiceFromDate(e.target.value)} className="invoice-mango_seainputmodal" />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: "13px", color: "#666" }}>To</label>
                        <input type="date" value={serviceToDate} onChange={(e) => setServiceToDate(e.target.value)} className="invoice-mango_seainputmodal" />
                      </div>
                    </div>
                  </div>
                  <div className="invoice-mango_seagroupmodal">
                    <label>Place of Service Rendered</label>
                    <input type="text" placeholder="Enter place" value={placeOfServiceRendered} onChange={(e) => setPlaceOfServiceRendered(e.target.value)} className="invoice-mango_seainputmodal" />
                  </div>
                </div>
                <div className="invoice-mango_seafooter">
                  <button className="invoice-mango_seacancelbtn" onClick={() => setShowInvoiceModal(false)}>Cancel</button>
                  <button className="invoice-mango_seasubmitbtn" onClick={handleInvoiceSubmit}>Submit</button>
                </div>
              </div>
            </div>
          )}

          {showPreviewModal && (
            <PreviewModal
              invoiceDetails={invoiceDetails}
              customerDetails={customerDetails || invoiceDetails?.customerDetails}
              vendorDetails={{
                ...vendorDetails,
                address: formatVendorAddress(vendorDetails),
                residenceTelephone,
                officeTelephone,
              }}
              workOrderDetails={workOrderDetails || invoiceDetails?.workOrderDetails}
              tableData={invoiceData}
              totals={{
                subtotal: calculateTotal(),
                sgst: calculateSGST(),
                cgst: calculateCGST(),
                totalTax: calculateTotalTax(),
                grandTotal: calculateTotalAfterTax(),
              }}
              amountInWords={numberToWords(calculateTotalAfterTax())}
              remarks={remarks}
              preparedBy={preparedBy}
              checkedBy={checkedBy}
              formatCurrency={formatCurrency}
              onClose={() => setShowPreviewModal(false)}
              onContinue={() => setShowPreviewModal(false)}
            />
          )}

          {showDownloadPopup && (
            <div className="invoice-mango_seaoverlay">
              <div className="invoice-mango_seacontentmodal" style={{ maxWidth: "400px" }}>
                <div className="invoice-mango_seaheader">
                  <h3>Invoice Saved!</h3>
                  <button className="invoice-mango_seaclosebtn" onClick={() => setShowDownloadPopup(false)}><FaTimes /></button>
                </div>
                <div className="invoice-mango_seabody" style={{ textAlign: "center" }}>
                  <p>Invoice has been saved and downloaded.</p>
                  <button onClick={handleDownloadFromPopup} className="invoice-mango_seasubmitbtn">
                    <MdOutlineFileDownload /> Download Again
                  </button>
                </div>
              </div>
            </div>
          )}

          <ToastContainer position="top-right" />
        </div>
      </div>
    </div>
  );
};

export default Invoice;