import { useState } from "react"
import html2pdf from "html2pdf.js"
import defaultLogo from "../assets/bellaryworkorderquotation.png"
import "../quotationsdesingcomponent/rentquotationdesing.css"
import RestrictedRoles from "../restrictedrolescomponent/restrictedrolescode"

const QuotateforRent = ({ onBack })=> {
  const [showPreview, setShowPreview] = useState(false)
  const [logoPreview, setLogoPreview] = useState(defaultLogo)

  const [formData, setFormData] = useState({
    companyName: "BELLARY INFRASTRUCTURE PRIVATE LIMITED",
    companyAddress: "No.122/B, Ashwini Nilaya, Southalliganna Colony, Near MBSL School, Gandhi Nagar Bellary - 583 103.",
    email: "info@bellaryinfrastructure.com",
    phone: "+91-90352 99266 / 90085 43794",

    quotationNo: "",
    date: "",

    toCompany: "",
    toAddress: "",

    subject: "",

    signatoryName: "Authorized Signatory",
    mobile: "9848276028",

    accountName: "Sree Ramamahalakshmi Enterprises",
    accountNo: "",
    ifscCode: "",
    bankBranch: "",
  })

  const [items, setItems] = useState([
    { id: 1, sNo: 1, description: "", uom: "Month", rate: "" },
    { id: 2, sNo: 2, description: "", uom: "Month", rate: "" },
  ])

  const [terms, setTerms] = useState([
    { id: 1, text: "The above hire charges will be 11 (Eleven) working hours per day (Including 1 Hour for Lunch), on Sundays 9AM to 1PM only.", checked: true },
    { id: 2, text: "If the vehicle will work beyond the working hours the rate of overtime will be charged.", checked: true },
    { id: 3, text: "Due to strikes, disputes or any holidays etc. If the vehicle is kept idle then it will be charged on prorate basis.", checked: true },
    { id: 4, text: "If the vehicle will work for less than 11 hrs per day it will be considered as one shift.", checked: true },
    { id: 5, text: "Fuel like Diesel will be in your scope.", checked: true },
    { id: 6, text: "The above hire charges will stand for minimum 6 Months.", checked: true },
    { id: 7, text: "100% payment should be release within 10 days from the date of Bill raise.", checked: true },
    { id: 8, text: "We will mobilize the vehicle within 2 days from the date of Work Order issue.", checked: true },
    { id: 9, text: "One Month advance should be paid after mobilize our vehicle in your site.", checked: true },
  ])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleLogoUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => setLogoPreview(reader.result)
      reader.readAsDataURL(file)
    }
  }

  const updateItem = (id, field, value) => {
    setItems(items.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    ))
  }

  const addItem = () => {
    const newId = Math.max(...items.map(i => i.id), 0) + 1
    setItems([...items, { id: newId, sNo: items.length + 1, description: "", uom: "Month", rate: "" }])
  }

  const deleteItem = (id) => {
    setItems(items.filter(item => item.id !== id))
  }

  const handleTermChange = (id, value) => {
    setTerms(terms.map(t => t.id === id ? { ...t, text: value } : t))
  }

  const toggleTerm = (id) => {
    setTerms(terms.map(t => t.id === id ? { ...t, checked: !t.checked } : t))
  }

  const addTerm = () => {
    const newId = Math.max(...terms.map(t => t.id), 0) + 1
    setTerms([...terms, { id: newId, text: "", checked: true }])
  }

  const deleteTerm = (id) => {
    setTerms(terms.filter(t => t.id !== id))
  }

  const downloadPDF = () => {
    const element = document.getElementById("rent-preview-container")
    html2pdf()
      .from(element)
      .set({
        margin: 10,
        filename: `Quotation_${formData.quotationNo || "new"}.pdf`,
        html2canvas: { scale: 2 },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      })
      .save()
  }

  return (
    <div className="rent-root-wrapper">
      <div className="rent-header-bar">
        <button className="rent-back-btn" onClick={onBack}>← Back</button>
        <h1>Quotation for Vehicle Hiring</h1>

        <div className="rent-header-controls">
          {!showPreview ? (
            <button className="rent-btn-preview" onClick={() => setShowPreview(true)}>
              Preview
            </button>
          ) : (
            <>
             <RestrictedRoles>
              <button className="rent-btn-download" onClick={downloadPDF}>
                Download PDF
              </button>
              </RestrictedRoles>
              <button className="rent-btn-edit" onClick={() => setShowPreview(false)}>
                Edit
              </button>
            </>
          )}
        </div>
      </div>

      {!showPreview ? (
        <div className="rent-form-container">
          <section className="rent-section">
            <h2>Company Information</h2>
            <div className="rent-row">
              <div className="rent-field rent-logo-area">
                <label>Logo</label>
                <div className="rent-file-mini">
                  <input type="file" accept="image/*" onChange={handleLogoUpload} />
                  <span>Change Logo</span>
                </div>
                <img src={logoPreview} alt="logo" className="rent-logo-thumb" />
              </div>

              <div className="rent-field">
                <label>Company Name</label>
                <input name="companyName" value={formData.companyName} onChange={handleChange} />
              </div>
            </div>

            <div className="rent-grid-2">
              <div className="rent-field">
                <label>Email</label>
                <input name="email" value={formData.email} onChange={handleChange} />
              </div>
              <div className="rent-field">
                <label>Phone</label>
                <input name="phone" value={formData.phone} onChange={handleChange} />
              </div>
            </div>
          </section>

          <section className="rent-section">
            <h2>Quotation Details</h2>
            <div className="rent-grid-2">
              <div className="rent-field">
                <label>Quotation No</label>
                <input name="quotationNo" value={formData.quotationNo} onChange={handleChange} placeholder="Q/2025/XXX" />
              </div>
              <div className="rent-field">
                <label>Date</label>
                <input name="date" value={formData.date} onChange={handleChange} placeholder="02nd MAR 2025" />
              </div>
            </div>

            <div className="rent-field">
              <label>To Company</label>
              <input name="toCompany" value={formData.toCompany} onChange={handleChange} />
            </div>

            <div className="rent-field">
              <label>Address</label>
              <input name="toAddress" value={formData.toAddress} onChange={handleChange} />
            </div>

            <div className="rent-field">
              <label>Subject</label>
              <input name="subject" value={formData.subject} onChange={handleChange} />
            </div>
          </section>

          <section className="rent-section">
            <div className="rent-section-head">
              <h2>Items / Services</h2>
              <button className="rent-add-item-btn" onClick={addItem}>+ Add Item</button>
            </div>

            <div className="rent-table-wrapper">
              <table className="rent-items-table">
                <thead>
                  <tr>
                    <th>S.No</th>
                    <th>Description</th>
                    <th>UOM</th>
                    <th>Rate / Unit</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => (
                    <tr key={item.id}>
                      <td>{index + 1}</td>
                      <td>
                        <input
                          value={item.description}
                          onChange={e => updateItem(item.id, "description", e.target.value)}
                          placeholder="Description"
                        />
                      </td>
                      <td>
                        <input
                          value={item.uom}
                          onChange={e => updateItem(item.id, "uom", e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          value={item.rate}
                          onChange={e => updateItem(item.id, "rate", e.target.value)}
                          placeholder="Rate"
                        />
                      </td>
                      <td>
                        <button className="rent-del-btn" onClick={() => deleteItem(item.id)}>×</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rent-section">
            <div className="rent-section-head">
              <h2>Terms & Conditions</h2>
              <button className="rent-add-term-btn" onClick={addTerm}>+ Add Term</button>
            </div>

            <div className="rent-terms-container">
              {terms.map((term, index) => (
                <div key={term.id} className="rent-term-row">
                  <input
                    type="checkbox"
                    checked={term.checked}
                    onChange={() => toggleTerm(term.id)}
                  />
                  <span className="rent-term-no">{index + 1}.</span>
                  <input
                    className="rent-term-input"
                    value={term.text}
                    onChange={e => handleTermChange(term.id, e.target.value)}
                  />
                  <button className="rent-del-btn" onClick={() => deleteTerm(term.id)}>×</button>
                </div>
              ))}
            </div>
          </section>

          <section className="rent-section">
            <h2>Account & Signature</h2>
            <div className="rent-grid-2">
              <div className="rent-field">
                <label>Account Name</label>
                <input name="accountName" value={formData.accountName} onChange={handleChange} />
              </div>
              <div className="rent-field">
                <label>Account No</label>
                <input name="accountNo" value={formData.accountNo} onChange={handleChange} placeholder="Enter A/c Number" />
              </div>
            </div>

            <div className="rent-grid-2">
              <div className="rent-field">
                <label>IFSC Code</label>
                <input name="ifscCode" value={formData.ifscCode} onChange={handleChange} placeholder="Enter IFSC" />
              </div>
              <div className="rent-field">
                <label>Branch</label>
                <input name="bankBranch" value={formData.bankBranch} onChange={handleChange} />
              </div>
            </div>

            <div className="rent-grid-2">
              <div className="rent-field">
                <label>Signatory Name</label>
                <input name="signatoryName" value={formData.signatoryName} onChange={handleChange} />
              </div>
              <div className="rent-field">
                <label>Mobile</label>
                <input name="mobile" value={formData.mobile} onChange={handleChange} />
              </div>
            </div>
          </section>
        </div>
      ) : (
        <div id="rent-preview-container" className="rent-a4-preview">
          <div className="rent-document-paper">
            <div className="rent-doc-header">
              <img src={logoPreview} alt="Logo" className="rent-doc-logo" />
              <div className="rent-company-block">
                <h1>{formData.companyName}</h1>
                <p>{formData.companyAddress}</p>
                <p>Email: {formData.email} | Ph: {formData.phone}</p>
              </div>
            </div>

            <div className="rent-date-right">
              Date: {formData.date || "—"}
            </div>

            <div className="rent-to-block">
              <strong>To</strong><br />
              {formData.toCompany || "Company Name"}<br />
              {formData.toAddress || "Address"}
            </div>

            <p className="rent-subject-line">
              <strong>Sub:</strong> {formData.subject || "Quotation for Hiring of Vehicles"}
            </p>

            <p className="rent-dear-sir">
              Dear Sir,<br />
              We are submitting herewith the quotation for <strong>F-15 Hydra and 40' Lorry Trailer</strong> at JSW Steel Site works, Toranagallu, Karnataka. The details are given as below. GST will be applicable as per act.
            </p>

            <table className="rent-preview-items-table">
              <thead>
                <tr>
                  <th>S.No</th>
                  <th>Work Description</th>
                  <th>UOM</th>
                  <th>Rate / Unit</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, i) => (
                  <tr key={item.id}>
                    <td>{i + 1}</td>
                    <td>{item.description || "—"}</td>
                    <td>{item.uom || "—"}</td>
                    <td>₹ {item.rate || "0"} /-</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="rent-terms-section">
              <h3>Terms & Conditions:</h3>
              <ol>
                {terms.filter(t => t.checked && t.text.trim()).map((t) => (
                  <li key={t.id}>{t.text}</li>
                ))}
              </ol>
            </div>

            <div className="rent-account-details">
              <p><strong>Account Details are:</strong></p>
              <p>A/c Name : {formData.accountName}</p>
              <p>A/c No   : {formData.accountNo || "—"}</p>
              <p>IFSC Code: {formData.ifscCode || "—"} {formData.bankBranch && `(${formData.bankBranch})`}</p>
            </div>

            <div className="rent-signature-area left-aligned">
              <p>Please feel free to contact the undersigned at any time if you have any questions or require any additional information.</p>
              <p>Thanking you and assuring you of our best services at all times.</p>
              <p>Very sincerely yours,</p>
              <p>For {formData.companyName.split(" ")[0]} Infrastructure</p>

              <div className="rent-sign-space">
                <div className="rent-signature-line"></div>
                <p className="rent-sign-name">{formData.signatoryName}</p>
                <p>Authorised Signature</p>
                <p>Mob: {formData.mobile}</p>
              </div>
            </div>

            <div className="rent-footer-line">
              <p>{formData.companyName} • {formData.phone} • {formData.email}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
export default QuotateforRent;