"use client"

import * as React from "react"
import { Plus, TrendingUp, TrendingDown, Search } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { transactionsApi, stockApi, portfolioApi, taxUtils, type Transaction } from "@/lib/api"

export function TransactionsPage() {
  const [transactions, setTransactions] = React.useState<Transaction[]>([])
  const [loading, setLoading] = React.useState(true)
  const [isAddDialogOpen, setIsAddDialogOpen] = React.useState(false)
  const [newTransaction, setNewTransaction] = React.useState({
    type: 'BUY' as 'BUY' | 'SELL',
    symbol: '',
    quantity: '',
    price: ''
  })
  const [searchTerm, setSearchTerm] = React.useState('')

  const stocks = stockApi.getStocks()
  const filteredStocks = stocks.filter(stock => 
    stock.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
    stock.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const fetchTransactions = async () => {
    try {
      setLoading(true)
      const data = await transactionsApi.getTransactions()
      setTransactions(data)
    } catch (error) {
      console.error('Error fetching transactions:', error)
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    fetchTransactions()
  }, [])

  const handleAddTransaction = async () => {
    if (!newTransaction.symbol || !newTransaction.quantity || !newTransaction.price) return

    const quantity = parseInt(newTransaction.quantity)
    const price = parseFloat(newTransaction.price)
    const amount = quantity * price

    try {
      const transaction: Omit<Transaction, 'id'> = {
        type: newTransaction.type,
        symbol: newTransaction.symbol,
        quantity,
        price,
        amount,
        date: new Date().toISOString().split('T')[0]
      }

      await transactionsApi.addTransaction(transaction)
      
      // Add to local state
      const newTx: Transaction = {
        id: Date.now(),
        ...transaction
      }
      setTransactions(prev => [newTx, ...prev])

      // Update portfolio if buying
      if (newTransaction.type === 'BUY') {
        await portfolioApi.addItem({
          name: newTransaction.symbol,
          quantity,
          price,
          currentPrice: stockApi.getStockPrice(newTransaction.symbol)
        })
      }

      // Calculate and add tax record
      const stt = taxUtils.calculateSTT(amount, newTransaction.type)
      if (stt > 0) {
        // Add STT record (this would typically be done in backend)
        console.log(`STT calculated: ₹${stt.toFixed(2)}`)
      }

      setNewTransaction({ type: 'BUY', symbol: '', quantity: '', price: '' })
      setIsAddDialogOpen(false)
    } catch (error) {
      console.error('Error adding transaction:', error)
    }
  }

  const handleStockSelect = (symbol: string) => {
    const stock = stocks.find(s => s.symbol === symbol)
    if (stock) {
      setNewTransaction(prev => ({
        ...prev,
        symbol,
        price: stock.price.toString()
      }))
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

  const totalBuyAmount = transactions.filter(t => t.type === 'BUY').reduce((sum, t) => sum + t.amount, 0)
  const totalSellAmount = transactions.filter(t => t.type === 'SELL').reduce((sum, t) => sum + t.amount, 0)
  const netAmount = totalBuyAmount - totalSellAmount

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Transactions</h1>
          <p className="text-muted-foreground">Buy and sell stocks, track your trading history</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Transaction
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add Transaction</DialogTitle>
              <DialogDescription>
                Buy or sell stocks from the Indian stock market.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="type" className="text-right">
                  Type
                </Label>
                <Select value={newTransaction.type} onValueChange={(value: 'BUY' | 'SELL') => setNewTransaction({ ...newTransaction, type: value })}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BUY">BUY</SelectItem>
                    <SelectItem value="SELL">SELL</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="search" className="text-right">
                  Search Stock
                </Label>
                <div className="col-span-3 space-y-2">
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search stocks..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-8"
                    />
                  </div>
                  {searchTerm && (
                    <div className="max-h-40 overflow-y-auto border rounded-md">
                      {filteredStocks.slice(0, 5).map((stock) => (
                        <div
                          key={stock.symbol}
                          className="p-2 hover:bg-muted cursor-pointer border-b last:border-b-0"
                          onClick={() => {
                            handleStockSelect(stock.symbol)
                            setSearchTerm('')
                          }}
                        >
                          <div className="flex justify-between items-center">
                            <div>
                              <div className="font-medium">{stock.symbol}</div>
                              <div className="text-sm text-muted-foreground">{stock.name}</div>
                            </div>
                            <div className="text-right">
                              <div className="font-medium">₹{stock.price.toFixed(2)}</div>
                              <div className={`text-sm ${stock.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {stock.change >= 0 ? '+' : ''}{stock.change}%
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="symbol" className="text-right">
                  Symbol
                </Label>
                <Input
                  id="symbol"
                  placeholder="e.g., RELIANCE"
                  value={newTransaction.symbol}
                  onChange={(e) => setNewTransaction({ ...newTransaction, symbol: e.target.value.toUpperCase() })}
                  className="col-span-3"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="quantity" className="text-right">
                  Quantity
                </Label>
                <Input
                  id="quantity"
                  type="number"
                  placeholder="Number of shares"
                  value={newTransaction.quantity}
                  onChange={(e) => setNewTransaction({ ...newTransaction, quantity: e.target.value })}
                  className="col-span-3"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="price" className="text-right">
                  Price (₹)
                </Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  placeholder="Price per share"
                  value={newTransaction.price}
                  onChange={(e) => setNewTransaction({ ...newTransaction, price: e.target.value })}
                  className="col-span-3"
                />
              </div>

              {newTransaction.quantity && newTransaction.price && (
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right">Total Amount</Label>
                  <div className="col-span-3 text-lg font-semibold">
                    ₹{(parseInt(newTransaction.quantity || '0') * parseFloat(newTransaction.price || '0')).toLocaleString('en-IN')}
                  </div>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button onClick={handleAddTransaction}>Add Transaction</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bought</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">₹{totalBuyAmount.toLocaleString('en-IN')}</div>
            <p className="text-xs text-muted-foreground">Money invested</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sold</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">₹{totalSellAmount.toLocaleString('en-IN')}</div>
            <p className="text-xs text-muted-foreground">Money received</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Amount</CardTitle>
            {netAmount >= 0 ? (
              <TrendingUp className="h-4 w-4 text-green-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-600" />
            )}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${netAmount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ₹{Math.abs(netAmount).toLocaleString('en-IN')}
            </div>
            <p className="text-xs text-muted-foreground">
              {netAmount >= 0 ? 'Net profit' : 'Net investment'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
            <Plus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{transactions.length}</div>
            <p className="text-xs text-muted-foreground">Trading activities</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>Your complete trading history</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Symbol</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell>{new Date(transaction.date).toLocaleDateString('en-IN')}</TableCell>
                  <TableCell>
                    <Badge variant={transaction.type === 'BUY' ? 'destructive' : 'default'}>
                      {transaction.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">{transaction.symbol}</TableCell>
                  <TableCell>{transaction.quantity.toLocaleString('en-IN')}</TableCell>
                  <TableCell>₹{transaction.price.toFixed(2)}</TableCell>
                  <TableCell className={transaction.type === 'BUY' ? 'text-red-600' : 'text-green-600'}>
                    {transaction.type === 'BUY' ? '-' : '+'}₹{transaction.amount.toLocaleString('en-IN')}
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
