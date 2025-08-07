"use client"

import * as React from "react"
import { Trash2, Plus, AlertCircle, CheckCircle } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { portfolioApi, type PortfolioItem } from "@/lib/api"

export function PortfolioTable() {
  const [portfolioItems, setPortfolioItems] = React.useState<PortfolioItem[]>([])
  const [loading, setLoading] = React.useState(true)
  const [isAddDialogOpen, setIsAddDialogOpen] = React.useState(false)
  const [newItem, setNewItem] = React.useState({ name: '', quantity: '', price: '' })
  const [isUsingMockData, setIsUsingMockData] = React.useState(false)

  const fetchPortfolioItems = async () => {
    try {
      setLoading(true)
      const items = await portfolioApi.getItems()
      setPortfolioItems(items)
      
      // Check if we're using mock data by looking for specific mock items
      const hasMockData = items.some(item => 
        ['AAPL', 'GOOGL', 'MSFT', 'TSLA'].includes(item.name) && 
        [150.25, 2800.50, 300.00, 800.00].includes(item.price)
      )
      setIsUsingMockData(hasMockData)
    } catch (error) {
      console.error('Error fetching portfolio items:', error)
      setIsUsingMockData(true)
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    fetchPortfolioItems()
  }, [])

  const handleAddItem = async () => {
    if (!newItem.name || !newItem.quantity || !newItem.price) {
      return
    }

    try {
      await portfolioApi.addItem({
        name: newItem.name.toUpperCase(),
        quantity: parseInt(newItem.quantity),
        price: parseFloat(newItem.price)
      })
      
      // If using mock data, add item locally
      if (isUsingMockData) {
        const newPortfolioItem: PortfolioItem = {
          id: Date.now(),
          name: newItem.name.toUpperCase(),
          quantity: parseInt(newItem.quantity),
          price: parseFloat(newItem.price)
        }
        setPortfolioItems(prev => [...prev, newPortfolioItem])
      }
      
      setNewItem({ name: '', quantity: '', price: '' })
      setIsAddDialogOpen(false)
      
      if (!isUsingMockData) {
        fetchPortfolioItems()
      }
    } catch (error) {
      console.error('Error adding item:', error)
    }
  }

  const handleRemoveItem = async (id: number) => {
    try {
      await portfolioApi.removeItem(id)
      
      // If using mock data, remove item locally
      if (isUsingMockData) {
        setPortfolioItems(prev => prev.filter(item => item.id !== id))
      } else {
        fetchPortfolioItems()
      }
    } catch (error) {
      console.error('Error removing item:', error)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Portfolio Holdings</CardTitle>
          <CardDescription>Your current investment positions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-muted animate-pulse rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Portfolio Holdings</CardTitle>
          <CardDescription>Your current investment positions</CardDescription>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Portfolio Item</DialogTitle>
              <DialogDescription>
                Add a new investment to your portfolio.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input
                  id="name"
                  placeholder="e.g., AAPL"
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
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
                  value={newItem.quantity}
                  onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="price" className="text-right">
                  Price
                </Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  placeholder="Price per share"
                  value={newItem.price}
                  onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                  className="col-span-3"
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddItem}>Add Item</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent className="space-y-4">
        {isUsingMockData && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Backend not connected. Using demo data. Start your backend server at localhost:5000 for live data.
            </AlertDescription>
          </Alert>
        )}
        
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Total Value</TableHead>
              <TableHead className="w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {portfolioItems.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.name}</TableCell>
                <TableCell>{item.quantity.toLocaleString()}</TableCell>
                <TableCell>${item.price.toFixed(2)}</TableCell>
                <TableCell>${(item.quantity * item.price).toLocaleString()}</TableCell>
                <TableCell>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRemoveItem(item.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
