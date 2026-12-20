import React from 'react'
import AppRoutes from './routes/AppRoutes'
import { Toaster } from 'react-hot-toast'

const App = () => {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: "14px",
            padding: "12px 16px",
            fontSize: "14px",
            fontWeight: 500,
          },
          success: {
            iconTheme: { primary: "#10b981", secondary: "#fff" },
            style: { border: "1px solid #a7f3d0", background: "#ecfdf5", color: "#065f46" },
          },
          error: {
            iconTheme: { primary: "#ef4444", secondary: "#fff" },
            style: { border: "1px solid #fecaca", background: "#fef2f2", color: "#991b1b" },
          },
        }}
      />
      <AppRoutes />
    </>
  )
}

export default App