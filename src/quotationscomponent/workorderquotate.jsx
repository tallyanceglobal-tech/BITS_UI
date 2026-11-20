import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import html2pdf from "html2pdf.js";
import defaultLogo from "../assets/bellaryworkorderquotation.png";
import "../quotationsdesingcomponent/workorderquotatedesign.css";
import api from "../config/apiinstance";
import API_NATURAL from "../config/api";
import RestrictedRoles from "../restrictedrolescomponent/restrictedrolescode";

const Quotate_work_order = `${API_NATURAL.MAIN_API}/api/v2.0`;

export default function QuotateWorkOrder({ onBack }) {
  const [showPreview, setShowPreview] = useState(false);
  const [logoPreview, setLogoPreview] = useState(defaultLogo);

  const [formData, setFormData] = useState({
    companyName: "BELLARY INFRASTRUCTURE PRIVATE LIMITED",
    companyAddress: "No.122/B, Ashwini Nilaya, Southalliganna Colony, Near MBSL School, Gandhi Nagar Bellary - 583 103.",
    cin: "U45309KA2019PTC127399",
    email: "info@bellaryinfrastructure.com",
    phone: "+91-90352 99266 / 90085 43794",

    workOrderNo: "",
    date: "",
    refNo: "",

    toVendor: "",
    vendorAddress: "",
    contactNo: "",
    vendorGstin: "",

    subject: "",
    siteName: "",
    natureOfWork: "",
    workLocation: "",
    workPeriod: "",

    signatoryName: "A.Srinivasu",
    designation: "Director",

    footerText: "Bellary Infrastructure Pvt Ltd",
    footerPhone: "+91-90352 99266 / 90085 43794",
    footerEmail: "info@bellaryinfrastructure.com",
  });

  const [items, setItems] = useState([
    {
      id: 1,
      sNo: 1,
      description: "",
      uom: "",
      qty: "",
      rate: "",
      amount: "",
      checked: false,
    },
  ]);

  const [terms, setTerms] = useState([
    { id: 1, text: "GST @ 18% Will be extra to the above price.", checked: true },
    { id: 2, text: "Working Hours – 9:00AM to 7:00PM (10 Hours including 1 hour for lunch).", checked: true },
    { id: 3, text: "Diesel will be provided by us at free of cost.", checked: true },
    { id: 4, text: "One side Mobilization will be given for 30,000 ( including border taxes) will be deducted in final bill if contract period crosses 12months.", checked: true },
    { id: 5, text: "You have to submit Vehicle fitness certificate, Insurance, RC before engaging the vehicle in our yard.", checked: true },
    { id: 6, text: "Operator accommodation, transportation and Food (3000 per month) will be in our scope.", checked: true },
    { id: 7, text: "2% TDS will be deducted from your RA Bills. Form 16A will be provided in next financial year.", checked: true },
    { id: 8, text: "Payment will be released within 10 days from the date bill submission along with signed log-sheet.", checked: true },
    { id: 9, text: "GST amount will be released after submission of GSTR1 and GSTR3B.", checked: true },
    { id: 10, text: "Vehicle maintenance (puncher/lubricants/any repair works) will be in your scope.", checked: true },
    { id: 11, text: "We have full rights to cancel the work order with One Month prior intimation.", checked: true },
    { id: 12, text: "You have to inform one month priory if you withdraws your services with any reason.", checked: true },
    { id: 13, text: "Kindly return the duplicate copy of this Work Order duly signed in token of your acceptance", checked: true },
  ]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setLogoPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleItemChange = (id, field, value) => {
    setItems(
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: value,
              ...(field === "qty" || field === "rate"
                ? {
                    amount: (
                      Number(item.qty || 0) *
                      Number((field === "rate" ? value : item.rate).replace(/,/g, "") || 0)
                    ).toLocaleString("en-IN"),
                  }
                : {}),
            }
          : item
      )
    );
  };

  const deleteItem = (id) => setItems(items.filter((i) => i.id !== id));

  const addItem = () => {
    const newId = Math.max(...items.map((i) => i.id), 0) + 1;
    setItems([
      ...items,
      { id: newId, sNo: items.length + 1, description: "", uom: "", qty: "", rate: "", amount: "", checked: false },
    ]);
  };

  const handleTermChange = (id, value) => {
    setTerms(terms.map((t) => (t.id === id ? { ...t, text: value } : t)));
  };

  const toggleTerm = (id) => {
    setTerms(terms.map((t) => (t.id === id ? { ...t, checked: !t.checked } : t)));
  };

  const addTerm = () => {
    const newId = Math.max(...terms.map((t) => t.id), 0) + 1;
    setTerms([...terms, { id: newId, text: "", checked: true }]);
  };

  const deleteTerm = (id) => setTerms(terms.filter((t) => t.id !== id));

  const grandTotal = items
    .reduce((sum, item) => sum + (Number(item.amount.replace(/,/g, "") || 0)), 0)
    .toLocaleString("en-IN");

  const downloadPDF = async () => {
    const element = document.getElementById("quote-a4-preview");
    const opt = {
      margin: 10,
      filename: `WorkOrder_${formData.refNo || formData.workOrderNo || "new"}.pdf`,
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    };
    const pdfBlob = await html2pdf().set(opt).from(element).output("blob");

    const url = URL.createObjectURL(pdfBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = opt.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    const formDataUpload = new FormData();
    formDataUpload.append("file", pdfBlob, opt.filename);
    formDataUpload.append("refWorkOrderNo", formData.refNo || formData.workOrderNo || "unknown");

    try {
      const response = await api.post(`${Quotate_work_order}/upload-pdf`, formDataUpload);
      if (response.data?.fileUrl) {
        alert("PDF Downloaded & Stored! URL: " + response.data.fileUrl);
      }
    } catch (error) {
      console.error("Error uploading PDF", error);
    }
  };

  return (
    <div className="quote-root-container">
      <div className="quote-header">
        <button className="quote-back-btn" onClick={onBack}>
          ← Back
        </button>
        <h1>Work Order Generator</h1>

        <div className="quote-header-actions">
          {!showPreview ? (
            <button className="quote-action-btn preview" onClick={() => setShowPreview(true)}>
              Preview
            </button>
          ) : (
            <>
             <RestrictedRoles>
              <button className="quote-action-btn download" onClick={downloadPDF}>
                Download PDF
              </button>
              </RestrictedRoles>
               
              <button className="quote-action-btn edit" onClick={() => setShowPreview(false)}>
                Edit
              </button>
            </>
          )}
        </div>
      </div>

      {!showPreview ? (
        <div className="quote-form-wrapper">
          <section className="quote-section">
            <h2>Company Details</h2>
            <div className="quote-row">
              <div className="quote-field quote-logo-field">
                <label>Logo</label>
                <div className="quote-file-small">
                  <input type="file" accept="image/*" onChange={handleLogoUpload} />
                  <span>Choose Logo</span>
                </div>
                <img src={logoPreview} alt="Company Logo" className="quote-logo-preview" />
              </div>

              <div className="quote-field">
                <label>Company Name</label>
                <input name="companyName" value={formData.companyName} onChange={handleChange} />
              </div>
            </div>

            <div className="quote-grid-3">
              <div className="quote-field">
                <label>Address</label>
                <input name="companyAddress" value={formData.companyAddress} onChange={handleChange} />
              </div>
            </div>

            <div className="quote-grid-2">
              <div className="quote-field">
                <label>Email</label>
                <input type="email" name="email" value={formData.email} onChange={handleChange} />
              </div>
              <div className="quote-field">
                <label>Phone</label>
                <input type="tel" name="phone" value={formData.phone} onChange={handleChange} />
              </div>
            </div>
          </section>

          <section className="quote-section">
            <h2>Work Order Details</h2>
            <div className="quote-grid-4">
              <div className="quote-field">
                <label>Work Order No</label>
                <input name="workOrderNo" value={formData.workOrderNo} onChange={handleChange} placeholder="WO/2025/001" />
              </div>
              <div className="quote-field">
                <label>Date</label>
                <input type="date" name="date" value={formData.date} onChange={handleChange} />
              </div>
              <div className="quote-field">
                <label>Ref No</label>
                <input name="refNo" value={formData.refNo} onChange={handleChange} placeholder="Ref: XXX/YYY" />
              </div>
            </div>

            <div className="quote-grid-2">
              <div className="quote-field">
                <label>To (Vendor)</label>
                <input name="toVendor" value={formData.toVendor} onChange={handleChange} placeholder="Vendor name" />
              </div>
              <div className="quote-field">
                <label>Vendor GSTIN</label>
                <input name="vendorGstin" value={formData.vendorGstin} onChange={handleChange} placeholder="GSTIN" />
              </div>
            </div>

            <div className="quote-field full">
              <label>Vendor Address</label>
              <input name="vendorAddress" value={formData.vendorAddress} onChange={handleChange} placeholder="Full vendor address" />
            </div>

            <div className="quote-grid-3">
              <div className="quote-field">
                <label>Contact No</label>
                <input name="contactNo" value={formData.contactNo} onChange={handleChange} placeholder="Contact" />
              </div>
              <div className="quote-field">
                <label>Subject</label>
                <input name="subject" value={formData.subject} onChange={handleChange} placeholder="Subject of Work Order" />
              </div>
              <div className="quote-field">
                <label>Location</label>
                <input name="workLocation" value={formData.workLocation} onChange={handleChange} placeholder="Site / Plant" />
              </div>
            </div>
          </section>

          <section className="quote-section">
            <div className="quote-section-header">
              <h2>Items / Services</h2>
              <button className="quote-add-btn" onClick={addItem}>+ Add Item</button>
            </div>
            <div className="quote-table-container">
              <table className="quote-items-table">
                <thead>
                  <tr>
                    <th>S.No</th>
                    <th>Description</th>
                    <th>UOM</th>
                    <th>Qty</th>
                    <th>Rate</th>
                    <th>Amount</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => (
                    <tr key={item.id}>
                      <td>{index + 1}</td>
                      <td>
                        <input
                          value={item.description}
                          onChange={(e) => handleItemChange(item.id, "description", e.target.value)}
                          placeholder="Description"
                        />
                      </td>
                      <td>
                        <input
                          value={item.uom}
                          onChange={(e) => handleItemChange(item.id, "uom", e.target.value)}
                          placeholder="UOM"
                        />
                      </td>
                      <td>
                        <input
                          value={item.qty}
                          onChange={(e) => handleItemChange(item.id, "qty", e.target.value)}
                          placeholder="Qty"
                        />
                      </td>
                      <td>
                        <input
                          value={item.rate}
                          onChange={(e) => handleItemChange(item.id, "rate", e.target.value)}
                          placeholder="Rate"
                        />
                      </td>
                      <td className="quote-amount-cell">₹ {item.amount || "0"}</td>
                      <td>
                        <button className="quote-delete-btn" onClick={() => deleteItem(item.id)}>×</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="quote-total-row">
              <span>Total:</span> <strong>₹ {grandTotal}</strong>
            </div>
          </section>

          <section className="quote-section">
            <div className="quote-section-header">
              <h2>Terms & Conditions</h2>
              <button className="quote-add-btn" onClick={addTerm}>+ Add Term</button>
            </div>
            <div className="quote-terms-list">
              {terms.map((term, index) => (
                <div key={term.id} className="quote-term-item">
                  <input type="checkbox" checked={term.checked} onChange={() => toggleTerm(term.id)} />
                  <span className="quote-term-number">{index + 1}.</span>
                  <input
                    className="quote-term-text"
                    value={term.text}
                    onChange={(e) => handleTermChange(term.id, e.target.value)}
                    placeholder="Enter term..."
                  />
                  <button className="quote-delete-btn" onClick={() => deleteTerm(term.id)}>×</button>
                </div>
              ))}
            </div>
          </section>

          <section className="quote-section">
            <h2>Signature & Footer</h2>
            <div className="quote-grid-3">
              <div className="quote-field">
                <label>Signatory Name</label>
                <input name="signatoryName" value={formData.signatoryName} onChange={handleChange} />
              </div>
              <div className="quote-field">
                <label>Designation</label>
                <input name="designation" value={formData.designation} onChange={handleChange} />
              </div>
            </div>
            <div className="quote-grid-3">
              <div className="quote-field">
                <label>Footer Company</label>
                <input name="footerText" value={formData.footerText} onChange={handleChange} />
              </div>
              <div className="quote-field">
                <label>Footer Phone</label>
                <input name="footerPhone" value={formData.footerPhone} onChange={handleChange} />
              </div>
              <div className="quote-field">
                <label>Footer Email</label>
                <input name="footerEmail" value={formData.footerEmail} onChange={handleChange} />
              </div>
            </div>
          </section>
        </div>
      ) : (
        <div id="quote-a4-preview" className="quote-a4-sheet">
          <div className="quote-document">
            <div className="quote-doc-header">
              <img src={logoPreview} alt="Company Logo" className="quote-doc-logo" />
              <div className="quote-company-info">
                <h1>{formData.companyName}</h1>
                <p>{formData.companyAddress}</p>
                <p>Email: {formData.email || "—"} | Phone: {formData.phone || "—"}</p>
              </div>
            </div>

            <h2 className="quote-doc-title">WORK ORDER</h2>

            <div className="quote-ref-date">
              <p><strong>Ref / WO No:</strong> {formData.refNo || formData.workOrderNo || "—"}</p>
              <p><strong>Date:</strong> {formData.date || "—"}</p>
            </div>

            <div className="quote-to-block">
              <strong>To:</strong><br />
              {formData.toVendor || "Vendor Name"}<br />
              {formData.vendorAddress || "Vendor Address"}<br />
              GSTIN: {formData.vendorGstin || "—"}
            </div>

            <p className="quote-subject-line">
              <strong>Subject:</strong> {formData.subject || "Work Order Subject"}
            </p>

            <p className="quote-intro-paragraph">
              With reference to the above, we are pleased to issue this Work Order to you for 110 Feet Truck Lift Hiring on Monthly basis for our JSW site works at Toranagallu as per the following major terms and conditions.
            </p>

            <table className="quote-preview-table">
              <thead>
                <tr>
                  <th>S.No</th>
                  <th>Description</th>
                  <th>UOM</th>
                  <th>Qty</th>
                  <th>Rate</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => (
                  <tr key={item.id}>
                    <td>{idx + 1}</td>
                    <td>{item.description || "—"}</td>
                    <td>{item.uom || "—"}</td>
                    <td>{item.qty || "—"}</td>
                    <td>{item.rate || "—"}</td>
                    <td>₹ {item.amount || "0"}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="quote-grand-total">
              <span>Total in Rs. {grandTotal.replace(/,/g, "")} only</span>
              <strong>₹ {grandTotal}</strong>
            </div>

            <div className="quote-terms-section">
              <h3>Terms & Conditions:</h3>
              <ol>
                {terms
                  .filter((t) => t.checked && t.text.trim())
                  .map((t) => (
                    <li key={t.id}>{t.text}</li>
                  ))}
              </ol>
            </div>

            <div className="quote-signature-section">
              <div className="quote-sign-block">
                <p>Thanking You</p>
                <p>Yours sincerely</p>
                <div className="quote-sign-line"></div>
                <p className="quote-sign-name">{formData.signatoryName}</p>
                <p>({formData.designation})</p>
              </div>
            </div>

            <div className="quote-document-footer">
              <p className="quote-footer-company">{formData.footerText}</p>
              <p>{formData.footerPhone} | {formData.footerEmail}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}