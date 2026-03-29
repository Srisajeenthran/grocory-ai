import { Routes, Route } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import POS from './pages/POS'
import Inventory from './pages/Inventory'
import Customers from './pages/Customers'
import Reports from './pages/Reports'
import AIAssistant from './pages/AIAssistant'
import Profile from './pages/Profile'
import Staff from './pages/Staff'
import Login from './pages/Login'
import Navbar from './components/layout/Navbar'
import ChatWidget from './components/ai/ChatWidget'
import ProtectedRoute from './router/ProtectedRoute'
import { useSelector } from 'react-redux'

function App() {
  const { isAuthenticated } = useSelector(state => state.auth);

  return (
    <div className="h-screen bg-slate-950 text-slate-50 font-sans selection:bg-blue-500/30 overflow-hidden flex flex-col">
      {/* Background Gradients */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full" />
      </div>

      {isAuthenticated && <Navbar />}
      
      <main className="relative flex-1 overflow-hidden flex flex-col">
        {/* Navbar Spacer */}
        {isAuthenticated && <div className="h-16 md:h-32 flex-shrink-0" />}
        {!isAuthenticated && <div className="h-4 flex-shrink-0" />}

        <div className="flex-1 overflow-hidden px-3 md:px-6 pb-8 max-w-[1600px] mx-auto w-full flex flex-col">
          <Routes>
            <Route path="/login" element={<Login />} />
            
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/pos" element={<POS />} />
              <Route path="/inventory" element={<Inventory />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/ai" element={<AIAssistant />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/staff" element={<Staff />} />
            </Route>
          </Routes>
        </div>
      </main>

      {isAuthenticated && <ChatWidget />}
    </div>
  )
}

export default App
