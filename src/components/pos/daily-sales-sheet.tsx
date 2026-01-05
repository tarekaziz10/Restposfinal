'use client';

import type { Order } from '@/app/lib/types';
import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { DollarSign, Hash, Banknote, Smartphone, Printer, CreditCard } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { startOfDay, startOfMonth, startOfYear, isWithinInterval } from 'date-fns';

interface DailySalesSheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  orders: Order[];
}

export default function DailySalesSheet({ isOpen, onOpenChange, orders }: DailySalesSheetProps) {
  const router = useRouter();
  const [view, setView] = useState<'daily' | 'monthly' | 'yearly'>('daily');

  const { filteredOrders, summary } = useMemo(() => {
    const now = new Date();
    let interval: Interval;

    switch (view) {
        case 'monthly':
            interval = { start: startOfMonth(now), end: now };
            break;
        case 'yearly':
            interval = { start: startOfYear(now), end: now };
            break;
        case 'daily':
        default:
            interval = { start: startOfDay(now), end: now };
            break;
    }

    const filtered = orders.filter(o => isWithinInterval(new Date(o.timestamp), interval));

    const paidOrders = filtered.filter(o => o.status === 'Paid');
    const totalSales = paidOrders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = filtered.length;
    const cashTotal = paidOrders
      .filter((o) => o.paymentMethod === 'Cash')
      .reduce((sum, order) => sum + order.total, 0);
    const mobileTotal = paidOrders
      .filter((o) => o.paymentMethod === 'Mobile Banking')
      .reduce((sum, order) => sum + order.total, 0);
    
    return { 
        filteredOrders: filtered.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()),
        summary: { totalSales, totalOrders, cashTotal, mobileTotal }
    };
  }, [orders, view]);
  
  const handlePayForOrder = (orderId: string) => {
    onOpenChange(false);
    router.push(`/payment?orderId=${orderId}`);
  };

  const viewTitles = {
    daily: 'Daily',
    monthly: 'Monthly',
    yearly: 'Yearly'
  };

  const viewDescriptions = {
      daily: `Summary of all sales for ${new Date().toLocaleDateString()}.`,
      monthly: `Summary of all sales for the current month.`,
      yearly: `Summary of all sales for the current year.`
  }

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-2xl w-full flex flex-col">
        <SheetHeader>
          <SheetTitle className="text-2xl">{viewTitles[view]} Sales Report</SheetTitle>
          <SheetDescription>
            {viewDescriptions[view]}
          </SheetDescription>
        </SheetHeader>

        <Tabs defaultValue="daily" className="py-4" onValueChange={(value) => setView(value as any)}>
            <TabsList>
                <TabsTrigger value="daily">Daily</TabsTrigger>
                <TabsTrigger value="monthly">Monthly</TabsTrigger>
                <TabsTrigger value="yearly">Yearly</TabsTrigger>
            </TabsList>
        </Tabs>

        <div className="flex-1 overflow-hidden">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">৳{summary.totalSales.toFixed(2)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                <Hash className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{summary.totalOrders}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Cash Total</CardTitle>
                <Banknote className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">৳{summary.cashTotal.toFixed(2)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Mobile Total</CardTitle>
                <Smartphone className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">৳{summary.mobileTotal.toFixed(2)}</div>
              </CardContent>
            </Card>
          </div>

          <h3 className="text-lg font-semibold mb-2">All Orders ({viewTitles[view]})</h3>
          <Card className="h-[calc(100%-15rem)]">
            <ScrollArea className="h-full">
              <Table>
                <TableHeader className="sticky top-0 bg-card">
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.id}</TableCell>
                      <TableCell>{new Date(order.timestamp).toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge variant={order.status === 'Paid' ? 'secondary' : 'destructive'}>{order.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono">৳{order.total.toFixed(2)}</TableCell>
                      <TableCell className="text-center">
                        {order.status === 'Unpaid' && (
                          <Button size="sm" onClick={() => handlePayForOrder(order.id)}>
                            <CreditCard className="mr-2 h-4 w-4" /> Pay
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                   {filteredOrders.length === 0 && (
                    <TableRow>
                        <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">No orders for this period.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          </Card>
        </div>
        <SheetFooter className="pt-4">
            <Button variant="outline"><Printer className="mr-2 h-4 w-4" /> Print Summary</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
