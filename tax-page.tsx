"use client"

import * as React from "react"
import { Plus, FileText, Calculator, Info } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { taxApi, taxUtils, type TaxRecord } from "@/lib/api"

export function TaxPage() {
  const [taxRecords, setTaxRecords] = React.useState<TaxRecord[]>([])
  const [loading, setLoading] = React.useState(true)
  const [isAddDialogOpen, setIsAddDialogOpen] = React.useState(false)
  const [newRecord, setNewRecord] = React.useState({ type: '', amount: '', year: '2024' })

  const fetchTaxRecords = async () => {
    try {
      setLoading(true)
      const records = await taxApi.getTaxRecords()
      setTaxRecords(records)
    } catch (error) {
      console.error('Error fetching tax records:', error)
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    fetchTaxRecords()
  }, [])

  const handleAddRecord = async () => {
    if (!newRecord.type || !newRecord.amount) return

    try {
      await taxApi.addTaxRecord({
        type: newRecord.type,
        amount: parseFloat(newRecord.amount),
        year: parseInt(newRecord.year)
      })
      
      const newTaxRecord: TaxRecord = {
        id: Date.now(),
        type: newRecord.type,
        amount: parseFloat(newRecord.amount),
        year: parseInt(newRecord.year)
      }
      setTaxRecords(prev => [...prev, newTaxRecord])
      
      setNewRecord({ type: '', amount: '', year: '2024' })
      setIsAddDialogOpen(false)
    } catch (error) {
      console.error('Error adding tax record:', error)
    }
  }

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
      </div>
    )
  }

  const totalTaxAmount = taxRecords.reduce((sum, record) => sum + record.amount, 0)
  const currentYearRecords = taxRecords.filter(record => record.year === 2024)
  const stcgAmount = taxRecords.filter(record => record.type.toLowerCase().includes('short')).reduce((sum, r) => sum + r.amount, 0)
  const ltcgAmount = taxRecords.filter(record => record.type.toLowerCase().includes('long')).reduce((sum, r) => sum + r.amount, 0)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Tax Records</h1>
          <p className="text-muted-foreground">Manage tax obligations as per Indian tax laws</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Tax Record
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Tax Record</DialogTitle>
              <DialogDescription>
                Add a new tax-related transaction or obligation.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="type" className="text-right">
                  Type
                </Label>
                <Select value={newRecord.type} onValueChange={(value) => setNewRecord({ ...newRecord, type: value })}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select tax type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Short Term Capital Gains">Short Term Capital Gains (STCG)</SelectItem>
                    <SelectItem value="Long Term Capital Gains">Long Term Capital Gains (LTCG)</SelectItem>
                    <SelectItem value="Securities Transaction Tax">Securities Transaction Tax (STT)</SelectItem>
                    <SelectItem value="Dividend Tax">Dividend Tax</SelectItem>
                    <SelectItem value="Tax Deducted at Source">Tax Deducted at Source (TDS)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="amount" className="text-right">
                  Amount (₹)
                </Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  placeholder="Tax amount"
                  value={newRecord.amount}
                  onChange={(e) => setNewRecord({ ...newRecord, amount: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="year" className="text-right">
                  Financial Year
                </Label>
                <Select value={newRecord.year} onValueChange={(value) => setNewRecord({ ...newRecord, year: value })}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2024">FY 2024-25</SelectItem>
                    <SelectItem value="2023">FY 2023-24</SelectItem>
                    <SelectItem value="2022">FY 2022-23</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddRecord}>Add Record</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tax Liability</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalTaxAmount.toLocaleString('en-IN')}</div>
            <p className="text-xs text-muted-foreground">All years combined</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">FY 2024-25</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹{currentYearRecords.reduce((sum, r) => sum + r.amount, 0).toLocaleString('en-IN')}
            </div>
            <p className="text-xs text-muted-foreground">Current financial year</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">STCG Tax</CardTitle>
            <Badge variant="destructive" className="text-xs">15.6%</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">₹{stcgAmount.toLocaleString('en-IN')}</div>
            <p className="text-xs text-muted-foreground">Short term gains</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">LTCG Tax</CardTitle>
            <Badge variant="default" className="text-xs">10.4%</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">₹{ltcgAmount.toLocaleString('en-IN')}</div>
            <p className="text-xs text-muted-foreground">Long term gains</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Tax Calculator
            </CardTitle>
            <CardDescription>Calculate your capital gains tax</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Capital Gains Amount (₹)</Label>
              <Input type="number" placeholder="Enter gains amount" id="gainsAmount" />
            </div>
            <div className="space-y-2">
              <Label>Holding Period</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select holding period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="short">Short Term (&lt; 1 year)</SelectItem>
                  <SelectItem value="long">Long Term (&gt; 1 year)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button className="w-full" onClick={() => {
              const gainsInput = document.getElementById('gainsAmount') as HTMLInputElement;
              const gains = parseFloat(gainsInput?.value || '0');
              if (gains > 0) {
                const stcgTax = taxUtils.calculateSTCG(gains);
                const ltcgTax = taxUtils.calculateLTCG(gains);
                alert(`STCG Tax: ₹${stcgTax.toFixed(2)}\nLTCG Tax: ₹${ltcgTax.toFixed(2)}`);
              }
            }}>
              Calculate Tax
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="h-5 w-5" />
              Indian Tax Rules (2024-25)
            </CardTitle>
            <CardDescription>Current tax rates and regulations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-sm">
              <strong>STCG (Short Term):</strong> 15% + 4% cess = 15.6% on equity shares
            </div>
            <div className="text-sm">
              <strong>LTCG (Long Term):</strong> 10% + 4% cess = 10.4% on gains above ₹1 lakh
            </div>
            <div className="text-sm">
              <strong>STT on Purchase:</strong> 0.1% of transaction value
            </div>
            <div className="text-sm">
              <strong>STT on Sale:</strong> 0.25% of transaction value
            </div>
            <div className="text-sm">
              <strong>Holding Period:</strong> &gt;1 year for LTCG, &lt;1 year for STCG
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tax Records</CardTitle>
          <CardDescription>All your tax-related transactions and obligations</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Financial Year</TableHead>
                <TableHead>Tax Rate</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {taxRecords.map((record) => (
                <TableRow key={record.id}>
                  <TableCell className="font-medium">{record.type}</TableCell>
                  <TableCell>₹{record.amount.toLocaleString('en-IN')}</TableCell>
                  <TableCell>FY {record.year}-{(record.year + 1).toString().slice(-2)}</TableCell>
                  <TableCell>
                    {record.type.toLowerCase().includes('short') ? '15.6%' : 
                     record.type.toLowerCase().includes('long') ? '10.4%' :
                     record.type.toLowerCase().includes('stt') ? '0.1-0.25%' : 'Variable'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={record.year === 2024 ? "default" : "secondary"}>
                      {record.year === 2024 ? "Current" : "Previous"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
