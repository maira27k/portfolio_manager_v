"use client"

import * as React from "react"
import { Download } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { portfolioApi, transactionsApi, taxApi, performanceApi } from "@/lib/api"

export function DownloadReport() {
  const [isGenerating, setIsGenerating] = React.useState(false)

  const generateReport = async () => {
    setIsGenerating(true)
    try {
      // Fetch all data
      const [portfolio, transactions, taxRecords, performance] = await Promise.all([
        portfolioApi.getItems(),
        transactionsApi.getTransactions(),
        taxApi.getTaxRecords(),
        performanceApi.getPerformanceLogs()
      ])

      // Calculate totals
      const totalPortfolioValue = portfolio.reduce((sum, item) => sum + (item.quantity * item.price), 0)
      const totalTransactions = transactions.reduce((sum, tx) => sum + tx.amount, 0)
      const totalTaxAmount = taxRecords.reduce((sum, record) => sum + record.amount, 0)

      // Generate report content
      const reportContent = `
PORTFOLIO MANAGER REPORT
Generated on: ${new Date().toLocaleDateString()}

=== PORTFOLIO SUMMARY ===
Total Portfolio Value: $${totalPortfolioValue.toLocaleString()}
Number of Holdings: ${portfolio.length}

=== PORTFOLIO HOLDINGS ===
${portfolio.map(item => 
  `${item.name}: ${item.quantity} units @ $${item.price} = $${(item.quantity * item.price).toFixed(2)}`
).join('\n')}

=== TRANSACTION SUMMARY ===
Total Transaction Amount: $${totalTransactions.toLocaleString()}
Number of Transactions: ${transactions.length}

Recent Transactions:
${transactions.slice(-5).map(tx => 
  `${new Date(tx.date).toLocaleDateString()}: ${tx.type} - $${tx.amount}`
).join('\n')}

=== TAX RECORDS ===
Total Tax Amount: $${totalTaxAmount.toLocaleString()}
Number of Records: ${taxRecords.length}

=== PERFORMANCE DATA ===
${performance.slice(-5).map(perf => 
  `${new Date(perf.date).toLocaleDateString()}: ${perf.return_percentage.toFixed(2)}% return`
).join('\n')}

=== END OF REPORT ===
      `

      // Create and download file
      const blob = new Blob([reportContent], { type: 'text/plain' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `portfolio-report-${new Date().toISOString().split('T')[0]}.txt`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error generating report:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <Button onClick={generateReport} disabled={isGenerating}>
      <Download className="h-4 w-4 mr-2" />
      {isGenerating ? 'Generating...' : 'Download Report'}
    </Button>
  )
}
