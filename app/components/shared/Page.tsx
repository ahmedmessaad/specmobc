import type { ReactNode } from 'react'
import Footer from '@/app/components/Footer'
import Navbar from '@/app/components/Navbar'

/** Every page: header, content, footer. */
export default function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`v3 ${className}`}>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </div>
  )
}
