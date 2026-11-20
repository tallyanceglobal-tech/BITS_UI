import "../InvoiceComponent/invoice-content.css";

const InvoiceContent = ({
  invoiceDetails,
  customerDetails,
  vendorDetails,
  workOrderDetails,
  tableData,
  totals,
  amountInWords,
  remarks,
  preparedBy,
  checkedBy,
  formatCurrency,
}) => {
  return (
    <div className="invoice-content-container">
      {/* Invoice Header */}
      <div className="invoice-header">
        <h1 className="invoice-title">TAX INVOICE</h1>
        <div className="original-text">ORIGINAL FOR RECIPIENT</div>
      </div>

      {/* Main Content Grid */}
      <div className="invoice-main-content">
        {/* Left Section */}
        <div className="left-section">
          <div className="provider-section">
            <div className="field-row">
              <span className="label">Name of the Service Provider</span>
              <div className="value">{vendorDetails?.companyName || ""}</div>
            </div>
            <div className="field-row">
              <span className="label">ADDRESS</span>
              <div className="value address-line">{vendorDetails?.address || ""}</div>
            </div>
            <div className="field-row">
              <span className="label">GST REGISTRATION NO</span>
              <div className="value">{vendorDetails?.gstNo || ""}</div>
            </div>
            <div className="field-row">
              <span className="label">IT PAN No</span>
              <div className="value">{vendorDetails?.panNo || ""}</div>
            </div>
          </div>
          <div className="receiver-section">
            <div className="field-row">
              <span className="label">NAME OF THE SERVICE RECEIVER</span>
              <div className="value">{customerDetails?.ledgerName || ""}</div>
            </div>
            <div className="field-row">
              <span className="label">ADDRESS</span>
              <div className="value address-line">{customerDetails?.fullAddress || ""}</div>
            </div>
            <div className="field-row">
              <span className="label">GST REGISTRATION NO</span>
              <div className="value">{customerDetails?.gstin || customerDetails?.gstIn || ""}</div>
            </div>
            <div className="field-row">
              <span className="label">IT PAN No</span>
              <div className="value">{customerDetails?.pan || customerDetails?.panNo || ""}</div>
            </div>
          </div>
        </div>

        {/* Middle Section */}
        <div className="middle-section">
          <div className="contact-section">
            <div className="contact-header">CONTACT DETAILS</div>
            <div className="contact-name">{vendorDetails?.contactPerson || ""}</div>
            <div className="field-row">
              <span className="label">MOBILE NO</span>
              <div className="value">{vendorDetails?.contactNumber || ""}</div>
            </div>
            <div className="field-row">
              <span className="label">TELEPHONE NO.(RESI)</span>
              <div className="value">{vendorDetails?.residenceTelephone || ""}</div>
            </div>
            <div className="field-row">
              <span className="label">TELEPHONE NO.(OFF)</span>
              <div className="value">{vendorDetails?.officeTelephone || ""}</div>
            </div>
            <div className="field-row">
              <span className="label">E MAIL ID</span>
              <div className="value">{vendorDetails?.email || ""}</div>
            </div>
          </div>
          <div className="reverse-charge-section">
            <div className="reverse-charge-header">Reverse Charge</div>
            <div className="reverse-charge-value">NO</div>
          </div>
        </div>

        {/* Right Section */}
        <div className="right-section">
          <div className="invoice-details-section">
            <div className="field-row">
              <span className="label">Invoice No</span>
              <div className="value">{invoiceDetails?.invoiceNumber || ""}</div>
            </div>
            <div className="field-row">
              <span className="label">Invoice Date</span>
              <div className="value">{invoiceDetails?.invoiceDate || ""}</div>
            </div>
            <div className="field-row">
              <span className="label">RA Bill NO</span>
              <div className="value">{invoiceDetails?.raNo || ""}</div>
            </div>
            <div className="field-row">
              <span className="label">SERVICE RENDERED PERIOD</span>
              <div className="service-period">
                <span>{invoiceDetails?.serviceFromDate || ""}</span>
                <span>{invoiceDetails?.serviceToDate || ""}</span>
              </div>
            </div>
          </div>
          <div className="work-order-section">
            <div className="field-row">
              <span className="label">W.O No</span>
              <div className="value">{invoiceDetails?.workOrder || ""}</div>
            </div>
            <div className="field-row">
              <span className="label">W.O Date</span>
              <div className="value">{workOrderDetails?.workOrderDate || ""}</div>
            </div>
            <div className="field-row">
              <span className="label">Cost Centre</span>
              <div className="value">{workOrderDetails?.department || ""}</div>
            </div>
            <div className="field-row">
              <span className="label">PLACE OF SERVICE RENDERED</span>
              <div className="service-place">{invoiceDetails?.placeOfServiceRendered || ""}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div className="items-table">
        <table>
          <thead>
            <tr>
              <th>SL NO.</th>
              <th>DESCRIPTION OF SUPPLY</th>
              <th>UOM</th>
              <th>Qty</th>
              <th>Rate/ Rs.</th>
              <th>AMOUNT</th>
            </tr>
          </thead>
          <tbody>
            {tableData && tableData.length > 0
              ? tableData.map((item, index) => (
                  <tr key={index}>
                    <td>{item.serNo || index + 1}</td>
                    <td>
                      {item.serviceCode ? `(${item.serviceCode}) ` : ""}
                      {item.serviceDesc || ""}
                    </td>
                    <td>{item.uom || ""}</td>
                    <td>{item.qty || ""}</td>
                    <td>{formatCurrency(item.unitPrice)}</td>
                    <td>{formatCurrency(item.totalPrice)}</td>
                  </tr>
                ))
              : Array.from({ length: 4 }, (_, index) => (
                  <tr key={index}>
                    <td>&nbsp;</td>
                    <td>&nbsp;</td>
                    <td>&nbsp;</td>
                    <td>&nbsp;</td>
                    <td>&nbsp;</td>
                    <td>&nbsp;</td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>

      {/* Tax Calculation Section */}
      <div className="tax-section">
        <table>
          <tbody>
            <tr>
              <td className="tax-label">TOTAL AMOUNT BEFORE TAX</td>
              <td className="colon">:</td>
              <td className="tax-amount">{formatCurrency(totals?.subtotal || 0)}</td>
            </tr>
            <tr>
              <td className="tax-label">CGST @ 9 %</td>
              <td className="colon">:</td>
              <td className="tax-amount">{formatCurrency(totals?.cgst || 0)}</td>
            </tr>
            <tr>
              <td className="tax-label">SGST @ 9 %</td>
              <td className="colon">:</td>
              <td className="tax-amount">{formatCurrency(totals?.sgst || 0)}</td>
            </tr>
            <tr>
              <td className="tax-label">IGST</td>
              <td className="colon">:</td>
              <td className="tax-amount">-</td>
            </tr>
            <tr>
              <td className="tax-label">TAX AMOUNT GST</td>
              <td className="colon">:</td>
              <td className="tax-amount">{formatCurrency(totals?.totalTax || 0)}</td>
            </tr>
            <tr>
              <td className="tax-label">TOTAL AMOUNT AFTER TAX</td>
              <td className="colon">:</td>
              <td className="tax-amount">{formatCurrency(totals?.grandTotal || 0)}</td>
            </tr>
            <tr>
              <td className="tax-label">ROUND OFF</td>
              <td className="colon">:</td>
              <td className="tax-amount">-</td>
            </tr>
            <tr>
              <td className="tax-label">TOTAL</td>
              <td className="colon">:</td>
              <td className="tax-amount">{formatCurrency(totals?.grandTotal || 0)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Bottom Section */}
      <div className="bottom-section">
        <div className="rupees-section">
          <div className="field-row">
            <span className="label">Rupees in words</span>
            <div className="value">{amountInWords || ""}</div>
          </div>
          <div className="field-row">
            <span className="label">TOTAL</span>
            <span className="total-amount">{formatCurrency(totals?.grandTotal || 0)}</span>
          </div>
        </div>
        <div className="remarks-section">
          <div className="remarks-left">
            <div className="remarks-header">Remarks</div>
            <div className="remarks-content">{remarks || ""}</div>
          </div>
          <div className="remarks-right">
            <div className="company-header">For Bellary InfoTech Solutions</div>
            <div className="company-content"></div>
          </div>
        </div>
        <div className="signature-section">
          <table>
            <tbody>
              <tr>
                <td className="signature-cell">
                  <div className="signature-label-small">Prepared by</div>
                  <div className="signature-space">{preparedBy || ""}</div>
                </td>
                <td className="signature-cell">
                  <div className="signature-label-small">Checked by</div>
                  <div className="signature-space">{checkedBy || ""}</div>
                </td>
                <td className="signature-cell">
                  <div className="signature-label">Signature of Authorised Agent</div>
                  <div className="signature-space"></div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default InvoiceContent;
