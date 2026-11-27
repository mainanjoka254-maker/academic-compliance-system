import { ReactNode } from 'react'

interface PageContainerProps {
  className?: string
  children: ReactNode
}

export default function PageContainer({ className, children }: PageContainerProps) {
  return (
    <div className={`adcs-page-bg adcs-content-layer min-h-screen relative overflow-hidden ${className || ''}`}>
      <div className="adcs-bg-blob adcs-bg-blob-1" />
      <div className="adcs-bg-blob adcs-bg-blob-2" />
      <div className="adcs-bg-blob adcs-bg-blob-3" />
      <div className="adcs-bg-mesh" />
      <div className="relative z-10">{children}</div>
    </div>
  )
}
