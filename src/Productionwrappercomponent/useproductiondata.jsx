import { toast } from "react-toastify"
import API_NATURAL from "../config/api"

export const useProductionData = ({
  setLoading,
  setClientOptions,
  setWorkOrders,
  setServiceDescriptions,
  setRaNumbers,
  setWorkOrderSources,
  setServiceDescSources,
  setRaNumberSources,
  setSearchResults,
  setShowSearchResults,
  workOrderSources,
  serviceDescSources,
  raNumberSources,
}) => {
  const fetchClients = async () => {
    try {
      console.log("🔄 Fetching client names (plant locations) from bits_po_entry_header...")
      setLoading(true)

      const response = await fetch(`${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctPlantLocationsAsClients/details`)
      if (response.ok) {
        const data = await response.json()
        console.log("✅ Raw client data from bits_po_entry_header:", data)

        if (Array.isArray(data) && data.length > 0) {
          const formattedOptions = data.map((plantLocation) => ({
            value: plantLocation,
            label: plantLocation,
          }))
          setClientOptions(formattedOptions)
          console.log("✅ Successfully fetched client names:", formattedOptions)
        } else {
          console.warn("⚠️ No client names found in bits_po_entry_header")
          setClientOptions([])
          toast.warning("No client names found in database. Please add some plant locations first.")
        }
      } else {
        console.error("❌ Failed to fetch client names, status:", response.status)
        const errorText = await response.text()
        console.error("Error response:", errorText)
        setClientOptions([])
        toast.error(`Failed to fetch client names: ${response.status} - ${errorText}`)
      }
    } catch (error) {
      console.error("❌ Error fetching client names:", error)
      setClientOptions([])
      toast.error(`Error connecting to server: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  // Fetch work orders by selected plant location (client name)
  const fetchCombinedWorkOrders = async (selectedClientName = "") => {
    try {
      setLoading(true)
      console.log("🔄 Fetching work orders for client:", selectedClientName)

      if (!selectedClientName) {
        setWorkOrders([])
        setWorkOrderSources({})
        return
      }

      const response = await fetch(
        `${API_NATURAL.API_USE_PRODUCTION_DATA}/getWorkOrdersByPlantLocation/details?plantLocation=${encodeURIComponent(selectedClientName)}`,
      )
      if (response.ok) {
        const workOrders = await response.json()
        console.log("✅ Work orders for client:", workOrders)

        const sourcesMap = {}
        workOrders.forEach((workOrder) => {
          sourcesMap[workOrder] = ["bits_po_entry_header"]
        })

        setWorkOrders(workOrders)
        setWorkOrderSources(sourcesMap)
        console.log("✅ Work orders set:", workOrders)
      } else {
        console.error("❌ Failed to fetch work orders")
        setWorkOrders([])
        setWorkOrderSources({})
        toast.error("Failed to fetch work orders")
      }
    } catch (error) {
      console.error("❌ Error fetching work orders:", error)
      setWorkOrders([])
      setWorkOrderSources({})
      toast.error(`Error fetching work orders: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  // Fetch service descriptions from bits_po_entry_lines based on work order
  const fetchCombinedServiceDescriptionsByWorkOrder = async (workOrder) => {
    try {
      setLoading(true)
      console.log("🔄 Fetching service descriptions for work order:", workOrder)

      if (!workOrder) {
        setServiceDescriptions([])
        setServiceDescSources({})
        return
      }

      const response = await fetch(
        `${API_NATURAL.API_USE_PRODUCTION_DATA}/getServiceDescriptionsByWorkOrder/details?workOrder=${encodeURIComponent(workOrder)}`,
      )
      if (response.ok) {
        const serviceDescriptions = await response.json()
        console.log("✅ Service descriptions for work order:", serviceDescriptions)

        const sourcesMap = {}
        serviceDescriptions.forEach((serviceDesc) => {
          sourcesMap[serviceDesc] = ["bits_po_entry_lines"]
        })

        setServiceDescriptions(serviceDescriptions)
        setServiceDescSources(sourcesMap)
        console.log("✅ Service descriptions set:", serviceDescriptions)
      } else {
        console.error("❌ Failed to fetch service descriptions")
        setServiceDescriptions([])
        setServiceDescSources({})
        toast.error("Failed to fetch service descriptions")
      }
    } catch (error) {
      console.error("❌ Error fetching service descriptions:", error)
      setServiceDescriptions([])
      setServiceDescSources({})
      toast.error(`Error fetching service descriptions: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  // Fetch RA numbers from fabrication_drawing_entry based on work order
  const fetchCombinedRaNumbersByWorkOrder = async (workOrder, serviceDescription = "") => {
    try {
      setLoading(true)
      console.log("🔄 Fetching RA numbers for work order:", workOrder)

      if (!workOrder) {
        setRaNumbers([])
        setRaNumberSources({})
        return
      }

      const response = await fetch(
        `${API_NATURAL.API_USE_PRODUCTION_DATA}/getRaNumbersByWorkOrder/details?workOrder=${encodeURIComponent(workOrder)}`,
      )
      if (response.ok) {
        const raNumbers = await response.json()
        console.log("✅ RA numbers for work order:", raNumbers)

        const sourcesMap = {}
        raNumbers.forEach((raNo) => {
          sourcesMap[raNo] = ["fabrication_drawing_entry"]
        })

        setRaNumbers(raNumbers)
        setRaNumberSources(sourcesMap)
        console.log("✅ RA numbers set:", raNumbers)
      } else {
        console.error("❌ Failed to fetch RA numbers")
        setRaNumbers([])
        setRaNumberSources({})
        toast.error("Failed to fetch RA numbers")
      }
    } catch (error) {
      console.error("❌ Error fetching RA numbers:", error)
      setRaNumbers([])
      setRaNumberSources({})
      toast.error(`Error fetching RA numbers: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  // Handle search from fabrication_drawing_entry
  const handleSearch = async (selectedWorkOrder, selectedServiceDescription, selectedRaNo) => {
    try {
      setLoading(true)
      console.log("🔄 Searching fabrication entries with:", {
        workOrder: selectedWorkOrder,
        serviceDescription: selectedServiceDescription,
        raNo: selectedRaNo,
      })

      const response = await fetch(
        `${API_NATURAL.API_USE_PRODUCTION_DATA}/searchFabricationEntriesByWorkOrderAndRaNo/details?workOrder=${encodeURIComponent(selectedWorkOrder)}&raNo=${encodeURIComponent(selectedRaNo)}`,
      )

      if (response.ok) {
        const results = await response.json()
        console.log("✅ Search results:", results)

        setSearchResults(results)
        setShowSearchResults(true)

        if (results.length > 0) {
          toast.success(`Found ${results.length} records for RA NO: ${selectedRaNo}`)
        } else {
          toast.info("No records found for the selected criteria")
        }
      } else {
        console.error("❌ Failed to search fabrication entries")
        setSearchResults([])
        setShowSearchResults(false)
        toast.error("Failed to search fabrication entries")
      }
    } catch (error) {
      console.error("❌ Error during search:", error)
      setSearchResults([])
      setShowSearchResults(false)
      toast.error(`Search error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  // Simple display label functions (no source indicators needed for new flow)
  const getWorkOrderDisplayLabel = (workOrder) => workOrder || ""
  const getServiceDescDisplayLabel = (serviceDesc) => serviceDesc || ""
  const getRaNoDisplayLabel = (raNo) => raNo || ""

  // NEW COMBINED FUNCTIONS - Fetch from ALL sources including Square and Cubic Meter Pre-Fabricated modules

  // Fetch combined client names from all sources
  const fetchAllClients = async () => {
    try {
      console.log("🔄 Fetching client names from ALL sources...")
      setLoading(true)

      // Fetch from bits_po_entry_header
      const bitsResponse = await fetch(
        `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctPlantLocationsAsClients/details`,
      )
      let bitsClients = []
      if (bitsResponse.ok) {
        bitsClients = await bitsResponse.json()
        console.log("✅ Clients from bits_po_entry_header:", bitsClients)
      }

      // Fetch from mtr_fab_module
      const mtrResponse = await fetch(`${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctClientNamesFromMtrFab/details`)
      let mtrClients = []
      if (mtrResponse.ok) {
        mtrClients = await mtrResponse.json()
        console.log("✅ Clients from mtr_fab_module:", mtrClients)
      }

      // Fetch from inch_meter_fab_module
      const inchResponse = await fetch(
        `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctClientNamesFromInchMeterFab/details`,
      )
      let inchClients = []
      if (inchResponse.ok) {
        inchClients = await inchResponse.json()
        console.log("✅ Clients from inch_meter_fab_module:", inchClients)
      }

      // Fetch from square_meter_fab_module
      const squareResponse = await fetch(
        `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctClientNamesFromSquareMeterFab/details`,
      )
      let squareClients = []
      if (squareResponse.ok) {
        squareClients = await squareResponse.json()
        console.log("✅ Clients from square_meter_fab_module:", squareClients)
      }

      // Fetch from cubic_meter_fab_module
      const cubicResponse = await fetch(
        `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctClientNamesFromCubicMeterFab/details`,
      )
      let cubicClients = []
      if (cubicResponse.ok) {
        cubicClients = await cubicResponse.json()
        console.log("✅ Clients from cubic_meter_fab_module:", cubicClients)
      }

      // Fetch from post_meter_pre_fabricated_module
      const postMeterPreFabResponse = await fetch(
        `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctClientNamesFromPostMeterPreFab/details`,
      )
      let postMeterPreFabClients = []
      if (postMeterPreFabResponse.ok) {
        postMeterPreFabClients = await postMeterPreFabResponse.json()
        console.log("✅ Clients from post_meter_pre_fabricated_module:", postMeterPreFabClients)
      }

      // Fetch from post_inch_meter_pre_fabricated_module
      const postInchMeterPreFabResponse = await fetch(
        `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctClientNamesFromPostInchMeterPreFab/details`,
      )
      let postInchMeterPreFabClients = []
      if (postInchMeterPreFabResponse.ok) {
        postInchMeterPreFabClients = await postInchMeterPreFabResponse.json()
        console.log("✅ Clients from post_inch_meter_pre_fabricated_module:", postInchMeterPreFabClients)
      }

      // NEW: Fetch from post_square_meter_pre_fabricated_module
      const postSquareMeterPreFabResponse = await fetch(
        `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctClientNamesFromPostSquareMeterPreFab/details`,
      )
      let postSquareMeterPreFabClients = []
      if (postSquareMeterPreFabResponse.ok) {
        postSquareMeterPreFabClients = await postSquareMeterPreFabResponse.json()
        console.log("✅ Clients from post_square_meter_pre_fabricated_module:", postSquareMeterPreFabClients)
      }

      // NEW: Fetch from post_cubic_meter_pre_fabricated_module
      const postCubicMeterPreFabResponse = await fetch(
        `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctClientNamesFromPostCubicMeterPreFab/details`,
      )
      let postCubicMeterPreFabClients = []
      if (postCubicMeterPreFabResponse.ok) {
        postCubicMeterPreFabClients = await postCubicMeterPreFabResponse.json()
        console.log("✅ Clients from post_cubic_meter_pre_fabricated_module:", postCubicMeterPreFabClients)
      }

      // Combine all clients and remove duplicates
      const allClients = [
        ...new Set([
          ...bitsClients,
          ...mtrClients,
          ...inchClients,
          ...squareClients,
          ...cubicClients,
          ...postMeterPreFabClients,
          ...postInchMeterPreFabClients,
          ...postSquareMeterPreFabClients,
          ...postCubicMeterPreFabClients,
        ]),
      ]
      console.log("✅ Combined clients from all sources:", allClients)

      if (allClients.length > 0) {
        const formattedOptions = allClients.map((clientName) => ({
          value: clientName,
          label: clientName,
        }))
        setClientOptions(formattedOptions)
        console.log("✅ Successfully fetched combined client names:", formattedOptions)
      } else {
        setClientOptions([])
        toast.warning("No client names found in any table.")
      }
    } catch (error) {
      console.error("❌ Error fetching combined client names:", error)
      setClientOptions([])
      toast.error(`Error fetching client names: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  // Fetch combined work orders from all sources for selected client
  const fetchAllWorkOrders = async (selectedClientName = "") => {
    try {
      setLoading(true)
      console.log("🔄 Fetching work orders from ALL sources for client:", selectedClientName)

      if (!selectedClientName) {
        setWorkOrders([])
        setWorkOrderSources({})
        return
      }

      let allWorkOrders = []
      const sourcesMap = {}

      // Fetch from bits_po_entry_header
      try {
        const bitsResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getWorkOrdersByPlantLocation/details?plantLocation=${encodeURIComponent(selectedClientName)}`,
        )
        if (bitsResponse.ok) {
          const bitsWorkOrders = await bitsResponse.json()
          bitsWorkOrders.forEach((workOrder) => {
            if (!sourcesMap[workOrder]) sourcesMap[workOrder] = []
            sourcesMap[workOrder].push("bits_po_entry_header")
          })
          allWorkOrders = [...allWorkOrders, ...bitsWorkOrders]
        }
      } catch (error) {
        console.warn("Could not fetch from bits_po_entry_header:", error.message)
      }

      // Fetch from mtr_fab_module
      try {
        const mtrResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctWorkOrdersFromMtrFab/details?clientName=${encodeURIComponent(selectedClientName)}`,
        )
        if (mtrResponse.ok) {
          const mtrWorkOrders = await mtrResponse.json()
          mtrWorkOrders.forEach((workOrder) => {
            if (!sourcesMap[workOrder]) sourcesMap[workOrder] = []
            sourcesMap[workOrder].push("mtr_fab_module")
          })
          allWorkOrders = [...allWorkOrders, ...mtrWorkOrders]
        }
      } catch (error) {
        console.warn("Could not fetch from mtr_fab_module:", error.message)
      }

      // Fetch from inch_meter_fab_module
      try {
        const inchResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctWorkOrdersFromInchMeterFab/details?clientName=${encodeURIComponent(selectedClientName)}`,
        )
        if (inchResponse.ok) {
          const inchWorkOrders = await inchResponse.json()
          inchWorkOrders.forEach((workOrder) => {
            if (!sourcesMap[workOrder]) sourcesMap[workOrder] = []
            sourcesMap[workOrder].push("inch_meter_fab_module")
          })
          allWorkOrders = [...allWorkOrders, ...inchWorkOrders]
        }
      } catch (error) {
        console.warn("Could not fetch from inch_meter_fab_module:", error.message)
      }

      // Fetch from square_meter_fab_module
      try {
        const squareResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctWorkOrdersFromSquareMeterFab/details?clientName=${encodeURIComponent(selectedClientName)}`,
        )
        if (squareResponse.ok) {
          const squareWorkOrders = await squareResponse.json()
          squareWorkOrders.forEach((workOrder) => {
            if (!sourcesMap[workOrder]) sourcesMap[workOrder] = []
            sourcesMap[workOrder].push("square_meter_fab_module")
          })
          allWorkOrders = [...allWorkOrders, ...squareWorkOrders]
        }
      } catch (error) {
        console.warn("Could not fetch from square_meter_fab_module:", error.message)
      }

      // Fetch from cubic_meter_fab_module
      try {
        const cubicResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctWorkOrdersFromCubicMeterFab/details?clientName=${encodeURIComponent(selectedClientName)}`,
        )
        if (cubicResponse.ok) {
          const cubicWorkOrders = await cubicResponse.json()
          cubicWorkOrders.forEach((workOrder) => {
            if (!sourcesMap[workOrder]) sourcesMap[workOrder] = []
            sourcesMap[workOrder].push("cubic_meter_fab_module")
          })
          allWorkOrders = [...allWorkOrders, ...cubicWorkOrders]
        }
      } catch (error) {
        console.warn("Could not fetch from cubic_meter_fab_module:", error.message)
      }

      // Fetch from post_meter_pre_fabricated_module
      try {
        const postMeterPreFabResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctWorkOrdersFromPostMeterPreFab/details?clientName=${encodeURIComponent(selectedClientName)}`,
        )
        if (postMeterPreFabResponse.ok) {
          const postMeterPreFabWorkOrders = await postMeterPreFabResponse.json()
          postMeterPreFabWorkOrders.forEach((workOrder) => {
            if (!sourcesMap[workOrder]) sourcesMap[workOrder] = []
            sourcesMap[workOrder].push("post_meter_pre_fabricated_module")
          })
          allWorkOrders = [...allWorkOrders, ...postMeterPreFabWorkOrders]
        }
      } catch (error) {
        console.warn("Could not fetch from post_meter_pre_fabricated_module:", error.message)
      }

      // Fetch from post_inch_meter_pre_fabricated_module
      try {
        const postInchMeterPreFabResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctWorkOrdersFromPostInchMeterPreFab/details?clientName=${encodeURIComponent(selectedClientName)}`,
        )
        if (postInchMeterPreFabResponse.ok) {
          const postInchMeterPreFabWorkOrders = await postInchMeterPreFabResponse.json()
          postInchMeterPreFabWorkOrders.forEach((workOrder) => {
            if (!sourcesMap[workOrder]) sourcesMap[workOrder] = []
            sourcesMap[workOrder].push("post_inch_meter_pre_fabricated_module")
          })
          allWorkOrders = [...allWorkOrders, ...postInchMeterPreFabWorkOrders]
        }
      } catch (error) {
        console.warn("Could not fetch from post_inch_meter_pre_fabricated_module:", error.message)
      }

      // NEW: Fetch from post_square_meter_pre_fabricated_module
      try {
        const postSquareMeterPreFabResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctWorkOrdersFromPostSquareMeterPreFab/details?clientName=${encodeURIComponent(selectedClientName)}`,
        )
        if (postSquareMeterPreFabResponse.ok) {
          const postSquareMeterPreFabWorkOrders = await postSquareMeterPreFabResponse.json()
          postSquareMeterPreFabWorkOrders.forEach((workOrder) => {
            if (!sourcesMap[workOrder]) sourcesMap[workOrder] = []
            sourcesMap[workOrder].push("post_square_meter_pre_fabricated_module")
          })
          allWorkOrders = [...allWorkOrders, ...postSquareMeterPreFabWorkOrders]
        }
      } catch (error) {
        console.warn("Could not fetch from post_square_meter_pre_fabricated_module:", error.message)
      }

      // NEW: Fetch from post_cubic_meter_pre_fabricated_module
      try {
        const postCubicMeterPreFabResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctWorkOrdersFromPostCubicMeterPreFab/details?clientName=${encodeURIComponent(selectedClientName)}`,
        )
        if (postCubicMeterPreFabResponse.ok) {
          const postCubicMeterPreFabWorkOrders = await postCubicMeterPreFabResponse.json()
          postCubicMeterPreFabWorkOrders.forEach((workOrder) => {
            if (!sourcesMap[workOrder]) sourcesMap[workOrder] = []
            sourcesMap[workOrder].push("post_cubic_meter_pre_fabricated_module")
          })
          allWorkOrders = [...allWorkOrders, ...postCubicMeterPreFabWorkOrders]
        }
      } catch (error) {
        console.warn("Could not fetch from post_cubic_meter_pre_fabricated_module:", error.message)
      }

      // Remove duplicates
      const uniqueWorkOrders = [...new Set(allWorkOrders)]
      console.log("✅ Combined work orders from all sources:", uniqueWorkOrders)

      setWorkOrders(uniqueWorkOrders)
      setWorkOrderSources(sourcesMap)
    } catch (error) {
      console.error("❌ Error fetching combined work orders:", error)
      setWorkOrders([])
      setWorkOrderSources({})
      toast.error(`Error fetching work orders: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  // Fetch combined service descriptions from all sources
  const fetchAllServiceDescriptions = async (clientName, workOrder) => {
    try {
      setLoading(true)
      console.log("🔄 Fetching service descriptions from ALL sources for:", { clientName, workOrder })

      if (!clientName || !workOrder) {
        setServiceDescriptions([])
        setServiceDescSources({})
        return
      }

      let allServiceDescriptions = []
      const sourcesMap = {}

      // Fetch from bits_po_entry_lines
      try {
        const bitsResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getServiceDescriptionsByWorkOrder/details?workOrder=${encodeURIComponent(workOrder)}`,
        )
        if (bitsResponse.ok) {
          const bitsServiceDescs = await bitsResponse.json()
          bitsServiceDescs.forEach((serviceDesc) => {
            if (!sourcesMap[serviceDesc]) sourcesMap[serviceDesc] = []
            sourcesMap[serviceDesc].push("bits_po_entry_lines")
          })
          allServiceDescriptions = [...allServiceDescriptions, ...bitsServiceDescs]
        }
      } catch (error) {
        console.warn("Could not fetch from bits_po_entry_lines:", error.message)
      }

      // Fetch from mtr_fab_module
      try {
        const mtrResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctServiceDescriptionsFromMtrFab/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}`,
        )
        if (mtrResponse.ok) {
          const mtrServiceDescs = await mtrResponse.json()
          mtrServiceDescs.forEach((serviceDesc) => {
            if (!sourcesMap[serviceDesc]) sourcesMap[serviceDesc] = []
            sourcesMap[serviceDesc].push("mtr_fab_module")
          })
          allServiceDescriptions = [...allServiceDescriptions, ...mtrServiceDescs]
        }
      } catch (error) {
        console.warn("Could not fetch from mtr_fab_module:", error.message)
      }

      // Fetch from inch_meter_fab_module
      try {
        const inchResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctServiceDescriptionsFromInchMeterFab/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}`,
        )
        if (inchResponse.ok) {
          const inchServiceDescs = await inchResponse.json()
          inchServiceDescs.forEach((serviceDesc) => {
            if (!sourcesMap[serviceDesc]) sourcesMap[serviceDesc] = []
            sourcesMap[serviceDesc].push("inch_meter_fab_module")
          })
          allServiceDescriptions = [...allServiceDescriptions, ...inchServiceDescs]
        }
      } catch (error) {
        console.warn("Could not fetch from inch_meter_fab_module:", error.message)
      }

      // Fetch from square_meter_fab_module
      try {
        const squareResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctServiceDescriptionsFromSquareMeterFab/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}`,
        )
        if (squareResponse.ok) {
          const squareServiceDescs = await squareResponse.json()
          squareServiceDescs.forEach((serviceDesc) => {
            if (!sourcesMap[serviceDesc]) sourcesMap[serviceDesc] = []
            sourcesMap[serviceDesc].push("square_meter_fab_module")
          })
          allServiceDescriptions = [...allServiceDescriptions, ...squareServiceDescs]
        }
      } catch (error) {
        console.warn("Could not fetch from square_meter_fab_module:", error.message)
      }

      // Fetch from cubic_meter_fab_module
      try {
        const cubicResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctServiceDescriptionsFromCubicMeterFab/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}`,
        )
        if (cubicResponse.ok) {
          const cubicServiceDescs = await cubicResponse.json()
          cubicServiceDescs.forEach((serviceDesc) => {
            if (!sourcesMap[serviceDesc]) sourcesMap[serviceDesc] = []
            sourcesMap[serviceDesc].push("cubic_meter_fab_module")
          })
          allServiceDescriptions = [...allServiceDescriptions, ...cubicServiceDescs]
        }
      } catch (error) {
        console.warn("Could not fetch from cubic_meter_fab_module:", error.message)
      }

      // Fetch from post_meter_pre_fabricated_module
      try {
        const postMeterPreFabResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctServiceDescriptionsFromPostMeterPreFab/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}`,
        )
        if (postMeterPreFabResponse.ok) {
          const postMeterPreFabServiceDescs = await postMeterPreFabResponse.json()
          postMeterPreFabServiceDescs.forEach((serviceDesc) => {
            if (!sourcesMap[serviceDesc]) sourcesMap[serviceDesc] = []
            sourcesMap[serviceDesc].push("post_meter_pre_fabricated_module")
          })
          allServiceDescriptions = [...allServiceDescriptions, ...postMeterPreFabServiceDescs]
        }
      } catch (error) {
        console.warn("Could not fetch from post_meter_pre_fabricated_module:", error.message)
      }

      // Fetch from post_inch_meter_pre_fabricated_module
      try {
        const postInchMeterPreFabResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctServiceDescriptionsFromPostInchMeterPreFab/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}`,
        )
        if (postInchMeterPreFabResponse.ok) {
          const postInchMeterPreFabServiceDescs = await postInchMeterPreFabResponse.json()
          postInchMeterPreFabServiceDescs.forEach((serviceDesc) => {
            if (!sourcesMap[serviceDesc]) sourcesMap[serviceDesc] = []
            sourcesMap[serviceDesc].push("post_inch_meter_pre_fabricated_module")
          })
          allServiceDescriptions = [...allServiceDescriptions, ...postInchMeterPreFabServiceDescs]
        }
      } catch (error) {
        console.warn("Could not fetch from post_inch_meter_pre_fabricated_module:", error.message)
      }

      // NEW: Fetch from post_square_meter_pre_fabricated_module
      try {
        const postSquareMeterPreFabResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctServiceDescriptionsFromPostSquareMeterPreFab/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}`,
        )
        if (postSquareMeterPreFabResponse.ok) {
          const postSquareMeterPreFabServiceDescs = await postSquareMeterPreFabResponse.json()
          postSquareMeterPreFabServiceDescs.forEach((serviceDesc) => {
            if (!sourcesMap[serviceDesc]) sourcesMap[serviceDesc] = []
            sourcesMap[serviceDesc].push("post_square_meter_pre_fabricated_module")
          })
          allServiceDescriptions = [...allServiceDescriptions, ...postSquareMeterPreFabServiceDescs]
        }
      } catch (error) {
        console.warn("Could not fetch from post_square_meter_pre_fabricated_module:", error.message)
      }

      // NEW: Fetch from post_cubic_meter_pre_fabricated_module
      try {
        const postCubicMeterPreFabResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctServiceDescriptionsFromPostCubicMeterPreFab/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}`,
        )
        if (postCubicMeterPreFabResponse.ok) {
          const postCubicMeterPreFabServiceDescs = await postCubicMeterPreFabResponse.json()
          postCubicMeterPreFabServiceDescs.forEach((serviceDesc) => {
            if (!sourcesMap[serviceDesc]) sourcesMap[serviceDesc] = []
            sourcesMap[serviceDesc].push("post_cubic_meter_pre_fabricated_module")
          })
          allServiceDescriptions = [...allServiceDescriptions, ...postCubicMeterPreFabServiceDescs]
        }
      } catch (error) {
        console.warn("Could not fetch from post_cubic_meter_pre_fabricated_module:", error.message)
      }

      // Remove duplicates
      const uniqueServiceDescriptions = [...new Set(allServiceDescriptions)]
      console.log("✅ Combined service descriptions from all sources:", uniqueServiceDescriptions)

      setServiceDescriptions(uniqueServiceDescriptions)
      setServiceDescSources(sourcesMap)
    } catch (error) {
      console.error("❌ Error fetching combined service descriptions:", error)
      setServiceDescriptions([])
      setServiceDescSources({})
      toast.error(`Error fetching service descriptions: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  // Fetch combined RA numbers from all sources
  const fetchAllRaNumbers = async (clientName, workOrder, serviceDescription) => {
    try {
      setLoading(true)
      console.log("🔄 Fetching RA numbers from ALL sources for:", { clientName, workOrder, serviceDescription })

      if (!clientName || !workOrder || !serviceDescription) {
        setRaNumbers([])
        setRaNumberSources({})
        return
      }

      let allRaNumbers = []
      const sourcesMap = {}

      // Fetch from fabrication_drawing_entry
      try {
        const fabricationResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getRaNumbersByWorkOrder/details?workOrder=${encodeURIComponent(workOrder)}`,
        )
        if (fabricationResponse.ok) {
          const fabricationRaNumbers = await fabricationResponse.json()
          fabricationRaNumbers.forEach((raNo) => {
            if (!sourcesMap[raNo]) sourcesMap[raNo] = []
            sourcesMap[raNo].push("fabrication_drawing_entry")
          })
          allRaNumbers = [...allRaNumbers, ...fabricationRaNumbers]
        }
      } catch (error) {
        console.warn("Could not fetch from fabrication_drawing_entry:", error.message)
      }

      // Fetch from mtr_fab_module
      try {
        const mtrResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctRaNumbersFromMtrFab/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}&serviceDescription=${encodeURIComponent(serviceDescription)}`,
        )
        if (mtrResponse.ok) {
          const mtrRaNumbers = await mtrResponse.json()
          mtrRaNumbers.forEach((raNo) => {
            if (!sourcesMap[raNo]) sourcesMap[raNo] = []
            sourcesMap[raNo].push("mtr_fab_module")
          })
          allRaNumbers = [...allRaNumbers, ...mtrRaNumbers]
        }
      } catch (error) {
        console.warn("Could not fetch from mtr_fab_module:", error.message)
      }

      // Fetch from inch_meter_fab_module
      try {
        const inchResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctRaNumbersFromInchMeterFab/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}&serviceDescription=${encodeURIComponent(serviceDescription)}`,
        )
        if (inchResponse.ok) {
          const inchRaNumbers = await inchResponse.json()
          inchRaNumbers.forEach((raNo) => {
            if (!sourcesMap[raNo]) sourcesMap[raNo] = []
            sourcesMap[raNo].push("inch_meter_fab_module")
          })
          allRaNumbers = [...allRaNumbers, ...inchRaNumbers]
        }
      } catch (error) {
        console.warn("Could not fetch from inch_meter_fab_module:", error.message)
      }

      // Fetch from square_meter_fab_module
      try {
        const squareResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctRaNumbersFromSquareMeterFab/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}&serviceDescription=${encodeURIComponent(serviceDescription)}`,
        )
        if (squareResponse.ok) {
          const squareRaNumbers = await squareResponse.json()
          squareRaNumbers.forEach((raNo) => {
            if (!sourcesMap[raNo]) sourcesMap[raNo] = []
            sourcesMap[raNo].push("square_meter_fab_module")
          })
          allRaNumbers = [...allRaNumbers, ...squareRaNumbers]
        }
      } catch (error) {
        console.warn("Could not fetch from square_meter_fab_module:", error.message)
      }

      // Fetch from cubic_meter_fab_module
      try {
        const cubicResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctRaNumbersFromCubicMeterFab/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}&serviceDescription=${encodeURIComponent(serviceDescription)}`,
        )
        if (cubicResponse.ok) {
          const cubicRaNumbers = await cubicResponse.json()
          cubicRaNumbers.forEach((raNo) => {
            if (!sourcesMap[raNo]) sourcesMap[raNo] = []
            sourcesMap[raNo].push("cubic_meter_fab_module")
          })
          allRaNumbers = [...allRaNumbers, ...cubicRaNumbers]
        }
      } catch (error) {
        console.warn("Could not fetch from cubic_meter_fab_module:", error.message)
      }

      // Fetch from post_meter_pre_fabricated_module
      try {
        const postMeterPreFabResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctRaNumbersFromPostMeterPreFab/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}&serviceDescription=${encodeURIComponent(serviceDescription)}`,
        )
        if (postMeterPreFabResponse.ok) {
          const postMeterPreFabRaNumbers = await postMeterPreFabResponse.json()
          postMeterPreFabRaNumbers.forEach((raNo) => {
            if (!sourcesMap[raNo]) sourcesMap[raNo] = []
            sourcesMap[raNo].push("post_meter_pre_fabricated_module")
          })
          allRaNumbers = [...allRaNumbers, ...postMeterPreFabRaNumbers]
        }
      } catch (error) {
        console.warn("Could not fetch from post_meter_pre_fabricated_module:", error.message)
      }

      // Fetch from post_inch_meter_pre_fabricated_module
      try {
        const postInchMeterPreFabResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctRaNumbersFromPostInchMeterPreFab/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}&serviceDescription=${encodeURIComponent(serviceDescription)}`,
        )
        if (postInchMeterPreFabResponse.ok) {
          const postInchMeterPreFabRaNumbers = await postInchMeterPreFabResponse.json()
          postInchMeterPreFabRaNumbers.forEach((raNo) => {
            if (!sourcesMap[raNo]) sourcesMap[raNo] = []
            sourcesMap[raNo].push("post_inch_meter_pre_fabricated_module")
          })
          allRaNumbers = [...allRaNumbers, ...postInchMeterPreFabRaNumbers]
        }
      } catch (error) {
        console.warn("Could not fetch from post_inch_meter_pre_fabricated_module:", error.message)
      }

      // NEW: Fetch from post_square_meter_pre_fabricated_module
      try {
        const postSquareMeterPreFabResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctRaNumbersFromPostSquareMeterPreFab/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}&serviceDescription=${encodeURIComponent(serviceDescription)}`,
        )
        if (postSquareMeterPreFabResponse.ok) {
          const postSquareMeterPreFabRaNumbers = await postSquareMeterPreFabResponse.json()
          postSquareMeterPreFabRaNumbers.forEach((raNo) => {
            if (!sourcesMap[raNo]) sourcesMap[raNo] = []
            sourcesMap[raNo].push("post_square_meter_pre_fabricated_module")
          })
          allRaNumbers = [...allRaNumbers, ...postSquareMeterPreFabRaNumbers]
        }
      } catch (error) {
        console.warn("Could not fetch from post_square_meter_pre_fabricated_module:", error.message)
      }

      // NEW: Fetch from post_cubic_meter_pre_fabricated_module
      try {
        const postCubicMeterPreFabResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/getDistinctRaNumbersFromPostCubicMeterPreFab/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}&serviceDescription=${encodeURIComponent(serviceDescription)}`,
        )
        if (postCubicMeterPreFabResponse.ok) {
          const postCubicMeterPreFabRaNumbers = await postCubicMeterPreFabResponse.json()
          postCubicMeterPreFabRaNumbers.forEach((raNo) => {
            if (!sourcesMap[raNo]) sourcesMap[raNo] = []
            sourcesMap[raNo].push("post_cubic_meter_pre_fabricated_module")
          })
          allRaNumbers = [...allRaNumbers, ...postCubicMeterPreFabRaNumbers]
        }
      } catch (error) {
        console.warn("Could not fetch from post_cubic_meter_pre_fabricated_module:", error.message)
      }

      // Remove duplicates
      const uniqueRaNumbers = [...new Set(allRaNumbers)]
      console.log("✅ Combined RA numbers from all sources:", uniqueRaNumbers)

      setRaNumbers(uniqueRaNumbers)
      setRaNumberSources(sourcesMap)
    } catch (error) {
      console.error("❌ Error fetching combined RA numbers:", error)
      setRaNumbers([])
      setRaNumberSources({})
      toast.error(`Error fetching RA numbers: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  // Handle combined search from all sources
  const handleAllSearch = async (clientName, workOrder, serviceDescription, raNo) => {
    try {
      setLoading(true)
      console.log("🔄 Searching ALL sources with:", { clientName, workOrder, serviceDescription, raNo })

      let allResults = []

      // Search fabrication_drawing_entry
      try {
        const fabricationResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/searchFabricationEntriesByWorkOrderAndRaNo/details?workOrder=${encodeURIComponent(workOrder)}&raNo=${encodeURIComponent(raNo)}`,
        )
        if (fabricationResponse.ok) {
          const fabricationResults = await fabricationResponse.json()
          fabricationResults.forEach((result) => {
            result.dataSource = "fabrication_drawing_entry"
          })
          allResults = [...allResults, ...fabricationResults]
        }
      } catch (error) {
        console.warn("Could not search fabrication_drawing_entry:", error.message)
      }

      // Search mtr_fab_module
      try {
        const mtrResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/searchMtrFabData/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}&serviceDescription=${encodeURIComponent(serviceDescription)}&raNumber=${encodeURIComponent(raNo)}`,
        )
        if (mtrResponse.ok) {
          const mtrResults = await mtrResponse.json()
          mtrResults.forEach((result) => {
            result.dataSource = "mtr_fab_module"
          })
          allResults = [...allResults, ...mtrResults]
        }
      } catch (error) {
        console.warn("Could not search mtr_fab_module:", error.message)
      }

      // Search inch_meter_fab_module
      try {
        const inchResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/searchInchMeterFabData/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}&serviceDescription=${encodeURIComponent(serviceDescription)}&raNumber=${encodeURIComponent(raNo)}`,
        )
        if (inchResponse.ok) {
          const inchResults = await inchResponse.json()
          inchResults.forEach((result) => {
            result.dataSource = "inch_meter_fab_module"
          })
          allResults = [...allResults, ...inchResults]
        }
      } catch (error) {
        console.warn("Could not search inch_meter_fab_module:", error.message)
      }

      // Search square_meter_fab_module
      try {
        const squareResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/searchSquareMeterFabData/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}&serviceDescription=${encodeURIComponent(serviceDescription)}&raNumber=${encodeURIComponent(raNo)}`,
        )
        if (squareResponse.ok) {
          const squareResults = await squareResponse.json()
          squareResults.forEach((result) => {
            result.dataSource = "square_meter_fab_module"
          })
          allResults = [...allResults, ...squareResults]
        }
      } catch (error) {
        console.warn("Could not search square_meter_fab_module:", error.message)
      }

      // Search cubic_meter_fab_module
      try {
        const cubicResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/searchCubicMeterFabData/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}&serviceDescription=${encodeURIComponent(serviceDescription)}&raNumber=${encodeURIComponent(raNo)}`,
        )
        if (cubicResponse.ok) {
          const cubicResults = await cubicResponse.json()
          cubicResults.forEach((result) => {
            result.dataSource = "cubic_meter_fab_module"
          })
          allResults = [...allResults, ...cubicResults]
        }
      } catch (error) {
        console.warn("Could not search cubic_meter_fab_module:", error.message)
      }

      // Search post_meter_pre_fabricated_module
      try {
        const postMeterPreFabResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/searchPostMeterPreFabData/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}&serviceDescription=${encodeURIComponent(serviceDescription)}&raNumber=${encodeURIComponent(raNo)}`,
        )
        if (postMeterPreFabResponse.ok) {
          const postMeterPreFabResults = await postMeterPreFabResponse.json()
          postMeterPreFabResults.forEach((result) => {
            result.dataSource = "post_meter_pre_fabricated_module"
          })
          allResults = [...allResults, ...postMeterPreFabResults]
        }
      } catch (error) {
        console.warn("Could not search post_meter_pre_fabricated_module:", error.message)
      }

      // Search post_inch_meter_pre_fabricated_module
      try {
        const postInchMeterPreFabResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/searchPostInchMeterPreFabData/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}&serviceDescription=${encodeURIComponent(serviceDescription)}&raNumber=${encodeURIComponent(raNo)}`,
        )
        if (postInchMeterPreFabResponse.ok) {
          const postInchMeterPreFabResults = await postInchMeterPreFabResponse.json()
          postInchMeterPreFabResults.forEach((result) => {
            result.dataSource = "post_inch_meter_pre_fabricated_module"
          })
          allResults = [...allResults, ...postInchMeterPreFabResults]
        }
      } catch (error) {
        console.warn("Could not search post_inch_meter_pre_fabricated_module:", error.message)
      }

      // NEW: Search post_square_meter_pre_fabricated_module
      try {
        const postSquareMeterPreFabResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/searchPostSquareMeterPreFabData/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}&serviceDescription=${encodeURIComponent(serviceDescription)}&raNumber=${encodeURIComponent(raNo)}`,
        )
        if (postSquareMeterPreFabResponse.ok) {
          const postSquareMeterPreFabResults = await postSquareMeterPreFabResponse.json()
          postSquareMeterPreFabResults.forEach((result) => {
            result.dataSource = "post_square_meter_pre_fabricated_module"
          })
          allResults = [...allResults, ...postSquareMeterPreFabResults]
        }
      } catch (error) {
        console.warn("Could not search post_square_meter_pre_fabricated_module:", error.message)
      }

      // NEW: Search post_cubic_meter_pre_fabricated_module
      try {
        const postCubicMeterPreFabResponse = await fetch(
          `${API_NATURAL.API_USE_PRODUCTION_DATA}/searchPostCubicMeterPreFabData/details?clientName=${encodeURIComponent(clientName)}&workOrder=${encodeURIComponent(workOrder)}&serviceDescription=${encodeURIComponent(serviceDescription)}&raNumber=${encodeURIComponent(raNo)}`,
        )
        if (postCubicMeterPreFabResponse.ok) {
          const postCubicMeterPreFabResults = await postCubicMeterPreFabResponse.json()
          postCubicMeterPreFabResults.forEach((result) => {
            result.dataSource = "post_cubic_meter_pre_fabricated_module"
          })
          allResults = [...allResults, ...postCubicMeterPreFabResults]
        }
      } catch (error) {
        console.warn("Could not search post_cubic_meter_pre_fabricated_module:", error.message)
      }

      console.log("✅ Combined search results from all sources:", allResults)

      setSearchResults(allResults)
      setShowSearchResults(true)

      if (allResults.length > 0) {
        toast.success(`Found ${allResults.length} records from all sources`)
      } else {
        toast.info("No records found in any table for the selected criteria")
      }
    } catch (error) {
      console.error("❌ Error during combined search:", error)
      setSearchResults([])
      setShowSearchResults(false)
      toast.error(`Combined search error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return {
    fetchClients,
    fetchCombinedWorkOrders,
    fetchCombinedServiceDescriptionsByWorkOrder,
    fetchCombinedRaNumbersByWorkOrder,
    handleSearch,
    getWorkOrderDisplayLabel,
    getServiceDescDisplayLabel,
    getRaNoDisplayLabel,
    // NEW COMBINED FUNCTIONS
    fetchAllClients,
    fetchAllWorkOrders,
    fetchAllServiceDescriptions,
    fetchAllRaNumbers,
    handleAllSearch,
  }
}
