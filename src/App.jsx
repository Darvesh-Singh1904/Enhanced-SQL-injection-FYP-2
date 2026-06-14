import { Toaster } from "@/components/ui/toaster"
import { lazy, Suspense } from 'react';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import ScrollToTop from './components/ScrollToTop';
import AppLayout from './components/layout/AppLayout';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Detection = lazy(() => import('./pages/Detection'));
const Reports = lazy(() => import('./pages/Reports'));
const Methodology = lazy(() => import('./pages/Methodology'));
const About = lazy(() => import('./pages/About'));

function RouteFallback() {
  return (
    <div className="grid min-h-[50vh] place-items-center">
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <span className="h-4 w-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        Loading workspace
      </div>
    </div>
  );
}

const withRouteFallback = (Component) => (
  <Suspense fallback={<RouteFallback />}>
    <Component />
  </Suspense>
);

function App() {

  return (
    <MotionConfig reducedMotion="user">
      <Router>
        <ScrollToTop />
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={withRouteFallback(Dashboard)} />
            <Route path="/detection" element={withRouteFallback(Detection)} />
            <Route path="/reports" element={withRouteFallback(Reports)} />
            <Route path="/methodology" element={withRouteFallback(Methodology)} />
            <Route path="/about" element={withRouteFallback(About)} />
          </Route>
          <Route path="*" element={<PageNotFound />} />
        </Routes>
        <Toaster />
      </Router>
    </MotionConfig>
  )
}

export default App
