export const UtilityFunctions = () => {
  // Parse data module from service description prefix
  const parseDataModuleFromServiceDesc = (serviceDesc) => {
    if (!serviceDesc) return ""
    const upperDesc = serviceDesc.toUpperCase()
    if (upperDesc.startsWith("FABRC")) {
      return "Fabrication"
    } else if (upperDesc.startsWith("ERECT")) {
      return "Erection"
    } else if (upperDesc.startsWith("ALGN")) {
      return "Alignment"
    } else if (upperDesc.startsWith("PAINT")) {
      return "Painting"
    } else {
      const firstPart = serviceDesc.split(":")[0]?.trim()
      if (firstPart) {
        if (firstPart.toUpperCase().includes("FAB")) return "Fabrication"
        if (firstPart.toUpperCase().includes("ERE")) return "Erection"
        if (firstPart.toUpperCase().includes("ALG")) return "Alignment"
        if (firstPart.toUpperCase().includes("PAI")) return "Painting"
      }
      return "Fabrication"
    }
  }

  // ENHANCED: Get work order display label with source indicator
  const getWorkOrderDisplayLabel = (workOrder, workOrderSources) => {
    const sources = workOrderSources[workOrder] || []
    if (sources.length === 0) return workOrder
    if (sources.length === 7) {
      return `${workOrder} (All)`
    } else if (sources.length === 6) {
      if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (DE+MTR+INM+SQM+CUM+PRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+MTR+INM+SQM+CUM+MPRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("pre_fabricated_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+MTR+INM+SQM+PRE+MPRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+MTR+INM+CUM+PRE+MPRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+MTR+SQM+CUM+PRE+MPRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+INM+SQM+CUM+PRE+MPRE)`
      } else if (
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (MTR+INM+SQM+CUM+PRE+MPRE)`
      }
    } else if (sources.length === 5) {
      if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module")
      ) {
        return `${workOrder} (DE+MTR+INM+SQM+CUM)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (DE+MTR+INM+SQM+PRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+MTR+INM+SQM+MPRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (DE+MTR+INM+CUM+PRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+MTR+INM+CUM+MPRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (DE+MTR+SQM+CUM+PRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+MTR+SQM+CUM+MPRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (DE+INM+SQM+CUM+PRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+INM+SQM+CUM+MPRE)`
      } else if (
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (MTR+INM+SQM+CUM+PRE)`
      } else if (
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (MTR+INM+SQM+CUM+MPRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("pre_fabricated_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+MTR+INM+PRE+MPRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("pre_fabricated_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+MTR+SQM+PRE+MPRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+MTR+CUM+PRE+MPRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("pre_fabricated_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+INM+SQM+PRE+MPRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("inch_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+INM+CUM+PRE+MPRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+SQM+CUM+PRE+MPRE)`
      } else if (
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("pre_fabricated_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (MTR+INM+SQM+PRE+MPRE)`
      } else if (
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (MTR+INM+CUM+PRE+MPRE)`
      } else if (
        sources.includes("mtr_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (MTR+SQM+CUM+PRE+MPRE)`
      } else if (
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (INM+SQM+CUM+PRE+MPRE)`
      }
    } else if (sources.length === 4) {
      if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module")
      ) {
        return `${workOrder} (DE+MTR+INM+SQM)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("cubic_meter_module")
      ) {
        return `${workOrder} (DE+MTR+INM+CUM)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module")
      ) {
        return `${workOrder} (DE+MTR+SQM+CUM)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module")
      ) {
        return `${workOrder} (DE+INM+SQM+CUM)`
      } else if (
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module")
      ) {
        return `${workOrder} (MTR+INM+SQM+CUM)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (DE+MTR+INM+PRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+MTR+INM+MPRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (DE+MTR+SQM+PRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+MTR+SQM+MPRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (DE+MTR+CUM+PRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+MTR+CUM+MPRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (DE+INM+SQM+PRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+INM+SQM+MPRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("inch_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (DE+INM+CUM+PRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("inch_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+INM+CUM+MPRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (DE+SQM+CUM+PRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+SQM+CUM+MPRE)`
      } else if (
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (MTR+INM+SQM+PRE)`
      } else if (
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (MTR+INM+SQM+MPRE)`
      } else if (
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (MTR+INM+CUM+PRE)`
      } else if (
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (MTR+INM+CUM+MPRE)`
      } else if (
        sources.includes("mtr_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (MTR+SQM+CUM+PRE)`
      } else if (
        sources.includes("mtr_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (MTR+SQM+CUM+MPRE)`
      } else if (
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (INM+SQM+CUM+PRE)`
      } else if (
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (INM+SQM+CUM+MPRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("pre_fabricated_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+PRE+MPRE)`
      } else if (
        sources.includes("mtr_module") &&
        sources.includes("pre_fabricated_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (MTR+PRE+MPRE)`
      } else if (
        sources.includes("inch_meter_module") &&
        sources.includes("pre_fabricated_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (INM+PRE+MPRE)`
      } else if (
        sources.includes("square_meter_module") &&
        sources.includes("pre_fabricated_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (SQM+PRE+MPRE)`
      } else if (
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (CUM+PRE+MPRE)`
      }
    } else if (sources.length === 3) {
      if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module")
      ) {
        return `${workOrder} (DE+MTR+INM)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("square_meter_module")
      ) {
        return `${workOrder} (DE+MTR+SQM)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("cubic_meter_module")
      ) {
        return `${workOrder} (DE+MTR+CUM)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module")
      ) {
        return `${workOrder} (DE+INM+SQM)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("inch_meter_module") &&
        sources.includes("cubic_meter_module")
      ) {
        return `${workOrder} (DE+INM+CUM)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module")
      ) {
        return `${workOrder} (DE+SQM+CUM)`
      } else if (
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module")
      ) {
        return `${workOrder} (MTR+INM+SQM)`
      } else if (
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("cubic_meter_module")
      ) {
        return `${workOrder} (MTR+INM+CUM)`
      } else if (
        sources.includes("mtr_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module")
      ) {
        return `${workOrder} (MTR+SQM+CUM)`
      } else if (
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module")
      ) {
        return `${workOrder} (INM+SQM+CUM)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (DE+MTR+PRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("mtr_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+MTR+MPRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("inch_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (DE+INM+PRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("inch_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+INM+MPRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("square_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (DE+SQM+PRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("square_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+SQM+MPRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (DE+CUM+PRE)`
      } else if (
        sources.includes("drawing_entry") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (DE+CUM+MPRE)`
      } else if (
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (MTR+INM+PRE)`
      } else if (
        sources.includes("mtr_module") &&
        sources.includes("inch_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (MTR+INM+MPRE)`
      } else if (
        sources.includes("mtr_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (MTR+SQM+PRE)`
      } else if (
        sources.includes("mtr_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (MTR+SQM+MPRE)`
      } else if (
        sources.includes("mtr_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (MTR+CUM+PRE)`
      } else if (
        sources.includes("mtr_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (MTR+CUM+MPRE)`
      } else if (
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (INM+SQM+PRE)`
      } else if (
        sources.includes("inch_meter_module") &&
        sources.includes("square_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (INM+SQM+MPRE)`
      } else if (
        sources.includes("inch_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (INM+CUM+PRE)`
      } else if (
        sources.includes("inch_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (INM+CUM+MPRE)`
      } else if (
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("pre_fabricated_module")
      ) {
        return `${workOrder} (SQM+CUM+PRE)`
      } else if (
        sources.includes("square_meter_module") &&
        sources.includes("cubic_meter_module") &&
        sources.includes("meter_pre_fabricated_module")
      ) {
        return `${workOrder} (SQM+CUM+MPRE)`
      } else if (sources.includes("pre_fabricated_module") && sources.includes("meter_pre_fabricated_module")) {
        return `${workOrder} (PRE+MPRE)`
      }
    } else if (sources.length === 2) {
      if (sources.includes("drawing_entry") && sources.includes("mtr_module")) {
        return `${workOrder} (DE+MTR)`
      } else if (sources.includes("drawing_entry") && sources.includes("inch_meter_module")) {
        return `${workOrder} (DE+INM)`
      } else if (sources.includes("drawing_entry") && sources.includes("square_meter_module")) {
        return `${workOrder} (DE+SQM)`
      } else if (sources.includes("drawing_entry") && sources.includes("cubic_meter_module")) {
        return `${workOrder} (DE+CUM)`
      } else if (sources.includes("mtr_module") && sources.includes("inch_meter_module")) {
        return `${workOrder} (MTR+INM)`
      } else if (sources.includes("mtr_module") && sources.includes("square_meter_module")) {
        return `${workOrder} (MTR+SQM)`
      } else if (sources.includes("mtr_module") && sources.includes("cubic_meter_module")) {
        return `${workOrder} (MTR+CUM)`
      } else if (sources.includes("inch_meter_module") && sources.includes("square_meter_module")) {
        return `${workOrder} (INM+SQM)`
      } else if (sources.includes("inch_meter_module") && sources.includes("cubic_meter_module")) {
        return `${workOrder} (INM+CUM)`
      } else if (sources.includes("square_meter_module") && sources.includes("cubic_meter_module")) {
        return `${workOrder} (SQM+CUM)`
      } else if (sources.includes("drawing_entry") && sources.includes("pre_fabricated_module")) {
        return `${workOrder} (DE+PRE)`
      } else if (sources.includes("drawing_entry") && sources.includes("meter_pre_fabricated_module")) {
        return `${workOrder} (DE+MPRE)`
      } else if (sources.includes("mtr_module") && sources.includes("pre_fabricated_module")) {
        return `${workOrder} (MTR+PRE)`
      } else if (sources.includes("mtr_module") && sources.includes("meter_pre_fabricated_module")) {
        return `${workOrder} (MTR+MPRE)`
      } else if (sources.includes("inch_meter_module") && sources.includes("pre_fabricated_module")) {
        return `${workOrder} (INM+PRE)`
      } else if (sources.includes("inch_meter_module") && sources.includes("meter_pre_fabricated_module")) {
        return `${workOrder} (INM+MPRE)`
      } else if (sources.includes("square_meter_module") && sources.includes("pre_fabricated_module")) {
        return `${workOrder} (SQM+PRE)`
      } else if (sources.includes("square_meter_module") && sources.includes("meter_pre_fabricated_module")) {
        return `${workOrder} (SQM+MPRE)`
      } else if (sources.includes("cubic_meter_module") && sources.includes("pre_fabricated_module")) {
        return `${workOrder} (CUM+PRE)`
      } else if (sources.includes("cubic_meter_module") && sources.includes("meter_pre_fabricated_module")) {
        return `${workOrder} (CUM+MPRE)`
      } else if (sources.includes("pre_fabricated_module") && sources.includes("meter_pre_fabricated_module")) {
        return `${workOrder} (PRE+MPRE)`
      }
    } else if (sources.length === 1) {
      if (sources.includes("drawing_entry")) {
        return `${workOrder} (DE)`
      } else if (sources.includes("mtr_module")) {
        return `${workOrder} (MTR)`
      } else if (sources.includes("inch_meter_module")) {
        return `${workOrder} (INM)`
      } else if (sources.includes("square_meter_module")) {
        return `${workOrder} (SQM)`
      } else if (sources.includes("cubic_meter_module")) {
        return `${workOrder} (CUM)`
      } else if (sources.includes("pre_fabricated_module")) {
        return `${workOrder} (PRE)`
      } else if (sources.includes("meter_pre_fabricated_module")) {
        return `${workOrder} (MPRE)`
      }
    }
    return workOrder
  }

  return { parseDataModuleFromServiceDesc, getWorkOrderDisplayLabel }
}