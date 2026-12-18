import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import AIWriter from './pages/AIWriter.jsx';
import WordStudio from './pages/WordStudio.jsx';
import PDFStudio from './pages/PDFStudio.jsx';
import PresentationStudio from './pages/PresentationStudio.jsx';
import FileAnalyzer from './pages/FileAnalyzer.jsx';
import Workspace from './pages/Workspace.jsx';
import Templates from './pages/Templates.jsx';
import Settings from './pages/Settings.jsx';
import Help from './pages/Help.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/ai-writer" element={<AIWriter />} />
        <Route path="/word-studio" element={<WordStudio />} />
        <Route path="/pdf-studio" element={<PDFStudio />} />
        <Route path="/presentation-studio" element={<PresentationStudio />} />
        <Route path="/file-analyzer" element={<FileAnalyzer />} />
        <Route path="/workspace" element={<Workspace />} />
        <Route path="/templates" element={<Templates />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/help" element={<Help />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
