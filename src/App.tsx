import { ToastContainer } from './components/ToastContainer';
import { BinaaProvider, useBinaa } from './context/BinaaContext';
import { AttachementsPage } from './pages/AttachementsPage';
import { CreateDailyReportPage } from './pages/CreateDailyReportPage';
import { DailyReportsPage } from './pages/DailyReportsPage';
import { DashboardPage } from './pages/DashboardPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { MetresPage } from './pages/MetresPage';
import { PlanningPage } from './pages/PlanningPage';
import { ProjectDetailsPage } from './pages/ProjectDetailsPage';
import { ProjectsListPage } from './pages/ProjectsListPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { SituationsPage } from './pages/SituationsPage';

function BinaaRouter() {
  const { route } = useBinaa();

  switch (route) {
    case 'projects':
      return <ProjectsListPage />;
    case 'project-details':
      return <ProjectDetailsPage />;
    case 'planning':
      return <PlanningPage />;
    case 'daily-reports':
      return <DailyReportsPage />;
    case 'create-daily-report':
      return <CreateDailyReportPage />;
    case 'metres':
      return <MetresPage />;
    case 'attachements':
      return <AttachementsPage />;
    case 'situations':
      return <SituationsPage />;
    case 'resources':
      return <ResourcesPage />;
    case 'documents':
      return <DocumentsPage />;
    case 'dashboard':
    default:
      return <DashboardPage />;
  }
}

export default function App() {
  return (
    <BinaaProvider>
      <BinaaRouter />
      <ToastContainer />
    </BinaaProvider>
  );
}
