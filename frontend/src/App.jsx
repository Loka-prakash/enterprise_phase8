import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import LoginPage from "./pages/LoginPage";

import RegisterPage from "./pages/RegisterPage";

import ForgotPasswordPage from "./pages/ForgotPasswordPage";

import ResetPasswordPage from "./pages/ResetPasswordPage";

import OAuthCallbackPage from "./pages/OAuthCallbackPage";

import DashboardPage from "./pages/DashboardPage";

import ProtectedRoute from "./routes/ProtectedRoute";

import ApprovalsPage from "./pages/ApprovalsPage"

import AuditLogsPage from "./pages/AuditLogsPage"

import SubscriptionPlansPage from "./pages/SubscriptionPlansPage"

import SLARulesPage from "./pages/SLARulesPage"

import SLADashboardPage from "./pages/SLADashboardPage"

import NotificationPreferencesPage from "./pages/NotificationPreferencesPage"

import ApprovalEscalationsPage from "./pages/ApprovalEscalationsPage"

import ApprovalDelegationsPage
from "./pages/ApprovalDelegationsPage"

function App() {

  return (

    <BrowserRouter>

      <Routes>

        <Route
          path="/"
          element={<LoginPage />}
        />

        <Route
          path="/register"
          element={<RegisterPage />}
        />

        <Route
          path="/forgot-password"
          element={<ForgotPasswordPage />}
        />

        <Route
          path="/reset-password"
          element={<ResetPasswordPage />}
        />

        <Route
          path="/oauth/callback"
          element={<OAuthCallbackPage />}
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>

              <DashboardPage />

            </ProtectedRoute>
          }
          
        />
        <Route

          path="/approvals"

          element={
            <ProtectedRoute>

              <ApprovalsPage />

            </ProtectedRoute>
          }
        />

        <Route

          path="/audit-logs"

          element={
            <ProtectedRoute>

              <AuditLogsPage />

            </ProtectedRoute>
          }
        />

        <Route

          path="/subscription-plans"

          element={
            <ProtectedRoute>

              <SubscriptionPlansPage />

            </ProtectedRoute>
          }
        />

        <Route
  path="/admin/sla-rules"
  element={
    <ProtectedRoute>
      <SLARulesPage />
    </ProtectedRoute>
  }
/>

<Route
  path="/dashboard/sla"
  element={
    <ProtectedRoute>
      <SLADashboardPage />
    </ProtectedRoute>
  }
/>

<Route
  path="/notification-preferences"
  element={
    <ProtectedRoute>
      <NotificationPreferencesPage />
    </ProtectedRoute>
  }
/>

<Route
  path="/approval-escalations"
  element={
    <ProtectedRoute>
      <ApprovalEscalationsPage />
    </ProtectedRoute>
  }
/>

<Route
  path="/approval-delegations"
  element={
    <ProtectedRoute>
      <ApprovalDelegationsPage />
    </ProtectedRoute>
  }
/>

    

 

 

      </Routes>

    </BrowserRouter>
  );
}

export default App;
