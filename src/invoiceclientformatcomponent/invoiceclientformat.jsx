import { useState, useEffect, useRef } from "react";
import { ArrowLeft, Search, ChevronDown, Eye, Save, Download, X } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../invoiceclientformatcomponent/designinvoiceclientformat.css";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import RestrictedRoles from "../restrictedrolescomponent/restrictedrolescode";
import api from "../config/apiinstance";
import API_NATURAL from "../config/api";

const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`;
const API_LEDGER = `${API_NATURAL.MAIN_API}/api/ledgers`;
const API_VENDOR_LATEST = `${API_NATURAL.MAIN_API}/api/vendor-profile/latest`;
const API_INVOICE_LINES = `${API_BASE_URL}/getInvoiceData/details`;
const API_FABRICATION = `${API_BASE_URL}/searchFabricationEntriesByWorkOrderAndRaNo/details`;
const API_INVOICE_BY_ORDER_AND_RA = `${API_BASE_URL}/invoice-billing/get-invoice-by-order-id-and-ra-no_client`;

const formatDateNumeric = (dateString) => {
  if (!dateString || dateString === "N/A") return "N/A";
  try {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  } catch {
    return "N/A";
  }
};

const PrintableInvoice = ({ invoiceData, dbInvoice, natureOfWork, docs, remarks }) => {
  const docLabels = [
    "Attendance & O.T. Sheet Separately",
    "Certified Wages of last month along with summary of attendance",
    "P.F. Challan & Statement of the Previous month",
    "Insurance Policy",
    "Complete W.O. Copy along with wage break up",
    "Invoice with Service Tax /VAT/CST No and duly certified by user department",
  ];

  return (
    <div
      style={{
        fontFamily: "Arial, sans-serif",
        background: "white",
        color: "#1a1a1a",
        lineHeight: 1.6,
        fontSize: "11px",
        padding: "30px",
        maxWidth: "800px",
        margin: "0 auto",
        boxSizing: "border-box",
      }}
    >
      <style jsx>{`
        @page { size: A4; margin: 15mm; }
        table { width: 100%; border-collapse: collapse; margin: 12px 0; }
        td { border: 1px solid #ddd; padding: 6px 8px; vertical-align: top; }
        .label { background: #eef2ff; font-weight: 600; width: 35%; color: #1e40af; font-size: 10px; }
        .value { background: #f8fafc; font-size: 10px; }
        .total { background: #dbeafe; font-weight: 700; color: #1e40af; }
        .section { margin: 15px 0; padding: 12px; background: #f8f9fa; border-radius: 6px; border-left: 3px solid #1e40af; }
        .section-title { font-weight: 700; font-size: 12px; color: #1e40af; margin: 0 0 8px; }
        .checkbox { text-align: center; font-size: 10px; }
        .sign { text-align: center; margin-top: 40px; font-style: italic; color: #6b7280; font-size: 12px; }
        .remarks { white-space: pre-wrap; min-height: 40px; }
        .header { text-align: center; margin-bottom: 20px; padding-bottom: 10px; border-bottom: 2px solid #1e40af; }
        .title { font-size: 24px; font-weight: 700; color: #1e40af; margin: 0; }
      `}</style>

      <div className="header">
        <h1 className="title">INVOICE - CLIENT FORMAT</h1>
      </div>

      <table>
        <tbody>
          <tr>
            <td className="label">Workorder No. & Date</td>
            <td colSpan="3" className="value">{invoiceData.workOrderNo} | {invoiceData.workOrderDate}</td>
          </tr>
          <tr>
            <td className="label">Name of The Client</td>
            <td colSpan="3" className="value">{invoiceData.contractorName}</td>
          </tr>
          <tr>
            <td className="label">Contact No:</td>
            <td className="value">{invoiceData.contactNo}</td>
            <td className="label">Nature of Work / Job</td>
            <td className="value">{natureOfWork || "N/A"}</td>
          </tr>
          <tr>
            <td className="label">Department / Place of Work</td>
            <td className="value">{invoiceData.department}</td>
            <td className="label">W.O. Valid Up to</td>
            <td className="value">{invoiceData.woValidUpto}</td>
          </tr>
          <tr>
            <td className="label">R.A. Bill No & Date</td>
            <td className="value">{invoiceData.raBillNo} | {invoiceData.raBillDate}</td>
            <td className="label">Bill for the month of</td>
            <td className="value">{invoiceData.billMonth}</td>
          </tr>
          <tr>
            <td className="label">Bill Period</td>
            <td className="value">{invoiceData.billPeriod}</td>
            <td className="label">Sanctioned Man Month</td>
            <td className="value">{invoiceData.sanctionedManMonth}</td>
          </tr>
          <tr>
            <td className="label">Manmonth Claimed</td>
            <td className="value">{invoiceData.manMonthClaimed}</td>
            <td className="label">Bill Amount</td>
            <td className="value">{invoiceData.billAmount}</td>
          </tr>
          <tr>
            <td className="label">Bill Without Tax</td>
            <td className="value">{invoiceData.billWithoutTax}</td>
            <td className="label">GST</td>
            <td className="value">{invoiceData.gst}</td>
          </tr>
          <tr>
            <td className="label">Round Off</td>
            <td className="value">{invoiceData.roundOff}</td>
            <td className="label">Total</td>
            <td className="total">{invoiceData.total}</td>
          </tr>
          <tr>
            <td className="label">MONTHLY W.O. VALUE</td>
            <td className="value">{invoiceData.monthlyWoValue}</td>
            <td className="label">LABOUR LICENCE No:</td>
            <td className="value">{invoiceData.labourLicence}</td>
          </tr>
          <tr>
            <td className="label">Workman Compensation Policy</td>
            <td className="value">{invoiceData.wcPolicy}</td>
            <td className="label">P.F. Code no</td>
            <td className="value">{invoiceData.pfCode}</td>
          </tr>
          <tr>
            <td className="label">PAN No:</td>
            <td className="value">{invoiceData.panNo}</td>
            <td className="label">GSTIN :</td>
            <td className="value">{invoiceData.gstin}</td>
          </tr>
          <tr>
            <td className="label">Cheque / DD (In favour of & Payable at)</td>
            <td colSpan="3" className="value">{invoiceData.payableTo}</td>
          </tr>
        </tbody>
      </table>

      <div className="section">
        <div className="section-title">Invoice Details from System</div>
        <table>
          <tbody>
            <tr>
              <td className="label">Invoice No:</td>
              <td className="value">{dbInvoice.invoiceNumber}</td>
              <td className="label">Invoice Date:</td>
              <td className="value">{dbInvoice.invoiceDate}</td>
            </tr>
            <tr>
              <td className="label">Service From:</td>
              <td className="value">{dbInvoice.serviceFromDate}</td>
              <td className="label">Service To:</td>
              <td className="value">{dbInvoice.serviceToDate}</td>
            </tr>
            <tr>
              <td className="label">Place of Service:</td>
              <td colSpan="3" className="value">{dbInvoice.placeOfServiceRendered}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="section">
        <div className="section-title">Following documents are enclosed with the bill</div>
        <table>
          <tbody>
            {docLabels.map((t, i) => (
              <tr key={i}>
                <td style={{ width: "5%" }}>{i + 1}</td>
                <td style={{ width: "75%" }}>{t}</td>
                <td className="checkbox">
                  <span style={{ fontWeight: docs[Object.keys(docs)[i]] ? "bold" : "normal" }}>
                    {docs[Object.keys(docs)[i]] ? "Yes" : "No"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="section">
        <p><strong>Certification:</strong> "Certified that wages up to Dec-23 has been paid to the employees. P.F. for the month of Dec-23 for employees amounting Rs. has been deposited. Complied with provisions of Minimum Wages Act & maintaining registers & records as per Contract Labour Act"</p>
        <p><strong>For Civil Works:</strong> Completion certification by C& ES / User Dept</p>
      </div>

      <div className="section">
        <div className="section-title">Statutory Clearance</div>
        <p>Store Clearance: No materials issued/materials issued as given below:</p>
        <ol style={{ margin: "8px 0 12px 16px", paddingLeft: "16px" }}>
          <li>___________ Qty. ___________</li>
          <li>___________ Qty. ___________</li>
          <li>___________ Qty. ___________</li>
        </ol>
        <p>The material that have been issued have been reconciled</p>
        <p style={{ textAlign: "right", fontStyle: "italic" }}>Signature by Stores-in-charges</p>
      </div>

      <div className="section">
        <div className="section-title">Remarks by Accounts:</div>
        <div className="remarks">{remarks || "No remarks"}</div>
      </div>

      <div className="sign">
        <div>Certified by user dept.</div>
        <div style={{ marginTop: "15px", fontWeight: 600 }}>Signature & Seal of the Client</div>
      </div>
    </div>
  );
};

const InvoiceClientFormat = ({ onBack }) => {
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

  const [showDetails, setShowDetails] = useState(false);
  const [loading, setLoading] = useState(false);
  const [workOrderName, setWorkOrderName] = useState("");
  const [remarks, setRemarks] = useState("");
  const [showClientFormatPopup, setShowClientFormatPopup] = useState(false);
  const [clientFormatDownloadUrl, setClientFormatDownloadUrl] = useState("");
  const [clientFormatFileName, setClientFormatFileName] = useState("");
  const [isSavingClientFormat, setIsSavingClientFormat] = useState(false);
  const pdfRef = useRef(null);

  const [docs, setDocs] = useState({
    attendance: false,
    wages: false,
    pf: false,
    insurance: false,
    woCopy: true,
    invoice: true,
  });

  const [latestVendor, setLatestVendor] = useState(null);

  const [invoiceData, setInvoiceData] = useState({
    workOrderNo: "",
    workOrderDate: "",
    contractorName: "",
    contactNo: "",
    department: "",
    woValidUpto: "",
    raBillNo: "",
    raBillDate: "N/A",
    billMonth: "November 2025",
    billPeriod: "01-Oct-2025 to 31-Oct-2025",
    sanctionedManMonth: "N/A",
    manMonthClaimed: "N/A",
    billAmount: "N/A",
    billWithoutTax: "N/A",
    gst: "N/A",
    roundOff: "N/A",
    total: "N/A",
    monthlyWoValue: "₹ 25,00,000.00",
    labourLicence: "N/A",
    wcPolicy: "N/A",
    pfCode: "KR/BEL/98765",
    panNo: "",
    gstin: "",
    payableTo: "",
  });

  const [dbInvoice, setDbInvoice] = useState({
    invoiceNumber: "N/A",
    invoiceDate: "N/A",
    serviceFromDate: "N/A",
    serviceToDate: "N/A",
    placeOfServiceRendered: "N/A",
  });

  const [showPreview, setShowPreview] = useState(false);
  const printRef = useRef();

  useEffect(() => {
    const fetchPlantLocations = async () => {
      try {
        let res = await api.get(`${API_BASE_URL}/getDistinctPlantLocationsAsClients/details`);
        if (!res.data || res.data.length === 0) {
          res = await api.get(`${API_BASE_URL}/getWorkOrdersByPlantLocation/details?plantLocation=ALL`);
        }
        const data = res.data;
        const locations = Array.isArray(data)
          ? [...new Set(data.map(i => i.plantLocation || i).filter(Boolean))].sort()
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
      setRaNumbers([]);
      setSelectedRaNo("");
      return;
    }

    const fetchWorkOrders = async () => {
      try {
        const res = await api.get(
          `${API_BASE_URL}/getWorkOrdersByPlantLocation/details?plantLocation=${encodeURIComponent(selectedPlantLocation)}`
        );
        const data = res.data;
        const woList = Array.isArray(data)
          ? data.map(item => (typeof item === "string" ? item : item.workOrder)).filter(Boolean)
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

    const fetchRaNumbers = async () => {
      try {
        const res = await api.get(
          `${API_BASE_URL}/getDistinctRaNoByWorkOrder/details?workOrder=${encodeURIComponent(selectedWorkOrder)}`
        );
        const result = res.data;
        const list = result.data || [];
        setRaNumbers(list);
        setFilteredRaNumbers(list);
      } catch {
        toast.error("Failed to load RA numbers");
      }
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

  useEffect(() => {
    const fetchLatestVendor = async () => {
      try {
        const res = await api.get(API_VENDOR_LATEST);
        const vendor = res.data;
        setLatestVendor(vendor);
      } catch {
        setLatestVendor(null);
      }
    };
    fetchLatestVendor();
  }, []);

 const generateAndSaveClientFormatPDF = async () => {
  if (!printRef.current || !allSelected) {
    toast.error("Cannot save: Data not loaded");
    return;
  }

  setIsSavingClientFormat(true);
  toast.info("Generating & saving client format...");

  try {
    const element = printRef.current;

    const canvas = await html2canvas(element, {
      scale: 1,
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#ffffff",
      scrollX: 0,
      scrollY: 0,
      windowWidth: 900,
      logging: false,
    });

    const imgData = canvas.toDataURL("image/jpeg", 0.6);
    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = pdfWidth - 20;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 10;

    pdf.addImage(imgData, "JPEG", 10, position, imgWidth, imgHeight);
    heightLeft -= (pdfHeight - 20);

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, "JPEG", 10, position, imgWidth, imgHeight);
      heightLeft -= (pdfHeight - 20);
    }

    pdfRef.current = pdf;
const pdfBlob = pdf.output("blob");
    const reader = new FileReader();

    reader.onload = async () => {
      const base64data = reader.result;

      try {
        const encodedWO = btoa(selectedWorkOrder);
        const woRes = await api.get(`${API_BASE_URL}/getworkorder/base64/${encodedWO}`);
        const woData = woRes.data;
        const orderId = woData.orderId;

        const res = await api.post(`${API_BASE_URL}/invoice-billing/submit-client-format`, {
          orderId,
          workOrder: selectedWorkOrder,
          raNo: selectedRaNo,
          clientName: selectedPlantLocation,
          pdfBase64: base64data,
        });

        const result = res.data;

        if (result.success) {
          toast.success("Client format saved!");

          setTimeout(() => {
            const url = `${API_BASE_URL}/invoice-billing/download-client-format?orderId=${orderId}&raNo=${selectedRaNo}&t=${Date.now()}`;
            setClientFormatDownloadUrl(url);
            setClientFormatFileName(result.fileName);
            setShowClientFormatPopup(true);
            setIsSavingClientFormat(false);
          }, 1000);
        } else {
          toast.error(result.message || "Save failed");
          setIsSavingClientFormat(false);
        }
      } catch (err) {
        console.error(err);
        toast.error("Server error");
        setIsSavingClientFormat(false);
      }
    };

    reader.readAsDataURL(pdfBlob);
  } catch (err) {
    console.error(err);
    toast.error("PDF generation failed");
    setIsSavingClientFormat(false);
  }
};

  const handleSearch = async () => {
    if (!selectedPlantLocation || !selectedWorkOrder || !selectedRaNo) {
      toast.error("Please select Plant, Work Order & RA No");
      return;
    }

    setLoading(true);
    try {
      const encodedWO = btoa(selectedWorkOrder);
      const woRes = await api.get(`${API_BASE_URL}/getworkorder/base64/${encodedWO}`);
      const woData = woRes.data;
      const orderId = woData.orderId;

      let contactNo = "N/A";
      try {
        const ledgerRes = await api.get(API_LEDGER);
        const ledgers = ledgerRes.data;
        const contractor = ledgers.find(l => l.ledgerName === selectedPlantLocation);
        contactNo = contractor?.mobileNo || "N/A";
      } catch {}

      let raBillDate = "N/A";
      try {
        const fabRes = await api.post(API_FABRICATION, {
          workOrder: selectedWorkOrder,
          raNo: selectedRaNo,
        });
        const fabData = fabRes.data;
        if (fabData && fabData.length > 0 && fabData[0].creationDate) {
          raBillDate = formatDateNumeric(fabData[0].creationDate);
        }
      } catch {}

      let invoiceFromBilling = { found: false };
      try {
        const billingRes = await api.get(
          `${API_INVOICE_BY_ORDER_AND_RA}?orderId=${orderId}&raNo=${encodeURIComponent(selectedRaNo)}`
        );
        invoiceFromBilling = billingRes.data;
      } catch {}

      const invoiceDetails = {
        invoiceNumber: "N/A",
        invoiceDate: "N/A",
        serviceFromDate: "N/A",
        serviceToDate: "N/A",
        placeOfServiceRendered: "N/A",
      };

      let billWithoutTax = "N/A";
      let gst = "N/A";
      let billAmount = "N/A";
      let total = "N/A";
      let raBillInvoiceDate = "N/A";

      if (invoiceFromBilling.found) {
        const before = Number(invoiceFromBilling.totalBeforeTax) || 0;
        const tax = Number(invoiceFromBilling.totalTaxGst) || 0;
        const after = Number(invoiceFromBilling.totalAfterTax) || 0;

        billWithoutTax = `₹ ${before.toLocaleString("en-IN", { minimumFractionDigits: 2 })}.00`;
        gst = `₹ ${tax.toLocaleString("en-IN", { minimumFractionDigits: 2 })}.00`;
        billAmount = `₹ ${after.toLocaleString("en-IN", { minimumFractionDigits: 2 })}.00`;
        total = `₹ ${after.toLocaleString("en-IN", { minimumFractionDigits: 2 })}.00`;

        invoiceDetails.invoiceNumber = invoiceFromBilling.invoiceNumber || "N/A";
        invoiceDetails.invoiceDate = formatDateNumeric(invoiceFromBilling.invoiceDate);
        invoiceDetails.serviceFromDate = formatDateNumeric(invoiceFromBilling.serviceFromDate);
        invoiceDetails.serviceToDate = formatDateNumeric(invoiceFromBilling.serviceToDate);
        invoiceDetails.placeOfServiceRendered = invoiceFromBilling.placeOfServiceRendered || "N/A";

        raBillInvoiceDate = invoiceDetails.invoiceDate;
      } else {
        let lines = [];
        try {
          const linesRes = await api.get(`${API_INVOICE_LINES}?orderId=${orderId}`);
          lines = linesRes.data;
        } catch {}

        if (lines && Array.isArray(lines) && lines.length > 0) {
          const subtotal = lines.reduce((sum, line) => {
            const qty = parseFloat(line.qty) || 0;
            const rate = parseFloat(line.unitPrice) || 0;
            return sum + (qty * rate);
          }, 0);

          const tax = subtotal * 0.18;
          const totalAfterTax = subtotal + tax;

          billWithoutTax = `₹ ${subtotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}.00`;
          gst = `₹ ${tax.toLocaleString("en-IN", { minimumFractionDigits: 2 })}.00`;
          billAmount = `₹ ${totalAfterTax.toLocaleString("en-IN", { minimumFractionDigits: 2 })}.00`;
          total = `₹ ${totalAfterTax.toLocaleString("en-IN", { minimumFractionDigits: 2 })}.00`;
        }
      }

      let fetchedWorkOrderName = "N/A";
      try {
        const headerRes = await api.get(
          `${API_BASE_URL}/getHeadersByWorkOrder/details?workOrder=${encodeURIComponent(selectedWorkOrder)}`
        );
        const headerData = headerRes.data;
        if (Array.isArray(headerData) && headerData.length > 0) {
          fetchedWorkOrderName = headerData[0].workOrderName || "N/A";
        }
      } catch (err) {
        console.warn("Failed to fetch workOrderName", err);
      }
      setWorkOrderName(fetchedWorkOrderName);

      setDbInvoice(invoiceDetails);

      setInvoiceData({
        workOrderNo: selectedWorkOrder,
        workOrderDate: formatDateNumeric(woData.workOrderDate),
        contractorName: selectedPlantLocation,
        contactNo,
        department: woData.department || "",
        woValidUpto: formatDateNumeric(woData.completionDate),
        raBillNo: selectedRaNo,
        raBillDate: raBillInvoiceDate !== "N/A" ? raBillInvoiceDate : raBillDate,
        billAmount,
        billWithoutTax,
        gst,
        roundOff: "N/A",
        total,
        monthlyWoValue: "₹ 25,00,000.00",
        labourLicence: "N/A",
        wcPolicy: "N/A",
        pfCode: "KR/BEL/98765",
        panNo: latestVendor?.panNo || "N/A",
        gstin: latestVendor?.gstNo || "N/A",
        payableTo: `${latestVendor?.companyName || "Vendor"}, Payable at ${latestVendor?.branchName || "N/A"}`,
      });

      setShowDetails(true);
      toast.success("Invoice loaded successfully!");
    } catch (err) {
      console.error("Search error:", err);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!printRef.current) {
      toast.error("Preview not ready");
      return;
    }

    toast.info("Generating PDF...");

    try {
      const element = printRef.current;

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
        scrollX: 0,
        scrollY: 0,
        windowWidth: 800,
        logging: false,
        onclone: (doc) => {
          const style = doc.createElement("style");
          style.innerHTML = `
            * { box-sizing: border-box; }
            body { margin: 0; padding: 0; }
            table, td { border: 1px solid #ddd; }
          `;
          doc.head.appendChild(style);
        },
      });

      const imgData = canvas.toDataURL("image/png", 1.0);
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pdfWidth - 20;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 10;

      pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
      heightLeft -= (pdfHeight - 20);

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
        heightLeft -= (pdfHeight - 20);
      }

      const today = new Date().toISOString().split("T")[0];
      const safeClient = selectedPlantLocation.replace(/[^a-zA-Z0-9]/g, "_");
      const fileName = `${selectedWorkOrder}_${selectedRaNo}_${today}_${safeClient}.pdf`;

      pdf.save(fileName);
      toast.success("PDF downloaded successfully!");
    } catch (err) {
      console.error("PDF Generation Failed:", err);
      toast.error("PDF generation failed. Check console.");
    }
  };

  const allSelected = selectedPlantLocation && selectedWorkOrder && selectedRaNo;

  return (
    <div className="invoice-client-format-container">
      <button onClick={onBack} className="invoice-client-format-back-btn">
        <ArrowLeft size={18} /> Back
      </button>

      <div className="invoice-client-format-header">
        <h1>Invoice Client Format Generation</h1>
        <div style={{ display: "flex", gap: "12px" }}>
          <RestrictedRoles>
            <button
              onClick={generateAndSaveClientFormatPDF}
              disabled={!showDetails || isSavingClientFormat}
              style={{
                background: showDetails && !isSavingClientFormat ? "#059669" : "#94a3b8",
                color: "white",
                padding: "10px 16px",
                borderRadius: "8px",
                fontWeight: "600",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                border: "none",
                cursor: showDetails && !isSavingClientFormat ? "pointer" : "not-allowed",
              }}
            >
              <Save size={18} /> {isSavingClientFormat ? "Saving..." : "Print"}
            </button>
          </RestrictedRoles>
        </div>
      </div>

      <div className="invoice-client-format-search-card">
        <div className="invoice-client-format-search-grid">
          <div className="invoice-client-format-field">
            <label>Client Name</label>
            <div
              className="invoice-client-format-select"
              onClick={() => setShowPlantLocationDropdown(!showPlantLocationDropdown)}
            >
              <span>{selectedPlantLocation || "Select Plant"}</span>
              <ChevronDown size={16} className="invoice-client-format-arrow-icon" />
            </div>
            {showPlantLocationDropdown && (
              <div className="invoice-client-format-dropdown">
                <input
                  type="text"
                  placeholder="Search plant..."
                  value={plantLocationSearch}
                  onChange={(e) => setPlantLocationSearch(e.target.value)}
                  autoFocus
                />
                <div className="invoice-client-format-options">
                  {filteredPlantLocations.map((loc) => (
                    <div
                      key={loc}
                      className="invoice-client-format-option"
                      onClick={() => {
                        setSelectedPlantLocation(loc);
                        setShowPlantLocationDropdown(false);
                        setPlantLocationSearch("");
                        setSelectedWorkOrder("");
                        setSelectedRaNo("");
                        setWorkOrderName("");
                      }}
                    >
                      {loc}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="invoice-client-format-field">
            <label>Work Order</label>
            <div
              className="invoice-client-format-select"
              onClick={() => setShowWorkOrderDropdown(!showWorkOrderDropdown)}
            >
              <span>{selectedWorkOrder || "Select WO"}</span>
              <ChevronDown size={16} className="invoice-client-format-arrow-icon" />
            </div>
            {showWorkOrderDropdown && (
              <div className="invoice-client-format-dropdown">
                <input
                  type="text"
                  placeholder="Search WO..."
                  value={workOrderSearch}
                  onChange={(e) => setWorkOrderSearch(e.target.value)}
                  autoFocus
                />
                <div className="invoice-client-format-options">
                  {filteredWorkOrders.map((wo) => (
                    <div
                      key={wo}
                      className="invoice-client-format-option"
                      onClick={() => {
                        setSelectedWorkOrder(wo);
                        setShowWorkOrderDropdown(false);
                        setWorkOrderSearch("");
                        setSelectedRaNo("");
                        setWorkOrderName("");
                      }}
                    >
                      {wo}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="invoice-client-format-field">
            <label>RA No</label>
            <div
              className="invoice-client-format-select"
              onClick={() => setShowRaNoDropdown(!showRaNoDropdown)}
            >
              <span>{selectedRaNo || "Select RA"}</span>
              <ChevronDown size={16} className="invoice-client-format-arrow-icon" />
            </div>
            {showRaNoDropdown && (
              <div className="invoice-client-format-dropdown">
                <input
                  type="text"
                  placeholder="Search RA..."
                  value={raNoSearch}
                  onChange={(e) => setRaNoSearch(e.target.value)}
                  autoFocus
                />
                <div className="invoice-client-format-options">
                  {filteredRaNumbers.map((ra) => (
                    <div
                      key={ra}
                      className="invoice-client-format-option"
                      onClick={() => {
                        setSelectedRaNo(ra);
                        setShowRaNoDropdown(false);
                        setRaNoSearch("");
                      }}
                    >
                      {ra}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {allSelected && (
            <div className="invoice-client-format-field">
              <label>&nbsp;</label>
              <button
                onClick={handleSearch}
                disabled={loading}
                style={{
                  background: "#1e40af",
                  color: "white",
                  padding: "10px 20px",
                  borderRadius: "8px",
                  fontWeight: "600",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  border: "none",
                  cursor: loading ? "not-allowed" : "pointer",
                }}
              >
                <Search size={16} /> {loading ? "Loading…" : "Search"}
              </button>
            </div>
          )}
        </div>
      </div>

      {showDetails && (
        <div className="invoice-client-format-details">
          <div style={{
            background: "#f0f9ff",
            padding: "16px",
            borderRadius: "8px",
            margin: "16px 0",
            border: "1px solid #3b82f6"
          }}>
            <h4 style={{ margin: "0 0 12px", color: "#1e40af" }}>Invoice Details from System</h4>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px", fontSize: "14px" }}>
              <div><strong>Invoice No:</strong> {dbInvoice.invoiceNumber}</div>
              <div><strong>Date:</strong> {dbInvoice.invoiceDate}</div>
              <div><strong>From:</strong> {dbInvoice.serviceFromDate}</div>
              <div><strong>To:</strong> {dbInvoice.serviceToDate}</div>
              <div style={{ gridColumn: "1 / -1" }}><strong>Place:</strong> {dbInvoice.placeOfServiceRendered}</div>
            </div>
          </div>

          <div className="invoice-client-format-grid">
            <div className="invoice-client-format-row">
              <div className="invoice-client-format-label">Workorder No. & Date</div>
              <div className="invoice-client-format-value">{invoiceData.workOrderNo} | {invoiceData.workOrderDate}</div>
              <div className="invoice-client-format-label">Name of The Client</div>
              <div className="invoice-client-format-value">{invoiceData.contractorName}</div>
            </div>

            <div className="invoice-client-format-row">
              <div className="invoice-client-format-label">Contact No:</div>
              <div className="invoice-client-format-value">{invoiceData.contactNo}</div>
              <div className="invoice-client-format-label">Nature of Work / Job</div>
              <div className="invoice-client-format-value">{workOrderName}</div>
            </div>

            <div className="invoice-client-format-row">
              <div className="invoice-client-format-label">Department / Place of Work</div>
              <div className="invoice-client-format-value">{invoiceData.department}</div>
              <div className="invoice-client-format-label">W.O. Valid Up to</div>
              <div className="invoice-client-format-value">{invoiceData.woValidUpto}</div>
            </div>

            <div className="invoice-client-format-row">
              <div className="invoice-client-format-label">R.A. Bill No & Date</div>
              <div className="invoice-client-format-value">{invoiceData.raBillNo} | {invoiceData.raBillDate}</div>
              <div className="invoice-client-format-label">Bill for the month of</div>
              <div className="invoice-client-format-value">{invoiceData.billMonth}</div>
            </div>

            <div className="invoice-client-format-row">
              <div className="invoice-client-format-label">Bill Period</div>
              <div className="invoice-client-format-value">{invoiceData.billPeriod}</div>
              <div className="invoice-client-format-label">Sanctioned Man Month</div>
              <div className="invoice-client-format-value">{invoiceData.sanctionedManMonth}</div>
            </div>

            <div className="invoice-client-format-row">
              <div className="invoice-client-format-label">Manmonth Claimed</div>
              <div className="invoice-client-format-value">{invoiceData.manMonthClaimed}</div>
              <div className="invoice-client-format-label">Bill Amount</div>
              <div className="invoice-client-format-value">{invoiceData.billAmount}</div>
            </div>

            <div className="invoice-client-format-row">
              <div className="invoice-client-format-label">Bill Without Tax</div>
              <div className="invoice-client-format-value">{invoiceData.billWithoutTax}</div>
              <div className="invoice-client-format-label">GST</div>
              <div className="invoice-client-format-value">{invoiceData.gst}</div>
            </div>

            <div className="invoice-client-format-row">
              <div className="invoice-client-format-label">Round Off</div>
              <div className="invoice-client-format-value">{invoiceData.roundOff}</div>
              <div className="invoice-client-format-label">Total</div>
              <div className="invoice-client-format-value invoice-client-format-total">{invoiceData.total}</div>
            </div>

            <div className="invoice-client-format-row">
              <div className="invoice-client-format-label">MONTHLY W.O. VALUE</div>
              <div className="invoice-client-format-value">{invoiceData.monthlyWoValue}</div>
              <div className="invoice-client-format-label">LABOUR LICENCE No:</div>
              <div className="invoice-client-format-value">{invoiceData.labourLicence}</div>
            </div>

            <div className="invoice-client-format-row">
              <div className="invoice-client-format-label">Workman Compensation Policy</div>
              <div className="invoice-client-format-value">{invoiceData.wcPolicy}</div>
              <div className="invoice-client-format-label">P.F. Code no</div>
              <div className="invoice-client-format-value">{invoiceData.pfCode}</div>
            </div>

            <div className="invoice-client-format-row">
              <div className="invoice-client-format-label">PAN No:</div>
              <div className="invoice-client-format-value">{invoiceData.panNo}</div>
              <div className="invoice-client-format-label">GSTIN :</div>
              <div className="invoice-client-format-value">{invoiceData.gstin}</div>
            </div>

            <div className="invoice-client-format-row">
              <div className="invoice-client-format-label">Cheque / DD (In favour of & Payable at)</div>
              <div className="invoice-client-format-value">{invoiceData.payableTo}</div>
              <div className="invoice-client-format-label"></div>
              <div className="invoice-client-format-value"></div>
            </div>
          </div>

          <div className="invoice-client-format-enclosure">
            <h3 className="invoice-client-format-section-title">Following documents are enclosed with the bill</h3>
            <table className="invoice-client-format-enclosure-table">
              <tbody>
                {[
                  "Attendance & O.T. Sheet Separately",
                  "Certified Wages of last month along with summary of attendance",
                  "P.F. Challan & Statement of the Previous month",
                  "Insurance Policy",
                  "Complete W.O. Copy along with wage break up",
                  "Invoice with Service Tax /VAT/CST No and duly certified by user department",
                ].map((text, idx) => (
                  <tr key={idx}>
                    <td>{idx + 1}</td>
                    <td>{text}</td>
                    <td>
                      <input
                        type="checkbox"
                        checked={docs[Object.keys(docs)[idx]]}
                        onChange={(e) => setDocs({ ...docs, [Object.keys(docs)[idx]]: e.target.checked })}
                      />
                      <span>{docs[Object.keys(docs)[idx]] ? "Yes" : "No"}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="invoice-client-format-certification">
              <p>"Certified that wages up to Dec-23 has been paid to the employees. P.F. for the month of Dec-23 for employees amounting Rs. has been deposited. Complied with provisions of Minimum Wages Act & maintaining registers & records as per Contract Labour Act"</p>
              <p><strong>For Civil Works:</strong> Completion certification by C& ES / User Dept</p>
              <div className="invoice-client-format-sign">
                <div>Certified by user dept.</div>
                <div>Signature & Seal of the Client</div>
              </div>
            </div>

            <div className="invoice-client-format-clearance">
              <h3 className="invoice-client-format-section-title">Statutory Clearance</h3>
              <p>Store Clearance: No materials issued/materials issued as given below:</p>
              <ol>
                <li>___________ Qty. ___________</li>
                <li>___________ Qty. ___________</li>
                <li>___________ Qty. ___________</li>
              </ol>
              <p>The material that have been issued have been reconciled</p>
              <p className="invoice-client-format-sign">Signature by Stores-in-charges</p>
            </div>

            <div className="invoice-client-format-remarks">
              <h3 className="invoice-client-format-section-title">Remarks by Accounts:</h3>
              <textarea
                rows={3}
                placeholder="Enter remarks..."
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }}
              />
            </div>
          </div>
        </div>
      )}

      <div style={{ position: "absolute", left: "-9999px", top: 0 }}>
        <div ref={printRef}>
          <PrintableInvoice
            invoiceData={invoiceData}
            dbInvoice={dbInvoice}
            natureOfWork={workOrderName}
            docs={docs}
            remarks={remarks}
          />
        </div>
      </div>

      {showPreview && (
        <div className="invoice-client-format-modal-overlay" onClick={() => setShowPreview(false)}>
          <div style={{ background: "white", width: "95%", maxWidth: "900px", height: "95vh", borderRadius: "12px", overflow: "hidden", position: "relative" }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: "16px 24px", background: "#1e40af", color: "white", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0 }}>Invoice Preview</h3>
              <div style={{ display: "flex", gap: "12px" }}>
                <button onClick={handleDownloadPDF} style={{ background: "#7c3aed", color: "white", padding: "8px 16px", borderRadius: "6px", display: "flex", alignItems: "center", gap: "6px", border: "none" }}>
                  <Download size={18} /> Download PDF
                </button>
                <button onClick={() => setShowPreview(false)} style={{ background: "none", border: "none", color: "white" }}>
                  <X size={24} />
                </button>
              </div>
            </div>
            <div style={{ height: "calc(95vh - 70px)", overflow: "auto", padding: "20px", background: "#f9fafb" }}>
              <PrintableInvoice invoiceData={invoiceData} dbInvoice={dbInvoice} natureOfWork={workOrderName} docs={docs} remarks={remarks} />
            </div>
          </div>
        </div>
      )}

      {showClientFormatPopup && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10000 }} onClick={() => setShowClientFormatPopup(false)}>
          <div style={{ background: "white", padding: "24px", borderRadius: "12px", maxWidth: "400px", textAlign: "center" }} onClick={e => e.stopPropagation()}>
            <h3 style={{ color: "#1e40af" }}>Client Format Saved!</h3>
            <p>PDF stored successfully.</p>
            <RestrictedRoles> 
            <button
             onClick={() => {
  if (pdfRef.current) {
    const today = new Date().toISOString().split("T")[0];
    const safeClient = selectedPlantLocation.replace(/[^a-zA-Z0-9]/g, "_");
    const fileName = clientFormatFileName || `${selectedWorkOrder}_${selectedRaNo}_${today}_${safeClient}.pdf`;
    pdfRef.current.save(fileName);
  }
  setShowClientFormatPopup(false);
}}style={{ background: "#1e40af", color: "white", padding: "10px 20px", border: "none", borderRadius: "6px", display: "inline-flex", alignItems: "center", gap: "8px" }}>
              <Download size={18} /> Download PDF
            </button>
            </RestrictedRoles>
          </div>
        </div>
      )}

      <ToastContainer position="top-right" />
    </div>
  );
};

export default InvoiceClientFormat;