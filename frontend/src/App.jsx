import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { isPersonalAccount, isOrganizationAccount, defaultHomePath } from './utils/accountType'
import Landing from './pages/Landing'
import Login from './pages/Login'
import ForgotPassword from './pages/ForgotPassword'
import Dashboard from './pages/Dashboard'
import Projects from './pages/Projects'
import ProjectDetail from './pages/ProjectDetail'
import PersonalPinGate from './components/PersonalPinGate'
import Calendar from './pages/Calendar'
import Notifications from './pages/Notifications'
import Profile from './pages/Profile'
import Organization from './pages/Organization'
import Invites from './pages/Invites'
import AcceptInvite from './pages/AcceptInvite'
import DeclineInvite from './pages/DeclineInvite'
import Admin from './pages/Admin'
import Checkout from './pages/Checkout'
import PaymentSuccess from './pages/PaymentSuccess'
import PaymentFailure from './pages/PaymentFailure'
import Layout from './components/Layout'
import BrandLogo from './components/BrandLogo'

function LoadingScreen() {
  return (
    <div className="loading-screen">
      <BrandLogo color="auto" size={48} withText textClassName="text-app text-lg" />
      <div className="loading-spinner" />
      <p className="text-app-muted text-sm font-medium">Loading…</p>
    </div>
  )
}

function Protected({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingScreen />
  if (!user) return <Navigate to="/login" replace />
  return children
}

function AdminOnly({ children }) {
  const { user } = useAuth()
  if (user?.role !== 'ADMIN') return <Navigate to={defaultHomePath(user)} replace />
  return children
}

function OrgPaidOnly({ children }) {
  const { user } = useAuth()
  if (!user?.canAccessOrganization && !user?.orgRole) {
    return <Navigate to={defaultHomePath(user)} replace />
  }
  return children
}

function OrganizationAccountOnly({ children }) {
  const { user } = useAuth()
  if (isPersonalAccount(user)) {
    return <Navigate to="/personal" replace />
  }
  return children
}

function HomeRedirect() {
  const { user } = useAuth()
  return <Navigate to={defaultHomePath(user)} replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/invites/accept/:token" element={<AcceptInvite />} />
      <Route path="/invites/decline/:token" element={<DeclineInvite />} />
      <Route path="/payment/success" element={<PaymentSuccess />} />
      <Route path="/payment/failure" element={<PaymentFailure />} />
      <Route element={<Protected><Layout /></Protected>}>
        <Route path="/home" element={<HomeRedirect />} />
        <Route path="/dashboard" element={<OrganizationAccountOnly><Dashboard /></OrganizationAccountOnly>} />
        <Route path="/projects" element={<OrganizationAccountOnly><Projects /></OrganizationAccountOnly>} />
        <Route path="/projects/:id" element={<OrganizationAccountOnly><ProjectDetail /></OrganizationAccountOnly>} />
        {/* Personal users need Invites to accept project invites, then unlock team features */}
        <Route path="/invites" element={<Invites />} />
        <Route path="/personal" element={<PersonalPinGate />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/organization" element={<OrganizationAccountOnly><OrgPaidOnly><Organization /></OrgPaidOnly></OrganizationAccountOnly>} />
        <Route path="/admin" element={<AdminOnly><Admin /></AdminOnly>} />
        <Route path="/checkout" element={<OrganizationAccountOnly><Checkout /></OrganizationAccountOnly>} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}
