"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle } from 'lucide-react'
import { benchmarkApi, performanceApi, type BenchmarkData, type PerformanceLog } from "@/lib/api"

export function BenchmarkChart() {
  const [benchmarkData, setBenchmarkData] = React.useState<BenchmarkData[]>([])
  const [performanceData, setPerformanceData] = React.useState<PerformanceLog[]>([])
  const [loading, setLoading] = React.useState(true)
  const [isUsingMockData, setIsUsingMockData] = React.useState(false)

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const [benchmark, performance] = await Promise.all([
          benchmarkApi.getBenchmark(),
          performanceApi.getPerformanceLogs()
        ])
        setBenchmarkData(benchmark)
        setPerformanceData(performance)
        
        // Check if using mock data
        const hasMockBenchmark = benchmark.some(item => item.index_name === "S&P 500")
        setIsUsingMockData(hasMockBenchmark)
      } catch (error) {
        console.error('Error fetching benchmark data:', error)
        setIsUsingMockData(true)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <Card className="col-span-full lg:col-span-2">
        <CardHeader>
          <CardTitle>Benchmark Comparison</CardTitle>
          <CardDescription>Portfolio vs Market Index</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-48 bg-muted animate-pulse rounded" />
        </CardContent>
      </Card>
    )
  }

  const latestBenchmark = benchmarkData[benchmarkData.length - 1]
  const latestPerformance = performanceData[performanceData.length - 1]

  return (
    <Card className="col-span-full lg:col-span-2">
      <CardHeader>
        <CardTitle>Benchmark Comparison</CardTitle>
        <CardDescription>Portfolio vs Market Index Performance</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isUsingMockData && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-xs">
              Using demo benchmark data
            </AlertDescription>
          </Alert>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-sm font-medium">Portfolio Performance</div>
            <div className="text-2xl font-bold text-blue-600">
              {latestPerformance?.return_percentage.toFixed(2) || '0.00'}%
            </div>
            <div className="text-xs text-muted-foreground">
              Current return rate
            </div>
          </div>
          <div className="space-y-2">
            <div className="text-sm font-medium">
              {latestBenchmark?.index_name || 'Market Index'}
            </div>
            <div className="text-2xl font-bold text-green-600">
              {latestBenchmark?.value.toFixed(2) || '0.00'}
            </div>
            <div className="text-xs text-muted-foreground">
              Index value
            </div>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="text-sm font-medium">Recent Performance Data</div>
          <div className="space-y-1">
            {performanceData.slice(-3).map((item, index) => (
              <div key={item.id} className="flex justify-between items-center text-sm">
                <span>{new Date(item.date).toLocaleDateString()}</span>
                <span className={item.return_percentage >= 0 ? 'text-green-600' : 'text-red-600'}>
                  {item.return_percentage.toFixed(2)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
