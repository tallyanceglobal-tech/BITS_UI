import { toast } from "react-toastify"
import API_NATURAL from "../config/api"

export const handleDirectMoveToErection = async (
  filteredData,
  selectedFiltersDisplay,
  fabricationStages,
  calculateLiveMarkWgt,
  setShowMoveToast,
  setShowMoveToErectionPopup,
  setSelectedMarkNosForErection,
) => {
  try {
    const entriesToMove = [...filteredData]
    if (entriesToMove.length === 0) {
      toast.error("No entries found to move")
      return
    }
    const markQtyHeader = Number(selectedFiltersDisplay.markQty || 0)
    if (markQtyHeader <= 0) {
      toast.error("Mark Quantity must be greater than 0")
      return
    }
    if (!selectedFiltersDisplay.raNo || selectedFiltersDisplay.raNo.trim() === "") {
      toast.error("RA No is required to move to erection")
      return
    }
    const totalMarkedWgtHeader = calculateLiveMarkWgt() * markQtyHeader
    const rowCount = entriesToMove.length
    const distributedTotalMarkedWgt = rowCount > 0 ? totalMarkedWgtHeader / rowCount : 0
    const erectionEntries = entriesToMove.map((item) => ({
      drawingNo: item.drawingNo?.trim() || "",
      markNo: item.markNo?.trim() || "",
      markedQty: markQtyHeader,
      totalMarkedWgt: distributedTotalMarkedWgt.toFixed(3),
      sessionCode: item.sessionCode?.trim() || "",
      sessionName: item.sessionName?.trim() || "",
      sessionWeight: Number(item.sessionWeight) || 0,
      width: Number(item.width) || 0,
      length: Number(item.length) || 0,
      itemQty: Number(item.itemQty) || 0,
      itemWeight: Number(item.itemWeight) || 0,
      totalItemWeight: Number(item.totalItemWeight) || 0,
      orderId: item.orderId || item.attribute1N || null,
      raNo: selectedFiltersDisplay.raNo.trim(),
      tenantId: item.tenantId?.trim() || "DEFAULT_TENANT",
      createdBy: "system",
      lastUpdatedBy: "system",
      status: "erection",
      attribute1V: item.attribute1V?.trim() || null,
      attribute2V: item.attribute2V?.trim() || null,
      attribute3V: item.attribute3V?.trim() || null,
      attribute4V: item.attribute4V?.trim() || null,
      attribute1N: item.attribute1N || null,
      attribute2N: item.attribute2N || null,
      attribute3N: item.attribute3N || null,
      attribute4N: item.attribute4N || null,
      attribute5N: item.attribute5N || null,
      drawingWeight: Number(item.drawingWeight) || null,
      markWeight: Number(item.markWeight) || null,
      cuttingStage: fabricationStages[item.lineId]?.cutting ? "Y" : "N",
      fitUpStage: fabricationStages[item.lineId]?.fitUp ? "Y" : "N",
      weldingStage: fabricationStages[item.lineId]?.welding ? "Y" : "N",
      finishingStage: fabricationStages[item.lineId]?.finishing ? "Y" : "N",
      drawingEntryId: item.lineId,
    }))

    for (const entry of erectionEntries) {
      if (!entry.drawingNo || !entry.markNo) {
        toast.error("All entries must have Drawing No and Mark No")
        return
      }
    }

    console.log("Sending to endpoint:", {
      raNo: selectedFiltersDisplay.raNo,
      entries: erectionEntries,
    })

    const response = await fetch(
      `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/createBulkErectionDrawingEntriesByRaNo/details`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          raNo: selectedFiltersDisplay.raNo,
          entries: erectionEntries,
        }),
      },
    )

    if (response.ok) {
      const result = await response.json()
      console.log("Response from endpoint:", result)
      setShowMoveToast(true)
      setTimeout(() => setShowMoveToast(false), 3000)
      const message = `${result.createdCount} entries created, ${result.updatedCount || 0} entries updated. Total processed: ${result.totalProcessed || entriesToMove.length}`
      toast.success(message)
      setShowMoveToErectionPopup(false)
      setSelectedMarkNosForErection([])
    } else {
      const errorText = await response.text()
      console.error("Error response from endpoint:", errorText)
      toast.error(`Failed to move to erection: ${errorText}`)
    }
  } catch (e) {
    console.error("Error in handleDirectMoveToErection:", e)
    toast.error("Error moving to Erection: " + e.message)
  }
}

export const handleSaveToErection = async (
  selectedMarkNosForErection,
  tableData,
  selectedFiltersDisplay,
  fabricationStages,
  calculateLiveMarkWgt,
  setLoading,
  setShowMoveToast,
  setShowMoveToErectionPopup,
  setSelectedMarkNosForErection,
) => {
  if (selectedMarkNosForErection.length === 0) {
    toast.warning("Please select at least one Mark No.")
    return
  }
  try {
    setLoading(true)
    const entriesToMove = []
    for (const markNo of selectedMarkNosForErection) {
      const entries = tableData.filter((item) => item.markNo === markNo)
      entriesToMove.push(...entries)
    }
    if (entriesToMove.length === 0) {
      toast.error("No entries found for selected Mark Numbers")
      return
    }

    const markQtyHeader = Number(selectedFiltersDisplay.markQty || 0)
    if (markQtyHeader <= 0) {
      toast.error("Mark Quantity must be greater than 0")
      return
    }

    if (!selectedFiltersDisplay.raNo || selectedFiltersDisplay.raNo.trim() === "") {
      toast.error("RA No is required to move to erection")
      return
    }

    const erectionEntries = entriesToMove.map((item) => ({
      drawingNo: item.drawingNo?.trim() || "",
      markNo: item.markNo?.trim() || "",
      markedQty: markQtyHeader,
      totalMarkedWgt: calculateLiveMarkWgt() * markQtyHeader,
      sessionCode: item.sessionCode?.trim() || "",
      sessionName: item.sessionName?.trim() || "",
      sessionWeight: Number(item.sessionWeight) || 0,
      width: Number(item.width) || 0,
      length: Number(item.length) || 0,
      itemQty: Number(item.itemQty) || 0,
      itemWeight: Number(item.itemWeight) || 0,
      totalItemWeight: Number(item.totalItemWeight) || 0,
      orderId: item.orderId || item.attribute1N || null,
      raNo: selectedFiltersDisplay.raNo.trim(),
      tenantId: item.tenantId?.trim() || "DEFAULT_TENANT",
      createdBy: "system",
      lastUpdatedBy: "system",
      status: "erection",
      attribute1V: item.attribute1V?.trim() || null,
      attribute2V: item.attribute2V?.trim() || null,
      attribute3V: item.attribute3V?.trim() || null,
      attribute4V: item.attribute4V?.trim() || null,
      attribute1N: item.attribute1N || null,
      attribute2N: item.attribute2N || null,
      attribute3N: item.attribute3N || null,
      attribute4N: item.attribute4N || null,
      attribute5N: item.attribute5N || null,
      drawingWeight: Number(item.drawingWeight) || null,
      markWeight: Number(item.markWeight) || null,
      cuttingStage: fabricationStages[item.lineId]?.cutting ? "Y" : "N",
      fitUpStage: fabricationStages[item.lineId]?.fitUp ? "Y" : "N",
      weldingStage: fabricationStages[item.lineId]?.welding ? "Y" : "N",
      finishingStage: fabricationStages[item.lineId]?.finishing ? "Y" : "N",
      drawingEntryId: item.lineId,
    }))

    for (const entry of erectionEntries) {
      if (!entry.drawingNo || !entry.markNo) {
        toast.error("All entries must have Drawing No and Mark No")
        return
      }
    }

    console.log("Sending to endpoint:", {
      raNo: selectedFiltersDisplay.raNo,
      entries: erectionEntries,
    })

    const response = await fetch(
      `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/createBulkErectionDrawingEntriesByRaNo/details`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          raNo: selectedFiltersDisplay.raNo,
          entries: erectionEntries,
        }),
      },
    )

    if (response.ok) {
      const result = await response.json()
      console.log("Response from endpoint:", result)
      setShowMoveToast(true)
      setTimeout(() => setShowMoveToast(false), 3000)
      const message = `${result.createdCount} entries created. Total processed: ${entriesToMove.length}`
      toast.success(message)
      setShowMoveToErectionPopup(false)
      setSelectedMarkNosForErection([])
    } else {
      const txt = await response.text()
      console.error("Error response from endpoint:", txt)
      toast.error(`Failed to move to erection: ${txt}`)
    }
  } catch (e) {
    console.error("Error in handleSaveToErection:", e)
    toast.error("Error moving to Erection: " + e.message)
  } finally {
    setLoading(false)
  }
}
