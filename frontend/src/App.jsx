// The top-level component: which page shows for which URL
import { Routes, Route } from 'react-router-dom';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<h1>📖StudyForge is running</h1>} />
    </Routes>
  );
}