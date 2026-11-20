import { CombinedResultsTable } from "../Productionwrappercomponent/combinedresults"  
import { deduplicateResults } from "../Productionwrappercomponent/deduplicatedresults"  

export const CombinedResultsTableWrapper = ({ searchResults, handleClearSearch, onEdit }) => { // NEW: Pass onEdit
  const deduplicatedResults = deduplicateResults(searchResults)

  return <CombinedResultsTable searchResults={deduplicatedResults} handleClearSearch={handleClearSearch} onEdit={onEdit} />; // UPDATED
}