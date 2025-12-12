import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import CarsPage from './pages/CarsPage';
import GitHubPage from './pages/GitHubPage';

function App() {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/cars" element={<CarsPage />} />
            <Route path="/github" element={<GitHubPage />} />
            <Route path="/" element={<Navigate to="/cars" replace />} />
        </Routes>
    );
}

export default App;
