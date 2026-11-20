import "../Fabrication Design/productionwrapper.css";

export const VendorInstructionsSection = () => {
  return (
    <div className="prodwrap-instructions-section">
      <div className="prodwrap-instructions-container">
        <h4>Instructions - Company / Vendor Profile Management</h4>
        <ul className="prodwrap-instructions-list">
          <li style={{ color: "red", fontSize: "15px", fontWeight: "bold" }}>
            *** Note : Click Refresh or reload the page to get the latest vendor data
          </li>
          <li>
            1. <strong>Create</strong> – Click the "Create" button to add a new company/vendor profile from scratch.
          </li>
          <li>
            2. <strong>Display / Alter / Delete</strong> – First search and select a vendor from the searchable dropdown, then you can view, edit or delete the profile.
          </li>
          <li>
            3. Use the <strong>search box</strong> to quickly find a vendor by typing the company name (live filtering).
          </li>
          <li>
            4. After selecting a vendor, the full profile (address, contact, GST, PAN, bank details, logo & letterhead) will be loaded.
          </li>
          <li>
            5. In <strong>Alter</strong> mode you can click "Edit Vendor" to modify any field and then click "Update Profile".
          </li>
          <li>
            6. In <strong>Delete</strong> mode a confirmation modal will appear – confirm to permanently remove the vendor.
          </li>
          <li>
            7. Click on the <strong>logo</strong> or <strong>letterhead (header background)</strong> area to upload or change the images.
          </li>
          <li>
            8. Mandatory field: <strong>Company Name</strong> (marked with *). All other fields are optional but recommended for complete profile.
          </li>
          <li>
            9. Validation is applied on GSTIN, PAN, IFSC, Email, Mobile & PIN code – you will see toast messages if the format is incorrect.
          </li>
          <li>
            10. After successful save/update, the vendor list is refreshed automatically and the new/updated record appears in the dropdown.
          </li>
          <li>
            11. Use the <strong>Back</strong> button (top-left arrow) to return to the main menu or vendor list anytime.
          </li>
          <li>
            12. Toast notifications (bottom-right) will inform you about success, errors, or any action status.
          </li>
        </ul>
      </div>
    </div>
  );
};