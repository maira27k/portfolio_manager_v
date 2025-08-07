"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, TrendingUp, TrendingDown } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts"
import { performanceApi, type PerformanceLog } from "@/lib/api"

export function PerformancePage() {
  const [performanceData, setPerformanceData] = React.useState<PerformanceLog[]>([])
  const [loading, setLoading] = React.useState(true)
  const [isUsingMockData, setIsUsingMockData] = React.useState(false)

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const performance = await performanceApi.getPerformanceLogs()
        setPerformanceData(performance)
        setIsUsingMockData(performance.some(p => p.return_percentage === 8.5))
      } catch (error) {
        console.error('Error fetching performance data:', error)
        setIsUsingMockData(true)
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
        <div className="grid gap-4 md:grid-cols-3">
          {[...Array(3)].map((_, i) => (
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
        <Card>
          <CardContent>
            <div className="h-80 bg-muted animate-pulse rounded" />
          </CardContent>
        </Card>
      </div>
    )
  }

  const latestPerformance = performanceData[performanceData.length - 1]
  const previousPerformance = performanceData[performanceData.length - 2]
  const performanceChange = latestPerformance && previousPerformance 
    ? latestPerformance.return_percentage - previousPerformance.return_percentage 
    : 0

  const totalReturn = performanceData.reduce((sum, p) => sum + p.return_percentage, 0) / performanceData.length
  const bestPerformance = Math.max(...performanceData.map(p => p.return_percentage))
  const worstPerformance = Math.min(...performanceData.map(p => p.return_percentage))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Performance Analytics</h1>
        <p className="text-muted-foreground">Track your portfolio performance over time</p>
      </div>

      {isUsingMockData && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Using demo performance data. Connect to backend for live analytics.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Return</CardTitle>
            {(latestPerformance?.return_percentage || 0) >= 0 ? (
              <TrendingUp className="h-4 w-4 text-green-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-600" />
            )}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {latestPerformance?.return_percentage.toFixed(2) || '0.00'}%
            </div>
            <p className="text-xs text-muted-foreground">
              {performanceChange > 0 ? '+' : ''}{performanceChange.toFixed(2)}% from last period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Return</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalReturn.toFixed(2)}%</div>
            <p className="text-xs text-muted-foreground">Historical average</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Best Performance</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{bestPerformance.toFixed(2)}%</div>
            <p className="text-xs text-muted-foreground">Peak return</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Worst Performance</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{worstPerformance.toFixed(2)}%</div>
            <p className="text-xs text-muted-foreground">Lowest return</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Performance Trend</CardTitle>
            <CardDescription>Portfolio return percentage over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(value) => new Date(value).toLocaleDateString()}
                  />
                  <YAxis />
                  <Tooltip 
                    labelFormatter={(value) => new Date(value).toLocaleDateString()}
                    formatter={(value: number) => [`${value.toFixed(2)}%`, 'Return']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="return_percentage" 
                    stroke="#8884d8" 
                    strokeWidth={2}
                    dot={{ fill: '#8884d8' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Portfolio Value</CardTitle>
            <CardDescription>Total portfolio value over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(value) => new Date(value).toLocaleDateString()}
                  />
                  <YAxis />
                  <Tooltip 
                    labelFormatter={(value) => new Date(value).toLocaleDateString()}
                    formatter={(value: number) => [`$${value.toLocaleString()}`, 'Value']}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#82ca9d" 
                    fill="#82ca9d" 
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Performance History</CardTitle>
          <CardDescription>Detailed performance records</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {performanceData.map((item) => (
              <div key={item.id} className="flex justify-between items-center p-3 border rounded-lg">
                <div>
                  <div className="font-medium">{new Date(item.date).toLocaleDateString()}</div>
                  <div className="text-sm text-muted-foreground">
                    Portfolio Value: ${item.value.toLocaleString()}
                  </div>
                </div>
                <div className={`text-right ${item.return_percentage >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  <div className="font-bold">{item.return_percentage.toFixed(2)}%</div>
                  <div className="text-xs">Return</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
