import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import LandingPage from './pages/LandingPage'
import Login from './pages/Login'
import NotFoundPage from './pages/NotFoundPage'
import ProjectDiscovery from './pages/ProjectDiscovery'
import ProjectRequests from './pages/ProjectRequests'
import Recommendations from './pages/Recommendations'
import IdeaDetails from './pages/IdeaDetails'
import OriginalityReport from './pages/OriginalityReport'
import ImprovedProject from './pages/ImprovedProject'
import DevelopmentBlueprint from './pages/DevelopmentBlueprint'
import SavedIdeas from './pages/SavedIdeas'
import Signup from './pages/Signup'
import { GuestRoute, ProtectedRoute } from './components/ProtectedRoute'
import ThemeToggle from './components/ThemeToggle'
import './styles/discovery.css'

function App() {
  return (
    <BrowserRouter>
      <ThemeToggle />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/signup"
          element={<GuestRoute><Signup /></GuestRoute>}
        />
        <Route
          path="/login"
          element={<GuestRoute><Login /></GuestRoute>}
        />
        <Route
          path="/dashboard"
          element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
        />
        <Route
          path="/create-project"
          element={<ProtectedRoute><ProjectDiscovery /></ProtectedRoute>}
        />
        <Route
          path="/recommendations/:requestId"
          element={<ProtectedRoute><Recommendations /></ProtectedRoute>}
        />
        <Route
          path="/generated-ideas"
          element={<ProtectedRoute><Recommendations /></ProtectedRoute>}
        />
        <Route
          path="/ideas/:ideaId"
          element={<ProtectedRoute><IdeaDetails /></ProtectedRoute>}
        />
        <Route
          path="/ideas/:ideaId/originality"
          element={<ProtectedRoute><OriginalityReport /></ProtectedRoute>}
        />
        <Route
          path="/ideas/:ideaId/improvements/:projectId"
          element={<ProtectedRoute><ImprovedProject /></ProtectedRoute>}
        />
        <Route
          path="/ideas/:ideaId/improvements/:projectId/blueprint/:blueprintId?"
          element={<ProtectedRoute><DevelopmentBlueprint /></ProtectedRoute>}
        />
        <Route
          path="/project-requests"
          element={<ProtectedRoute><ProjectRequests /></ProtectedRoute>}
        />
        <Route
          path="/project-requests/:requestId"
          element={<ProtectedRoute><ProjectRequests /></ProtectedRoute>}
        />
        <Route
          path="/saved-ideas"
          element={<ProtectedRoute><SavedIdeas /></ProtectedRoute>}
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
