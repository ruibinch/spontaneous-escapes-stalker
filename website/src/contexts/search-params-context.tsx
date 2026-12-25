'use client';
import { useSearchParams } from 'next/navigation';
import {
  ReactNode,
  Suspense,
  createContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

export const SearchParamsContext = createContext(new URLSearchParams());

export const SearchParamsContextProvider = (props: { children: ReactNode }) => {
  const [queryString, setQueryString] = useState('');
  const searchParams = useMemo(
    () => new URLSearchParams(queryString),
    [queryString],
  );

  return (
    <SearchParamsContext.Provider value={searchParams}>
      <Suspense fallback={null}>
        <SearchParamsListener onChange={setQueryString} />
      </Suspense>
      {props.children}
    </SearchParamsContext.Provider>
  );
};

/**
 * Keep useSearchParams inside its own Suspense boundary so Next.js can
 * prerender the default summaries and tables at build time.
 */
function SearchParamsListener({
  onChange,
}: {
  onChange: (queryString: string) => void;
}) {
  const queryString = useSearchParams().toString();

  useEffect(() => {
    onChange(queryString);
  }, [queryString, onChange]);

  return null;
}
