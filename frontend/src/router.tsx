import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { DashboardPage } from "@/pages/Dashboard";
import { SubmitTicketPage } from "@/pages/SubmitTicket";
import { AllTicketsPage } from "@/pages/AllTickets";
import { TicketDetailPage } from "@/pages/TicketDetail";
import { MyAssignedTicketsPage } from "@/pages/MyAssignedTickets";
import { AIClassificationPage } from "@/pages/AIClassification";
import { AutomationCenterPage } from "@/pages/AutomationCenter";
import { WorkflowExecutionsPage } from "@/pages/WorkflowExecutions";
import { IntegrationsPage } from "@/pages/Integrations";
import { ReportsPage } from "@/pages/Reports";
import { SettingsPage } from "@/pages/Settings";
import { LoginPage } from "@/pages/Login";

function RequireAuth({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem("sd_token");
  return token ? <>{children}</> : <Navigate to="/login" replace />;
}

function PublicOnly({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem("sd_token");
  return token ? <Navigate to="/dashboard" replace /> : <>{children}</>;
}

export function Router() {


  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<PublicOnly><LoginPage /></PublicOnly>} />
        <Route
          element={
            <RequireAuth>
              <Layout />
            </RequireAuth>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="submit-ticket" element={<SubmitTicketPage />} />
          <Route path="tickets" element={<AllTicketsPage />} />
          <Route path="tickets/:id" element={<TicketDetailPage />} />
          <Route path="tickets/assigned" element={<MyAssignedTicketsPage />} />
          <Route path="ai-classification" element={<AIClassificationPage />} />
          <Route path="automation-center" element={<AutomationCenterPage />} />
          <Route path="workflow-executions" element={<WorkflowExecutionsPage />} />
          <Route path="integrations" element={<IntegrationsPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return <Router />;
}
