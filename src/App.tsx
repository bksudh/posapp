import { Dashboard } from './pages/Dashboard';
import { AdminPanel } from './pages/AdminPanel';

function App() {
  const path = window.location.pathname;

  if (path === '/admin') {
    return <AdminPanel />;
  }

  return <Dashboard />;
}

export default App;
