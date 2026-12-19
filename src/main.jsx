import React, { Suspense, lazy } from 'react';
import { MotionConfig } from 'framer-motion';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Routes, Route, useLocation } from 'react-router-dom';
import { Navbar } from './components/ui/Navbar';
import { Footer } from './components/ui/Footer';
import { RouteBoundary } from './components/ui/RouteBoundary';
import './styles.css';
import { ScrollProvider } from './providers/ScrollProvider';

const Home = lazy(() => import('./pages/Home'));
const Destinations = lazy(() => import('./pages/Destinations'));
const DestinationDetail = lazy(() => import('./pages/DestinationDetail'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Loader = () => <div className="route-loader" role="status"><span>Loading SafarNxt…</span><i aria-hidden="true" /></div>;
function MissingRoute() {
  return (
    <section className="min-h-screen bg-ink px-6 pt-40 pb-24">
      <h1 className="serif text-5xl">Page not found</h1>
      <p className="mt-5 text-white/75">This link doesn’t point to a SafarNxt page.</p>
      <Link className="gold-button mt-6" to="/">Back to the home page</Link>
    </section>
  );
}
function CurrentRoute({ children }) {
  const { pathname } = useLocation();
  return <RouteBoundary key={pathname}>{children}</RouteBoundary>;
}
function App() {
  return (
    <MotionConfig reducedMotion="user"><BrowserRouter>
      <ScrollProvider>
        <a className="skip-to-content" data-native-anchor href="#main-content">Skip to content</a>
        <Navbar />
        <main id="main-content" tabIndex={-1}>
          <CurrentRoute><Suspense fallback={<Loader />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/destinations" element={<Destinations />} />
              <Route path="/destinations/:slug" element={<DestinationDetail />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="*" element={<MissingRoute />} />
            </Routes>
          </Suspense></CurrentRoute>
        </main>
        <Footer />
      </ScrollProvider>
    </BrowserRouter></MotionConfig>
  );
}
createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
