// deduplicateResults.js
export const deduplicateResults = (searchResults, isPrefabricatedTable = false) => {
  // Create a map to store unique rows based on a key
  const uniqueRowsMap = new Map();

  // Iterate through search results
  searchResults.forEach((row) => {
    const dataSource = row.dataSource || "unknown";

    // Generate a unique key based on data source and relevant fields
    let uniqueKey;
    if (isPrefabricatedTable) {
      // For PrefabricatedTable data sources
      switch (dataSource) {
        case "post_meter_pre_fabricated_module":
        case "post_inch_meter_pre_fabricated_module":
        case "post_square_meter_pre_fabricated_module":
        case "post_cubic_meter_pre_fabricated_module":
          uniqueKey = `${dataSource}_${row.drawingNo || "-"}_${row.markNo || "-"}_${row.markQty || 0}_${row.vehicleNumber || "-"}_${row.plotNumber || "-"}_${row.loadNumber || "-"}_${row.eachMarkLength || "0.000"}_${row.totalMarkLength || "0.000"}_${row.remarks || "-"}`;
          break;
        default:
          uniqueKey = `${dataSource}_${row.drawingNo || "-"}_${row.markNo || "-"}`;
          break;
      }
    } else {
      // For CombinedResultsTable and SearchResultsTable data sources
      switch (dataSource) {
        case "fabrication_drawing_entry":
          uniqueKey = `${dataSource}_${row.drawingNo || "-"}_${row.markNo || "-"}_${row.markedQty || 0}_${row.totalMarkedWgt || "0.000"}`;
          break;
        case "mtr_fab_module":
        case "inch_meter_fab_module":
        case "square_meter_fab_module":
        case "cubic_meter_fab_module":
        case "post_meter_pre_fabricated_module":
        case "post_inch_meter_pre_fabricated_module":
        case "post_square_meter_pre_fabricated_module":
        case "post_cubic_meter_pre_fabricated_module":
          uniqueKey = `${dataSource}_${row.drawingNo || "-"}_${row.markNo || "-"}_${row.eachMarkLength || "0.000"}_${row.markQty || 0}_${row.totalMarkLength || "0.000"}`;
          break;
        default:
          uniqueKey = `${dataSource}_${row.drawingNo || "-"}_${row.markNo || "-"}`;
          break;
      }
    }

    // Only add the row if it hasn't been seen before
    if (!uniqueRowsMap.has(uniqueKey)) {
      uniqueRowsMap.set(uniqueKey, row);
    }
  });

  // Convert map values back to an array
  return Array.from(uniqueRowsMap.values());
};