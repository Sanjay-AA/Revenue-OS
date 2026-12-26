import { MotionConfig } from 'motion/react'
import React from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '@/components/shell/AppShell'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AppProvider, useApp } from '@/context/AppContext'
import { AttendancePage } from '@/pages/AttendancePage'
import { DashboardPage } from '@/pages/DashboardPage'
import { DealsMouPage } from '@/pages/DealsMouPage'
import { DemosPage } from '@/pages/DemosPage'
import { LeadsPage } from '@/pages/LeadsPage'
import { PipelinePage } from '@/pages/PipelinePage'
import { PlaybookPage } from '@/pages/PlaybookPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { TeamPage } from '@/pages/TeamPage'
import { TodayPage } from '@/pages/TodayPage'

function RoleHomeRedirect() {
  const { role } = useApp()
  return <Navigate to={role === 'Admin' ? '/dashboard' : '/today'} replace />
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { role } = useApp()
  if (role !== 'Admin') {
    return <Navigate to="/today" replace />
  }
  return <>{children}</>
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<AppShell />}>
              <Route index element={<RoleHomeRedirect />} />
              <Route path="/today" element={<TodayPage />} />
              <Route path="/pipeline" element={<PipelinePage />} />
              <Route path="/leads" element={<LeadsPage />} />
              <Route path="/demos" element={<DemosPage />} />
              <Route path="/deals-mou" element={<DealsMouPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route
                path="/attendance"
                element={
                  <AdminRoute>
                    <AttendancePage />
                  </AdminRoute>
                }
              />
              <Route
                path="/team"
                element={
                  <AdminRoute>
                    <TeamPage />
                  </AdminRoute>
                }
              />
              <Route path="/playbook" element={<PlaybookPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<RoleHomeRedirect />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </TooltipProvider>
    </MotionConfig>
  )
}

export default App
