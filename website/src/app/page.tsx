import { getStaticFileContent } from '@/common/get-static-file-content';
import { PlaygroundContent } from '@/components/playground/content';
import { SearchParamsContextProvider } from '@/contexts/search-params-context';

export default function Playground() {
  const latestRedemptionAt = getStaticFileContent<string>({
    filename: '.latest-redemption-at',
    filetype: 'string',
  });

  return (
    <SearchParamsContextProvider>
      <PlaygroundContent latestRedemptionAt={new Date(latestRedemptionAt)} />
    </SearchParamsContextProvider>
  );
}
