"use client"

import * as React from "react"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { ThemeToggle } from "@/components/theme-toggle"
import { DownloadReport } from "@/components/download-report"
import { PortfolioOverview } from "@/components/portfolio-overview"
import { PortfolioTable } from "@/components/portfolio-table"
import { BenchmarkChart } from "@/components/benchmark-chart"
import { PerformancePage } from "@/components/performance-page"
import { BenchmarkPage } from "@/components/benchmark-page"
import { TaxPage } from "@/components/tax-page"
import { SettingsPage } from "@/components/settings-page"
import { TransactionsPage } from "@/components/transactions-page"

export default function DashboardPage() {
  const [currentPage, setCurrentPage] = React.useState('dashboard')

  React.useEffect(() => {
    const handleNavigate = (event: any) => {
      const url = event.detail
      if (url === '#') {
        setCurrentPage('dashboard')
      } else if (url.startsWith('#')) {
        setCurrentPage(url.substring(1))
      }
    }

    window.addEventListener('navigate', handleNavigate)
    return () => window.removeEventListener('navigate', handleNavigate)
  }, [])

  const renderPage = () => {
    switch (currentPage) {
      case 'performance':
        return <PerformancePage />
      case 'benchmark':
        return <BenchmarkPage />
      case 'tax':
        return <TaxPage />
      case 'settings':
        return <SettingsPage />
      case 'transactions':
        return <TransactionsPage />
      case 'portfolio':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold">Portfolio Management</h1>
              <p className="text-muted-foreground">Manage your investment portfolio</p>
            </div>
            <PortfolioOverview />
            <PortfolioTable />
          </div>
        )
      default:
        return (
          <div className="space-y-6">
            <PortfolioOverview />
            
            <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <PortfolioTable />
              </div>
              <div className="lg:col-span-1">
                <BenchmarkChart />
              </div>
            </div>
          </div>
        )
    }
  }

  const getPageTitle = () => {
    switch (currentPage) {
      case 'performance': return 'Performance'
      case 'benchmark': return 'Benchmark'
      case 'tax': return 'Tax Records'
      case 'settings': return 'Settings'
      case 'portfolio': return 'Portfolio'
      case 'transactions': return 'Transactions'
      default: return 'Dashboard'
    }
  }

  return (
    <>
      <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <div className="flex items-center gap-2 flex-1">
          <h1 className="font-semibold">{getPageTitle()}</h1>
        </div>
        <div className="flex items-center gap-2">
          <DownloadReport />
          <ThemeToggle />
        </div>
      </header>
      <div className="flex flex-1 flex-col gap-4 p-4">
        {renderPage()}
      </div>
    </>
  )
}
