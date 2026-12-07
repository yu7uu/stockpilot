import { useEffect } from 'react'
import { BrowserRouter, useLocation } from 'react-router-dom'
import { AppRoutes } from './router'
import { DataProvider, useData } from '../store/DataContext'
import { ToastProvider } from '../components/shared/ToastContext'

function ThemeController({ children }) {
  const { db } = useData()
  const theme = db.settings.theme === 'light' ? 'light' : 'dark'

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0B0D12' : '#F4F6F8')
  }, [theme])

  return children
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' })
  }, [pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <DataProvider>
          <ThemeController>
            <ScrollToTop />
            <AppRoutes />
          </ThemeController>
        </DataProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}
