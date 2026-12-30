import { GlassToaster } from "@/components/liquid-glass/glass-toast"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
// Add page imports here
import AppLayout from '@/components/layout/AppLayout';
import Home from '@/pages/Home';
import Gemstones from '@/pages/Gemstones';
import AddListing from '@/pages/AddListing';
import ListingDetail from '@/pages/ListingDetail';
import TraderProfile from '@/pages/TraderProfile';
import Messages from '@/pages/Messages';
import ConversationView from '@/pages/ConversationView';
import ListingEditor from '@/pages/ListingEditor';
import Connections from '@/pages/Connections';
import Subscription from '@/pages/Subscription';
import Settings from '@/pages/Settings';
import Profile from '@/pages/Profile';
import Onboarding from '@/pages/Onboarding';
import Terms from '@/pages/Terms';
import Privacy from '@/pages/Privacy';
import Support from '@/pages/Support';
import Unsubscribe from '@/pages/Unsubscribe';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import Welcome from '@/pages/Welcome';
import IntroStage from '@/components/auth/IntroStage';
import Join from '@/pages/Join';
import GemstoneCategory from '@/pages/GemstoneCategory';
import About from '@/pages/About';
import OAuthConsent from '@/pages/OAuthConsent';
import AdminVerifications from '@/pages/AdminVerifications';
import SavedListings from '@/pages/SavedListings';
import GlassLab from '@/pages/GlassLab';
import RouteSeo from '@/components/seo/RouteSeo';
import PushInit from '@/components/native/PushInit';
import { GoldMembershipProvider } from '@/lib/GoldMembership';
import { hasSeenIntro } from '@/lib/firstRun';
import Spinner from '@/components/common/Spinner';
import ErrorBoundary from '@/components/common/ErrorBoundary';
import SessionNotice from '@/components/auth/SessionNotice';

// Paths reachable before the first-run intro: auth flows, legal/support pages
// and standalone screens must never be gated behind it.
const INTRO_EXEMPT = [
  "/intro",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/welcome",
  "/join",
  "/unsubscribe",
  "/oauth",
  "/terms",
  "/privacy",
  "/support",
  "/about",
  "/glass-lab",
];

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();
  const { pathname, search } = useLocation();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // First install: show the short intro (with the 18+ attestation) once,
  // then continue to whatever the user was heading for.
  if (!hasSeenIntro() && !INTRO_EXEMPT.some((p) => pathname.startsWith(p))) {
    const back = pathname + search;
    return <Navigate to={`/intro?returnTo=${encodeURIComponent(back)}`} replace />;
  }

  // Render the main app
  return (
    <IntroStage>{(location) => (
    <Routes location={location}>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/oauth/consent" element={<OAuthConsent />} />
      <Route path="/welcome" element={<Welcome />} />
      <Route path="/join" element={<Join />} />
      <Route path="/unsubscribe" element={<Unsubscribe />} />
      <Route path="/glass-lab" element={<GlassLab />} />
      <Route element={<AppLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/gemstones" element={<Gemstones />} />
        <Route path="/gemstones/:slug" element={<GemstoneCategory />} />
        <Route path="/about" element={<About />} />
        <Route path="/add" element={<AddListing />} />
        <Route path="/listing/:id" element={<ListingDetail />} />
        <Route path="/listing/:slug/:id" element={<ListingDetail />} />
        <Route path="/trader/:id" element={<TraderProfile />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/messages/:id" element={<ConversationView />} />
        <Route path="/my-listings/:id/edit" element={<ListingEditor />} />
        <Route path="/connections" element={<Connections />} />
        <Route path="/subscription" element={<Subscription />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/admin/verifications" element={<AdminVerifications />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/saved" element={<SavedListings />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/support" element={<Support />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
    )}</IntroStage>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <RouteSeo />
          <PushInit />
          <GoldMembershipProvider>
            <ErrorBoundary>
              <AuthenticatedApp />
            </ErrorBoundary>
            <SessionNotice />
          </GoldMembershipProvider>
        </Router>
        <GlassToaster title="Notifications" />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App