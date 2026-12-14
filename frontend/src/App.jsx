import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CmsProvider } from '@/context/CmsContext';
import AppRoutes from '@/routes/AppRoutes';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export default function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <CmsProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </CmsProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}
