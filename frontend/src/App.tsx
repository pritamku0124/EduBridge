// The route map: which URL shows which page.
// Pages are "lazy": each page's code is downloaded only when it's first opened,
// so the first visit (especially on a phone) loads much less.
import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/common/ProtectedRoute";
import { AppLayout } from "./components/navigation/AppLayout";
import { Spinner } from "./components/common/ui";

const LandingPage = lazy(() => import("./pages/LandingPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const SignupPage = lazy(() => import("./pages/SignupPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const UploadPage = lazy(() => import("./pages/UploadPage"));
const OutputSelectionPage = lazy(() => import("./pages/OutputSelectionPage"));
const LearningStudioPage = lazy(() => import("./pages/LearningStudioPage"));
const PracticePage = lazy(() => import("./pages/PracticePage"));
const LibraryPage = lazy(() => import("./pages/LibraryPage"));
const ProgressPage = lazy(() => import("./pages/ProgressPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

export default function App() {
  return (
    <Suspense fallback={<Spinner label="Loading" />}>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Logged-in only: ProtectedRoute checks login, AppLayout draws the navigation */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/select" element={<OutputSelectionPage />} />
            <Route path="/studio/:sessionId" element={<LearningStudioPage />} />
            <Route path="/studio" element={<Navigate to="/library" replace />} />
            <Route path="/practice" element={<PracticePage />} />
            <Route path="/library" element={<LibraryPage />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
