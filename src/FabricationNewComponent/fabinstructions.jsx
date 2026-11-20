import "../Fabrication Design/productionwrapper.css"
export const FabInstructions = () => {
  return (
    <div className="prodwrap-instructions-section">
      <div className="prodwrap-instructions-container">
        <h4>Instructions:</h4>
         <ul className="prodwrap-instructions-list">
          <li style={{ color: "red", fontSize: "15px", fontWeight: "bold" }}>
            *** Note: Use the Tab key to navigate between fields and Enter/Space to perform a search
          </li>
          <li>1. Select a Client Name from the searchable dropdown using mouse or keyboard (Tab to focus, Arrow keys to navigate, Enter to select)</li>
          <li>2. Press Tab to move to Work Order, then select a Work Order to load related service descriptions</li>
          <li>3. Press Tab to move to Service Description, then choose a Service Description from the available options</li>
          <li>4. Press Tab to move to UOM, then select a Unit of Measure (UOM) from the available options</li>
          <li>5. If applicable, select a Sub Agency Name for Work Order Out data module</li>
          <li>6. Press Tab to move to the Search button, then press Enter or Space to view all production records for the selected criteria</li>
          <li>7. Use the Clear button in the search results to reset the search and return to the filter selection</li>
          <li>
            8. **ENHANCED:** Client Names, Work Orders, Service Descriptions, and UOMs are sourced from BITS Purchase Order (BITS), Meter Module (MTR), and Work Order Out (WOO) databases
          </li>
          <li>9. **ENHANCED:** Search results display records from all sources with source indicators (BITS, MTR, WOO)</li>
          <li>10. Source indicators: (BITS) = BITS Purchase Order, (MTR) = Meter Module, (WOO) = Work Order Out</li>
          <li>11. **SUPPORTED MODULES:** Fabrication, Erection, Alignment, Painting, and various Meter-based modules (Meter, Inch Meter, Square Meter, Cubic Meter) for Fabrication, Erection, Alignment, and Pre-Fabricated Production</li>
          <li>12. **EXISTING:** Inch Meter Fabrication includes diameter (Dia) measurements for precision fabrication</li>
          <li>13. **EXISTING:** Square Meter Fabrication includes width (Width) measurements for area calculations</li>
          <li>14. **EXISTING:** Cubic Meter Fabrication includes width (Width) and height (Height) measurements for volume calculations</li>
          <li>15. **NEW:** Work Order Out module includes Sub Agency Name for specific tracking</li>
        </ul>
      </div>
    </div>
  )
}