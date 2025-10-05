import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import CustomCursor from './components/CustomCursor';
import LandingPage from './pages/LandingPage';
import StandardsLibrary from './pages/StandardsLibrary';
import Comparison from './pages/Comparison';
import Insights from './pages/Insights';
import ProcessGenerator from './pages/ProcessGenerator';
import TopicViewer from './pages/TopicViewer';

function App() {
  return (
    <Router>
      <div className="min-h-screen relative">
        <CustomCursor />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/library" element={<><Navbar /><StandardsLibrary /></>} />
          <Route path="/library/:book" element={<><Navbar /><StandardsLibrary /></>} />
          <Route path="/topic/:chunkId" element={<><Navbar /><TopicViewer /></>} />
          <Route path="/comparison" element={<><Navbar /><Comparison /></>} />
          <Route path="/insights" element={<><Navbar /><Insights /></>} />
          <Route path="/process" element={<><Navbar /><ProcessGenerator /></>} />
        </Routes>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#fff',
              color: '#333',
              padding: '16px',
              borderRadius: '12px',
              boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
      </div>
    </Router>
  );
}

export default App;
