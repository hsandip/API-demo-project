import type { ReactNode } from 'react'
import { Sidebar } from './Sidebar'
import { ThemeProvider } from '../context/ThemeContext'

interface MainLayoutProps {
  children: ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <ThemeProvider>
      <Sidebar>
        {children}
      </Sidebar>
    </ThemeProvider>
  )
}
