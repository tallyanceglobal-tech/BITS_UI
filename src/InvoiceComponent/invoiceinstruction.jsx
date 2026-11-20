export const InstructionsSection = () => {
  return (
    <div
      style={{
        width: "100%",
        maxWidth: "100vw",
        padding: "20px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
        }}
      >
        <h4
          style={{
            color: "#1e293b",
            fontSize: "18px",
            fontWeight: "bold",
            marginBottom: "16px",
            borderBottom: "2px solid #e11d48",
            display: "inline-block",
            paddingBottom: "6px",
          }}
        >
          Invoice Instructions
        </h4>

        <ul
          style={{
            listStyleType: "decimal",
            paddingLeft: "24px",
            margin: 0,
            color: "#334155",
            lineHeight: "1.7",
            fontSize: "15px",
          }}
        >
          <li style={{ marginBottom: "8px" }}>
            Click on <strong>Invoice</strong> to view or enter your detailed invoice information.
          </li>
          <li style={{ marginBottom: "8px" }}>
            Click on <strong>Invoice Abstract</strong> to view summarized billing details and totals.
          </li>
          <li style={{ marginBottom: "8px" }}>
            Click on <strong>Client Format</strong> to generate and view the invoice in client-specific format.
          </li>
          <li style={{ marginBottom: "8px" }}>
            Click <strong>Search</strong> to view all invoice records for the selected criteria.
          </li>
          <li style={{ marginBottom: "8px" }}>
            Click <strong>Invoice No</strong> to open and fill invoice details.
          </li>
          <li style={{ marginBottom: "8px" }}>
            Click <strong>Preview</strong> or <strong>Download</strong> to generate the final invoice PDF.
          </li>
          <li style={{ marginBottom: "8px" }}>
            Note :  <strong style={{color:'red'}}>Users with Read only access cannot be submit & save or print</strong>
          </li>
          <li style={{ marginBottom: "8px" }}>
            Note :  <strong style={{color:'red'}}>Only admins can access and print the Invoices</strong>
          </li>
        </ul>
      </div>
    </div>
  );
};
