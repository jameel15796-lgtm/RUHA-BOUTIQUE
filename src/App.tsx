import { useEffect } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { SiteConfigProvider } from './context/SiteConfigContext';
import { AuthProvider } from './context/AuthContext';
import { CatalogProvider } from './context/CatalogContext';
import { WishlistProvider } from './context/WishlistContext';
import { EnquiryBagProvider } from './context/EnquiryBagContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { CollectionsPage } from './pages/CollectionsPage';
import { DressDepartmentPage } from './pages/DressDepartmentPage';
import { JewelleryDepartmentPage } from './pages/JewelleryDepartmentPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AccountPage } from './pages/AccountPage';
import { AdminPage } from './pages/admin/AdminPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { hasSupabaseRecoveryParams } from './lib/passwordRecovery';
import { OurStoryPage } from './pages/OurStoryPage';
import { CraftsmanshipPage } from './pages/CraftsmanshipPage';
import { JournalPage } from './pages/JournalPage';
import { ContactPage } from './pages/ContactPage';
import { PolicyPage } from './pages/PolicyPage';

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<HomePage />} />
        <Route path="/collections" element={<CollectionsPage />} />
        <Route path="/everyday-edit" element={<CollectionsPage presetDepartment="clothing" presetDivision="everyday" />} />
        <Route path="/signature-collection" element={<CollectionsPage presetDepartment="clothing" presetDivision="signature" />} />
        <Route path="/printed-dresses" element={<DressDepartmentPage department="regular" />} />
        <Route path="/premium-dresses" element={<DressDepartmentPage department="premium" />} />
        <Route path="/regular-jewellery" element={<JewelleryDepartmentPage department="regular" />} />
        <Route path="/premium-jewellery" element={<JewelleryDepartmentPage department="premium" />} />
        <Route path="/jewellery" element={<CollectionsPage presetDepartment="jewellery" />} />
        <Route path="/accessories" element={<CollectionsPage presetDepartment="accessories" />} />
        <Route path="/occasions" element={<CollectionsPage presetOccasionsView />} />
        <Route path="/product/:slug" element={<ProductDetailPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/our-story" element={<OurStoryPage />} />
        <Route path="/craftsmanship" element={<CraftsmanshipPage />} />
        <Route path="/journal" element={<JournalPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy-policy" element={<PolicyPage type="privacy" />} />
        <Route path="/terms" element={<PolicyPage type="terms" />} />
        <Route path="/shipping-and-returns" element={<PolicyPage type="shipping" />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </AnimatePresence>
  );
}

function RecoveryRedirectGuard() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (location.pathname === '/auth/reset-password') return;
    if (hasSupabaseRecoveryParams(location.search, location.hash)) {
      navigate(`/auth/reset-password${location.search}${location.hash}`, { replace: true });
    }
  }, [location.pathname, location.search, location.hash, navigate]);

  return null;
}

function StorefrontShell() {
  return (
    <Layout>
      <AnimatedRoutes />
    </Layout>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SiteConfigProvider>
        <AuthProvider>
          <CatalogProvider>
            <WishlistProvider>
              <EnquiryBagProvider>
                <BrowserRouter>
                  <RecoveryRedirectGuard />
                  <Routes>
                    <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
                    <Route path="/admin/*" element={<AdminPage />} />
                    <Route path="*" element={<StorefrontShell />} />
                  </Routes>
                </BrowserRouter>
              </EnquiryBagProvider>
            </WishlistProvider>
          </CatalogProvider>
        </AuthProvider>
      </SiteConfigProvider>
    </MotionConfig>
  );
}

export default App;
