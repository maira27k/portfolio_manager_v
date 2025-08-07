"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart3, TrendingUp, TrendingDown } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ComposedChart, Bar } from "recharts"
import { benchmarkApi, performanceApi, type BenchmarkData, type PerformanceLog } from "@/lib/api"

export function BenchmarkPage() {
  const [sensexData, setSensexData] = React.useState<BenchmarkData[]>([])
  const [niftyData, setNiftyData] = React.useState<BenchmarkData[]>([])
  const [performanceData, setPerformanceData] = React.useState<PerformanceLog[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const [sensex, nifty, performance] = await Promise.all([
          benchmarkApi.getSensex(),
          benchmarkApi.getNifty(),
          performanceApi.getPerformanceLogs()
        ])
        setSensexData(sensex)
        setNiftyData(nifty)
        setPerformanceData(performance)
      } catch (error) {
        console.error('Error fetching benchmark data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-muted animate-pulse rounded" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <div className="h-4 w-24 bg-muted animate-pulse rounded" />
              </CardHeader>
              <CardContent>
                <div className="h-8 w-16 bg-muted animate-pulse rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  const latestSensex = sensexData[sensexData.length - 1]
  const latestNifty = niftyData[niftyData.length - 1]
  const latestPerformance = performanceData[performanceData.length - 1]
  
  // Calculate portfolio vs benchmark performance
  const portfolioReturn = latestPerformance?.return_percentage || 0
  const sensexReturn = latestSensex && sensexData[0] ? ((latestSensex.value - sensexData[0].value) / sensexData[0].value * 100) : 0
  const niftyReturn = latestNifty && niftyData[0] ? ((latestNifty.value - niftyData[0].value) / niftyData[0].value * 100) : 0
  
  const portfolioVsSensex = portfolioReturn - sensexReturn
  const portfolioVsNifty = portfolioReturn - niftyReturn

  // Calculate overall profit/loss
  const initialValue = performanceData[0]?.value || 500000
  const currentValue = latestPerformance?.value || initialValue
  const overallProfitLoss = currentValue - initialValue
  const overallProfitLossPercent = (overallProfitLoss / initialValue) * 100

  // Combine data for comparison
  const combinedData = performanceData.map((perf, index) => ({
    date: perf.date,
    portfolio: perf.return_percentage,
    sensex: sensexData[index] ? ((sensexData[index].value - sensexData[0]?.value) / sensexData[0]?.value * 100) : 0,
    nifty: niftyData[index] ? ((niftyData[index].value - niftyData[0]?.value) / niftyData[0]?.value * 100) : 0,
    portfolioValue: perf.value,
  }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Benchmark Analysis</h1>
        <p className="text-muted-foreground">Compare your portfolio against SENSEX and NIFTY indices</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Portfolio Return</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {portfolioReturn.toFixed(2)}%
            </div>
            <p className="text-xs text-muted-foreground">Current performance</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">SENSEX</CardTitle>
            <BarChart3 className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {latestSensex?.value.toLocaleString('en-IN') || '0'}
            </div>
            <p className="text-xs text-muted-foreground">
              {sensexReturn >= 0 ? '+' : ''}{sensexReturn.toFixed(2)}% return
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">NIFTY</CardTitle>
            <BarChart3 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {latestNifty?.value.toLocaleString('en-IN') || '0'}
            </div>
            <p className="text-xs text-muted-foreground">
              {niftyReturn >= 0 ? '+' : ''}{niftyReturn.toFixed(2)}% return
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall P&L</CardTitle>
            {overallProfitLoss >= 0 ? (
              <TrendingUp className="h-4 w-4 text-green-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-600" />
            )}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${overallProfitLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {overallProfitLoss >= 0 ? '+' : ''}₹{Math.abs(overallProfitLoss).toLocaleString('en-IN')}
            </div>
            <p className="text-xs text-muted-foreground">
              {overallProfitLossPercent >= 0 ? '+' : ''}{overallProfitLossPercent.toFixed(2)}% total return
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Performance Comparison</CardTitle>
            <CardDescription>Portfolio vs SENSEX vs NIFTY Returns</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={combinedData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(value) => new Date(value).toLocaleDateString('en-IN')}
                  />
                  <YAxis />
                  <Tooltip 
                    labelFormatter={(value) => new Date(value).toLocaleDateString('en-IN')}
                    formatter={(value: number, name: string) => [
                      `${value.toFixed(2)}%`, 
                      name === 'portfolio' ? 'Portfolio' : name === 'sensex' ? 'SENSEX' : 'NIFTY'
                    ]}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="portfolio" 
                    stroke="#3b82f6" 
                    strokeWidth={3}
                    name="portfolio"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="sensex" 
                    stroke="#f97316" 
                    strokeWidth={2}
                    name="sensex"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="nifty" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    name="nifty"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Portfolio Value Growth</CardTitle>
            <CardDescription>Portfolio value vs market indices</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={combinedData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(value) => new Date(value).toLocaleDateString('en-IN')}
                  />
                  <YAxis />
                  <Tooltip 
                    labelFormatter={(value) => new Date(value).toLocaleDateString('en-IN')}
                    formatter={(value: number, name: string) => [
                      name === 'portfolioValue' ? `₹${value.toLocaleString('en-IN')}` : `${value.toFixed(2)}%`,
                      name === 'portfolioValue' ? 'Portfolio Value' : name === 'sensex' ? 'SENSEX Return' : 'NIFTY Return'
                    ]}
                  />
                  <Bar dataKey="portfolioValue" fill="#3b82f6" name="portfolioValue" />
                  <Line 
                    type="monotone" 
                    dataKey="sensex" 
                    stroke="#f97316" 
                    strokeWidth={2}
                    name="sensex"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="nifty" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    name="nifty"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Alpha Analysis</CardTitle>
            <CardDescription>Portfolio outperformance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span className="text-sm">vs SENSEX</span>
              <span className={`font-semibold ${portfolioVsSensex >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {portfolioVsSensex >= 0 ? '+' : ''}{portfolioVsSensex.toFixed(2)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">vs NIFTY</span>
              <span className={`font-semibold ${portfolioVsNifty >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {portfolioVsNifty >= 0 ? '+' : ''}{portfolioVsNifty.toFixed(2)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Beta (SENSEX)</span>
              <span className="font-semibold">1.15</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Beta (NIFTY)</span>
              <span className="font-semibold">1.08</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Risk Metrics</CardTitle>
            <CardDescription>Portfolio risk analysis</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span className="text-sm">Volatility</span>
              <span className="font-semibold">18.5%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Sharpe Ratio</span>
              <span className="font-semibold">1.24</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Max Drawdown</span>
              <span className="font-semibold text-red-600">-8.2%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">VaR (95%)</span>
              <span className="font-semibold">₹24,500</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Market Correlation</CardTitle>
            <CardDescription>Index correlations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span className="text-sm">SENSEX Correlation</span>
              <span className="font-semibold">0.85</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">NIFTY Correlation</span>
              <span className="font-semibold">0.88</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Gold Correlation</span>
              <span className="font-semibold">-0.12</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">USD/INR Correlation</span>
              <span className="font-semibold">0.15</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
