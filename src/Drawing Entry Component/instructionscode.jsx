import "../Fabrication Design/productionwrapper.css"

export const InstructionsSection = () => {
  return (
    <div className="prodwrap-instructions-section">
      <div className="prodwrap-instructions-container">
        <h4>Instructions - Drawing Entry Search:</h4>
        <ul className="prodwrap-instructions-list">
          <li>1. Select a <strong>Work Order</strong> from the searchable dropdown</li>
          <li>2. Optionally select a <strong>Building Name</strong> to filter results</li>
          <li>3. Click <strong>Search</strong> to view all drawing entries</li>
          <li>4. Click <strong>New Drawing Entry</strong> to create a new record</li>
          <li>5. Use <strong>Edit</strong> to update existing entries (if permitted)</li>
          <li>6. Use <strong>Delete</strong> to remove entries (if permitted)</li>
          <li>7. Click on <strong>Mark No</strong> (blue underlined) to open detailed edit view</li>
          <li>8. Results include entries from all modules: Fabrication, Meter, Inch Meter, Square Meter, Cubic Meter, Pre-Fabricated, and Work Order Out</li>
        </ul>
      </div>
    </div>
  )
}