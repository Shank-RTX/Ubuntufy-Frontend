import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './contexts/AuthContext.tsx'
import { ThemeProvider } from './contexts/ThemeContext.tsx'
import AppRoutes from './routes/AppRoutes'
import ScrollToHash from './components/common/ScrollToHash'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeProvider>
          <ScrollToHash />
          <Toaster
            position="top-center"
            toastOptions={{
              duration: 3500,
              style: {
                background: '#00152d',
                color: '#f1f0f4',
                border: '1px solid #fea619',
                borderRadius: '16px',
                fontSize: '13px',
                fontWeight: 600,
                boxShadow: '0 10px 28px rgba(0, 12, 28, 0.45)',
              },
              success: {
                iconTheme: { primary: '#7ffc97', secondary: '#00152d' },
              },
              error: {
                style: { border: '1px solid rgba(242, 202, 197, 0.45)' },
                iconTheme: { primary: '#f2cac5', secondary: '#00152d' },
              },
            }}
          />
          <AppRoutes />
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
