import { toast } from "react-toastify"
import API_NATURAL from "../config/api"

// API Base URLs
const API_BASE_URL2 = "https://195.35.45.56:5522/"
const API_BASE_URL_METER = "https://195.35.45.56:5522/api/V2.0"

export const FabWrapperSearch = ({
  setClientOptions,
  setLoading,
  setWorkOrders,
  setWorkOrderSources,
  selectedWorkOrder,
  workOrderSources,
  setServiceDescriptions,
  setUomOptions,
  setSelectedUOM,
  setDataModuleOptions,
  setSelectedDataModule,
  selectedServiceDescription,
}) => {
  // Fetch clients from the ledger API
  const fetchClients = async () => {
    try {
      console.log("📄 Fetching clients from ledger API...")
      const response = await fetch(`${API_BASE_URL2}api/ledgers`)
      if (response.ok) {
        const data = await response.json()
        console.log("✅ Raw client data from ledger API:", data)
        if (Array.isArray(data) && data.length > 0) {
          const formattedOptions = data.map((ledger) => ({
            value: ledger.ledgerName || ledger.name || `Client_${ledger.id}`,
            label: ledger.ledgerName || ledger.name || `Client ${ledger.id}`,
            clientData: ledger,
          }))
          setClientOptions(formattedOptions)
          console.log("✅ Successfully fetched clients:", formattedOptions)
        } else {
          console.warn("⚠️ No clients found in ledger database")
          setClientOptions([])
          toast.warning("No clients found in database. Please add some clients first.")
        }
      } else {
        console.error("❌ Failed to fetch clients, status:", response.status)
        const errorText = await response.text()
        console.error("Error response:", errorText)
        setClientOptions([])
        toast.error(`Failed to fetch clients: ${response.status} - ${errorText}`)
      }
    } catch (error) {
      console.error("❌ Error fetching clients:", error)
      setClientOptions([])
      toast.error(`Error connecting to server: ${error.message}`)
    }
  }

  // ENHANCED: Fetch work orders from all sources
  const fetchWorkOrders = async () => {
    try {
      setLoading(true)
      console.log("🔄 Fetching work orders from all sources...")

      // Fetch from bits_drawing_entry
      const drawingEntryResponse = await fetch(
        `${API_NATURAL.API_FAB_WRAPPER}/getDistinctWorkOrdersFromDrawingEntry/details`,
      )
      let drawingEntryWorkOrders = []
      if (drawingEntryResponse.ok) {
        drawingEntryWorkOrders = await drawingEntryResponse.json()
        console.log("✅ Drawing Entry work orders:", drawingEntryWorkOrders)
      }

      // Fetch from mtr_module
      const mtrModuleResponse = await fetch(`${API_BASE_URL_METER}/getDistinctWorkOrdersFromMeterModule/details`)
      let mtrModuleWorkOrders = []
      if (mtrModuleResponse.ok) {
        mtrModuleWorkOrders = await mtrModuleResponse.json()
        console.log("✅ MTR Module work orders:", mtrModuleWorkOrders)
      }

      // Fetch from inch_meter_module
      const inchMeterModuleResponse = await fetch(
        `${API_BASE_URL_METER}/getDistinctWorkOrdersFromInchMeterModule/details`,
      )
      let inchMeterModuleWorkOrders = []
      if (inchMeterModuleResponse.ok) {
        inchMeterModuleWorkOrders = await inchMeterModuleResponse.json()
        console.log("✅ Inch Meter Module work orders:", inchMeterModuleWorkOrders)
      }

      // Fetch from square_meter_module
      const squareMeterModuleResponse = await fetch(
        `${API_BASE_URL_METER}/getDistinctWorkOrdersFromSquareMeterModule/details`,
      )
      let squareMeterModuleWorkOrders = []
      if (squareMeterModuleResponse.ok) {
        squareMeterModuleWorkOrders = await squareMeterModuleResponse.json()
        console.log("✅ Square Meter Module work orders:", squareMeterModuleWorkOrders)
      }

      // Fetch from cubic_meter_module
      const cubicMeterModuleResponse = await fetch(
        `${API_BASE_URL_METER}/getDistinctWorkOrdersFromCubicMeterModule/details`,
      )
      let cubicMeterModuleWorkOrders = []
      if (cubicMeterModuleResponse.ok) {
        cubicMeterModuleWorkOrders = await cubicMeterModuleResponse.json()
        console.log("✅ Cubic Meter Module work orders:", cubicMeterModuleWorkOrders)
      }

      // Fetch from pre_fabricated_drawing_entry
      const preFabResponse = await fetch(`${API_BASE_URL_METER}/getDistinctWorkOrdersFromPreFabricatedModule/details`)
      let preFabWorkOrders = []
      if (preFabResponse.ok) {
        preFabWorkOrders = await preFabResponse.json()
        console.log("✅ Pre-fabricated work orders:", preFabWorkOrders)
      }

      // NEW: Fetch from meter_pre_fabricated_drawing_entry
      const meterPreFabResponse = await fetch(`${API_BASE_URL_METER}/getDistinctMeterPreFabricatedWorkOrders/details`)
      let meterPreFabWorkOrders = []
      if (meterPreFabResponse.ok) {
        meterPreFabWorkOrders = await meterPreFabResponse.json()
        console.log("✅ Meter Pre-fabricated work orders:", meterPreFabWorkOrders)
      }

      // Combine and track sources
      const combinedWorkOrders = []
      const sources = {}

      // Add drawing entry work orders
      drawingEntryWorkOrders.forEach((workOrder) => {
        if (workOrder && workOrder.trim() !== "") {
          combinedWorkOrders.push(workOrder)
          sources[workOrder] = sources[workOrder] || []
          sources[workOrder].push("drawing_entry")
        }
      })

      // Add mtr module work orders
      mtrModuleWorkOrders.forEach((workOrder) => {
        if (workOrder && workOrder.trim() !== "") {
          if (!combinedWorkOrders.includes(workOrder)) {
            combinedWorkOrders.push(workOrder)
          }
          sources[workOrder] = sources[workOrder] || []
          sources[workOrder].push("mtr_module")
        }
      })

      // Add inch meter module work orders
      inchMeterModuleWorkOrders.forEach((workOrder) => {
        if (workOrder && workOrder.trim() !== "") {
          if (!combinedWorkOrders.includes(workOrder)) {
            combinedWorkOrders.push(workOrder)
          }
          sources[workOrder] = sources[workOrder] || []
          sources[workOrder].push("inch_meter_module")
        }
      })

      // Add square meter module work orders
      squareMeterModuleWorkOrders.forEach((workOrder) => {
        if (workOrder && workOrder.trim() !== "") {
          if (!combinedWorkOrders.includes(workOrder)) {
            combinedWorkOrders.push(workOrder)
          }
          sources[workOrder] = sources[workOrder] || []
          sources[workOrder].push("square_meter_module")
        }
      })

      // Add cubic meter module work orders
      cubicMeterModuleWorkOrders.forEach((workOrder) => {
        if (workOrder && workOrder.trim() !== "") {
          if (!combinedWorkOrders.includes(workOrder)) {
            combinedWorkOrders.push(workOrder)
          }
          sources[workOrder] = sources[workOrder] || []
          sources[workOrder].push("cubic_meter_module")
        }
      })

      // Add pre-fabricated work orders
      preFabWorkOrders.forEach((workOrder) => {
        if (workOrder && workOrder.trim() !== "") {
          if (!combinedWorkOrders.includes(workOrder)) {
            combinedWorkOrders.push(workOrder)
          }
          sources[workOrder] = sources[workOrder] || []
          sources[workOrder].push("pre_fabricated_module")
        }
      })

      // NEW: Add meter pre-fabricated work orders
      meterPreFabWorkOrders.forEach((workOrder) => {
        if (workOrder && workOrder.trim() !== "") {
          if (!combinedWorkOrders.includes(workOrder)) {
            combinedWorkOrders.push(workOrder)
          }
          sources[workOrder] = sources[workOrder] || []
          sources[workOrder].push("meter_pre_fabricated_module")
        }
      })

      // Sort work orders
      combinedWorkOrders.sort()
      setWorkOrders(combinedWorkOrders)
      setWorkOrderSources(sources)
      console.log("✅ Combined work orders:", combinedWorkOrders)
      console.log("✅ Work order sources:", sources)
    } catch (error) {
      console.error("❌ Error fetching work orders:", error)
      toast.error(`Error fetching work orders: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  // ENHANCED: Fetch service descriptions from all sources
  const fetchServiceDescriptionsByWorkOrder = async (workOrder) => {
    try {
      setLoading(true)
      console.log("📄 Fetching service descriptions for work order:", workOrder)

      // Fetch from bits_po_entry_lines
      const bitsResponse = await fetch(
        `${API_NATURAL.API_FAB_WRAPPER}/getBitsLinesByWorkOrder/details?workOrder=${encodeURIComponent(workOrder)}`,
      )
      let bitsServiceDescs = []
      if (bitsResponse.ok) {
        const data = await bitsResponse.json()
        bitsServiceDescs = data.map((item) => item.serviceDesc).filter((desc) => desc && desc.trim() !== "")
        console.log("✅ Service descriptions from bits_po_entry_lines:", bitsServiceDescs)
      } else {
        console.warn("⚠️ Failed to fetch service descriptions from bits_po_entry_lines, status:", bitsResponse.status)
      }

      // Fetch from mtr_module
      let mtrServiceDescs = []
      const sources = workOrderSources[workOrder] || []
      if (sources.includes("mtr_module")) {
        try {
          const mtrResponse = await fetch(
            `${API_BASE_URL_METER}/getDistinctServiceDescriptionsByWorkOrderFromMeterModule/details?workOrder=${encodeURIComponent(workOrder)}`,
          )
          if (mtrResponse.ok) {
            mtrServiceDescs = await mtrResponse.json()
            console.log("✅ Service descriptions from mtr_module:", mtrServiceDescs)
          } else {
            console.warn("⚠️ Failed to fetch data from mtr_module, status:", mtrResponse.status)
          }
        } catch (error) {
          console.warn("⚠️ Error fetching from mtr_module:", error.message)
        }
      }

      // Fetch from inch_meter_module
      let inchMeterServiceDescs = []
      if (sources.includes("inch_meter_module")) {
        try {
          const inchMeterResponse = await fetch(
            `${API_BASE_URL_METER}/getDistinctServiceDescriptionsByWorkOrderFromInchMeterModule/details?workOrder=${encodeURIComponent(workOrder)}`,
          )
          if (inchMeterResponse.ok) {
            inchMeterServiceDescs = await inchMeterResponse.json()
            console.log("✅ Service descriptions from inch_meter_module:", inchMeterServiceDescs)
          } else {
            console.warn("⚠️ Failed to fetch data from inch_meter_module, status:", inchMeterResponse.status)
          }
        } catch (error) {
          console.warn("⚠️ Error fetching from inch_meter_module:", error.message)
        }
      }

      // Fetch from square_meter_module
      let squareMeterServiceDescs = []
      if (sources.includes("square_meter_module")) {
        try {
          const squareMeterResponse = await fetch(
            `${API_BASE_URL_METER}/getDistinctServiceDescriptionsByWorkOrderFromSquareMeterModule/details?workOrder=${encodeURIComponent(workOrder)}`,
          )
          if (squareMeterResponse.ok) {
            squareMeterServiceDescs = await squareMeterResponse.json()
            console.log("✅ Service descriptions from square_meter_module:", squareMeterServiceDescs)
          } else {
            console.warn("⚠️ Failed to fetch data from square_meter_module, status:", squareMeterResponse.status)
          }
        } catch (error) {
          console.warn("⚠️ Error fetching from square_meter_module:", error.message)
        }
      }

      // Fetch from cubic_meter_module
      let cubicMeterServiceDescs = []
      if (sources.includes("cubic_meter_module")) {
        try {
          const cubicMeterResponse = await fetch(
            `${API_BASE_URL_METER}/getDistinctServiceDescriptionsByWorkOrderFromCubicMeterModule/details?workOrder=${encodeURIComponent(workOrder)}`,
          )
          if (cubicMeterResponse.ok) {
            cubicMeterServiceDescs = await cubicMeterResponse.json()
            console.log("✅ Service descriptions from cubic_meter_module:", cubicMeterServiceDescs)
          } else {
            console.warn("⚠️ Failed to fetch data from cubic_meter_module, status:", cubicMeterResponse.status)
          }
        } catch (error) {
          console.warn("⚠️ Error fetching from cubic_meter_module:", error.message)
        }
      }

      // Fetch from pre_fabricated_drawing_entry
      let preFabServiceDescs = []
      if (sources.includes("pre_fabricated_module")) {
        try {
          const preFabResponse = await fetch(
            `${API_BASE_URL_METER}/getPreFabricatedEntriesByWorkOrder/details?workOrder=${encodeURIComponent(workOrder)}`,
          )
          if (preFabResponse.ok) {
            const preFabData = await preFabResponse.json()
            preFabServiceDescs = [
              ...new Set(
                preFabData.map((item) => item.serviceDescription).filter((desc) => desc && desc.trim() !== ""),
              ),
            ]
            console.log("✅ Service descriptions from pre_fabricated_drawing_entry:", preFabServiceDescs)
          }
        } catch (error) {
          console.warn("⚠️ Error fetching from pre_fabricated_drawing_entry:", error.message)
        }
      }

      // NEW: Fetch from meter_pre_fabricated_drawing_entry
      let meterPreFabServiceDescs = []
      if (sources.includes("meter_pre_fabricated_module")) {
        try {
          const meterPreFabResponse = await fetch(
            `${API_BASE_URL_METER}/getMeterPreFabricatedEntriesByWorkOrder/details?workOrder=${encodeURIComponent(workOrder)}`,
          )
          if (meterPreFabResponse.ok) {
            const meterPreFabData = await meterPreFabResponse.json()
            meterPreFabServiceDescs = [
              ...new Set(
                meterPreFabData.map((item) => item.serviceDescription).filter((desc) => desc && desc.trim() !== ""),
              ),
            ]
            console.log("✅ Service descriptions from meter_pre_fabricated_drawing_entry:", meterPreFabServiceDescs)
          }
        } catch (error) {
          console.warn("⚠️ Error fetching from meter_pre_fabricated_drawing_entry:", error.message)
        }
      }

      const combinedUniqueServiceDescs = [
        ...new Set([
          ...bitsServiceDescs,
          ...mtrServiceDescs,
          ...inchMeterServiceDescs,
          ...squareMeterServiceDescs,
          ...cubicMeterServiceDescs,
          ...preFabServiceDescs,
          ...meterPreFabServiceDescs,
        ]),
      ].sort()

      setServiceDescriptions(combinedUniqueServiceDescs)
      console.log("✅ Combined unique service descriptions:", combinedUniqueServiceDescs)

      if (combinedUniqueServiceDescs.length === 0) {
        toast.warning(`No service descriptions found for work order: ${workOrder}`)
      }
    } catch (error) {
      console.error("❌ Error fetching service descriptions:", error)
      setServiceDescriptions([])
      toast.error(`Error fetching service descriptions: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  // ENHANCED: Update UOM and Data Module based on selected service description
  const updateUOMAndDataModule = async (serviceDesc) => {
    try {
      console.log("📄 Updating UOM and Data Module for service description:", serviceDesc)
      let foundInCubicMeter = false
      let foundInSquareMeter = false
      let foundInInchMeter = false
      let foundInMtr = false
      let foundInPreFab = false
      let foundInMeterPreFab = false
      const sources = workOrderSources[selectedWorkOrder] || []

      // Check pre_fabricated_drawing_entry first
      if (sources.includes("pre_fabricated_module")) {
        try {
          const preFabResponse = await fetch(
            `${API_BASE_URL_METER}/getPreFabricatedEntriesByWorkOrder/details?workOrder=${encodeURIComponent(selectedWorkOrder)}`,
          )
          if (preFabResponse.ok) {
            const preFabData = await preFabResponse.json()
            const preFabServiceEntry = preFabData.find((item) => item.serviceDescription === serviceDesc)
            if (preFabServiceEntry) {
              const uom = preFabServiceEntry.uom || ""
              setUomOptions([uom])
              setSelectedUOM(uom)

              // If UOM is MT, show both Pre Fabrication and Fabrication options
              if (uom === "MT") {
                setDataModuleOptions(["Pre Fabrication", "Fabrication"])
                setSelectedDataModule("Pre Fabrication")
              } else {
                setDataModuleOptions(["Pre Fabrication"])
                setSelectedDataModule("Pre Fabrication")
              }
              console.log("✅ Updated UOM:", uom, "Data Module options for Pre-Fabricated")
              foundInPreFab = true
            }
          }
        } catch (error) {
          console.warn("⚠️ Error fetching from pre_fabricated_drawing_entry for UOM/Data Module:", error.message)
        }
      }

      // NEW: Check meter_pre_fabricated_drawing_entry
      if (!foundInPreFab && sources.includes("meter_pre_fabricated_module")) {
        try {
          const meterPreFabResponse = await fetch(
            `${API_BASE_URL_METER}/getMeterPreFabricatedEntriesByWorkOrder/details?workOrder=${encodeURIComponent(selectedWorkOrder)}`,
          )
          if (meterPreFabResponse.ok) {
            const meterPreFabData = await meterPreFabResponse.json()
            const meterPreFabServiceEntry = meterPreFabData.find((item) => item.serviceDescription === serviceDesc)
            if (meterPreFabServiceEntry) {
              const uom = meterPreFabServiceEntry.uom || ""
              setUomOptions([uom])
              setSelectedUOM(uom)

              // NEW: If UOM is MTR or RM, show Pre Fabricated option in data module
              if (uom === "MTR" || uom === "RM") {
                setDataModuleOptions(["Pre Fabricated", "Fabrication"])
                setSelectedDataModule("Pre Fabricated")
              } else {
                setDataModuleOptions(["Pre Fabricated"])
                setSelectedDataModule("Pre Fabricated")
              }
              console.log("✅ Updated UOM:", uom, "Data Module options for Meter Pre-Fabricated")
              foundInMeterPreFab = true
            }
          }
        } catch (error) {
          console.warn("⚠️ Error fetching from meter_pre_fabricated_drawing_entry for UOM/Data Module:", error.message)
        }
      }

      // Try to get UOM and Data Module from cubic_meter_module
      if (!foundInPreFab && !foundInMeterPreFab && sources.includes("cubic_meter_module")) {
        try {
          const cubicMeterResponse = await fetch(
            `${API_BASE_URL_METER}/getCubicMeterModulesByWorkOrder/details?workOrder=${encodeURIComponent(selectedWorkOrder)}`,
          )
          if (cubicMeterResponse.ok) {
            const cubicMeterData = await cubicMeterResponse.json()
            const cubicMeterServiceEntry = cubicMeterData.find((item) => item.serviceDescription === serviceDesc)
            if (cubicMeterServiceEntry) {
              const uom = cubicMeterServiceEntry.uom || ""
              const dataModule = cubicMeterServiceEntry.dataModule || ""
              setUomOptions([uom])
              setSelectedUOM(uom)
              setDataModuleOptions([dataModule])
              setSelectedDataModule(dataModule)
              console.log("✅ Updated UOM:", uom, "Data Module:", dataModule, "from Cubic Meter Module")
              foundInCubicMeter = true
            }
          }
        } catch (error) {
          console.warn("⚠️ Error fetching from cubic_meter_module for UOM/Data Module:", error.message)
        }
      }

      // Then try square_meter_module if not found in cubic_meter_module
      if (!foundInPreFab && !foundInMeterPreFab && !foundInCubicMeter && sources.includes("square_meter_module")) {
        try {
          const squareMeterResponse = await fetch(
            `${API_BASE_URL_METER}/getSquareMeterModulesByWorkOrder/details?workOrder=${encodeURIComponent(selectedWorkOrder)}`,
          )
          if (squareMeterResponse.ok) {
            const squareMeterData = await squareMeterResponse.json()
            const squareMeterServiceEntry = squareMeterData.find((item) => item.serviceDescription === serviceDesc)
            if (squareMeterServiceEntry) {
              const uom = squareMeterServiceEntry.uom || ""
              const dataModule = squareMeterServiceEntry.dataModule || ""
              setUomOptions([uom])
              setSelectedUOM(uom)
              setDataModuleOptions([dataModule])
              setSelectedDataModule(dataModule)
              console.log("✅ Updated UOM:", uom, "Data Module:", dataModule, "from Square Meter Module")
              foundInSquareMeter = true
            }
          }
        } catch (error) {
          console.warn("⚠️ Error fetching from square_meter_module for UOM/Data Module:", error.message)
        }
      }

      // Then try inch_meter_module if not found in cubic_meter_module or square_meter_module
      if (
        !foundInPreFab &&
        !foundInMeterPreFab &&
        !foundInCubicMeter &&
        !foundInSquareMeter &&
        sources.includes("inch_meter_module")
      ) {
        try {
          const inchMeterResponse = await fetch(
            `${API_BASE_URL_METER}/getInchMeterModulesByWorkOrder/details?workOrder=${encodeURIComponent(selectedWorkOrder)}`,
          )
          if (inchMeterResponse.ok) {
            const inchMeterData = await inchMeterResponse.json()
            const inchMeterServiceEntry = inchMeterData.find((item) => item.serviceDescription === serviceDesc)
            if (inchMeterServiceEntry) {
              const uom = inchMeterServiceEntry.uom || ""
              const dataModule = inchMeterServiceEntry.dataModule || ""
              setUomOptions([uom])
              setSelectedUOM(uom)
              setDataModuleOptions([dataModule])
              setSelectedDataModule(dataModule)
              console.log("✅ Updated UOM:", uom, "Data Module:", dataModule, "from Inch Meter Module")
              foundInInchMeter = true
            }
          }
        } catch (error) {
          console.warn("⚠️ Error fetching from inch_meter_module for UOM/Data Module:", error.message)
        }
      }

      // Then try mtr_module if not found in cubic_meter_module, square_meter_module or inch_meter_module
      if (
        !foundInPreFab &&
        !foundInMeterPreFab &&
        !foundInCubicMeter &&
        !foundInSquareMeter &&
        !foundInInchMeter &&
        sources.includes("mtr_module")
      ) {
        try {
          const mtrResponse = await fetch(
            `${API_BASE_URL_METER}/getMeterModulesByWorkOrder/details?workOrder=${encodeURIComponent(selectedWorkOrder)}`,
          )
          if (mtrResponse.ok) {
            const mtrData = await mtrResponse.json()
            const mtrServiceEntry = mtrData.find((item) => item.serviceDescription === serviceDesc)
            if (mtrServiceEntry) {
              const uom = mtrServiceEntry.uom || ""
              const dataModule = mtrServiceEntry.dataModule || ""
              setUomOptions([uom])
              setSelectedUOM(uom)
              setDataModuleOptions([dataModule])
              setSelectedDataModule(dataModule)
              console.log("✅ Updated UOM:", uom, "Data Module:", dataModule, "from MTR Module")
              foundInMtr = true
            }
          }
        } catch (error) {
          console.warn("⚠️ Error fetching from mtr_module for UOM/Data Module:", error.message)
        }
      }

      // If not found in any module, fall back to bits_po_entry_lines
      if (
        !foundInPreFab &&
        !foundInMeterPreFab &&
        !foundInCubicMeter &&
        !foundInSquareMeter &&
        !foundInInchMeter &&
        !foundInMtr
      ) {
        const bitsResponse = await fetch(
          `${API_NATURAL.API_FAB_WRAPPER}/getBitsLinesByWorkOrder/details?workOrder=${encodeURIComponent(selectedWorkOrder)}`,
        )
        if (bitsResponse.ok) {
          const data = await bitsResponse.json()
          const serviceEntry = data.find((item) => item.serviceDesc === serviceDesc)
          if (serviceEntry) {
            const uom = serviceEntry.uom || ""
            setUomOptions([uom])
            setSelectedUOM(uom)
            let dataModule = ""
            if (uom === "MTR") {
              dataModule = "Meters"
            } else if (uom === "RM") {
              dataModule = "Running Meters"
            } else if (uom === "INM") {
              dataModule = "Inch Meter"
            } else if (uom === "SQM") {
              dataModule = "Square Meters"
            } else if (uom === "CUM") {
              dataModule = "Cubic Meters"
            } else {
              dataModule = parseDataModuleFromServiceDesc(serviceDesc)
            }
            setDataModuleOptions([dataModule])
            setSelectedDataModule(dataModule)
            console.log("✅ Updated UOM:", uom, "Data Module:", dataModule, "from Bits PO Entry Lines")
          } else {
            console.warn("⚠️ Service entry not found in bits_po_entry_lines for:", serviceDesc)
            setUomOptions([])
            setSelectedUOM("")
            setDataModuleOptions([])
            setSelectedDataModule("")
          }
        } else {
          console.warn("⚠️ Failed to fetch from bits_po_entry_lines, status:", bitsResponse.status)
          setUomOptions([])
          setSelectedUOM("")
          setDataModuleOptions([])
          setSelectedDataModule("")
        }
      }
    } catch (error) {
      console.error("❌ Error updating UOM and Data Module:", error)
      setUomOptions([])
      setSelectedUOM("")
      setDataModuleOptions([])
      setSelectedDataModule("")
    }
  }

  return { fetchClients, fetchWorkOrders, fetchServiceDescriptionsByWorkOrder, updateUOMAndDataModule }
}