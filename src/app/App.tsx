import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { RouteMeta } from '@/app/RouteMeta';
import { AppShell } from '@/components/layout/AppShell';
import { AssistantPage } from '@/features/assistant/AssistantPage';
import { SearchPage } from '@/features/literature/SearchPage';
import { AboutPage } from '@/features/workspace/AboutPage';
import { HomePage } from '@/features/workspace/HomePage';
import { NotFoundPage } from '@/features/workspace/NotFoundPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <RouteMeta />
        <AppShell>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/assistant" element={<AssistantPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/app/dashboard" element={<Navigate to="/" replace />} />
            <Route path="/app/literature" element={<Navigate to="/search" replace />} />
            <Route path="/app/assistant" element={<Navigate to="/assistant" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
