import { SearchParamsContext } from '@/contexts/search-params-context';
import { useContext } from 'react';

export const useSearchParams = () => {
  const searchParams = useContext(SearchParamsContext);

  return { searchParams, setSearchParam, resetAllFilters };
};

/**
 * Update the URL without requesting another page from the server.
 * Read the latest URL in case multiple filters change before the next render.
 */
const setSearchParam = (key: string, value: string) => {
  const url = new URL(window.location.href);
  if (value) {
    url.searchParams.set(key, value);
  } else {
    url.searchParams.delete(key);
  }
  window.history.replaceState(null, '', url);
};

const resetAllFilters = () => {
  const { pathname, hash } = window.location;
  window.history.replaceState(null, '', pathname + hash);
};
