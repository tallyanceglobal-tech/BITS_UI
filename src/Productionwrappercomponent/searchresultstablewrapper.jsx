import { SearchResultsTable } from "../Productionwrappercomponent/searchproduction";  
import { deduplicateResults } from "../Productionwrappercomponent/deduplicatedresults";  

export const SearchResultsTableWrapper = ({ searchResults, handleClearSearch }) => {
 
  const deduplicatedResults = deduplicateResults(searchResults);

  return <SearchResultsTable searchResults={deduplicatedResults} handleClearSearch={handleClearSearch} />;
};