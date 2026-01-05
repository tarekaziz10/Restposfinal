'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { Order } from '@/app/lib/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Search, CreditCard } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function PaymentZoneSettingsPage() {
    const [orderId, setOrderId] = useState('');
    const [unpaidOrders, setUnpaidOrders] = useState<Order[]>([]);
    const router = useRouter();
    const { toast } = useToast();

    useEffect(() => {
        const allOrdersString = localStorage.getItem('orders');
        const allOrders: Order[] = allOrdersString ? JSON.parse(allOrdersString) : [];
        const unpaid = allOrders.filter(o => o.status === 'Unpaid').sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        setUnpaidOrders(unpaid);
    }, []);

    const handleFindOrder = (idToFind: string) => {
        if (!idToFind) {
            toast({
                variant: 'destructive',
                title: 'Order ID required',
                description: 'Please enter an order ID to find.',
            });
            return;
        }

        const allOrdersString = localStorage.getItem('orders');
        const allOrders: Order[] = allOrdersString ? JSON.parse(allOrdersString) : [];
        const orderToPay = allOrders.find(o => o.id === idToFind.trim());

        if (orderToPay) {
            if (orderToPay.status === 'Paid') {
                toast({
                    title: 'Order Already Paid',
                    description: `Order #${idToFind} has already been paid.`,
                });
            } else {
                router.push(`/payment?orderId=${idToFind.trim()}`);
            }
        } else {
            toast({
                variant: 'destructive',
                title: 'Order Not Found',
                description: `Could not find an order with the ID #${idToFind}.`,
            });
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Payment Zone</h1>
                <p className="text-muted-foreground">Find and pay for an existing unpaid order.</p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Pay for Order by ID</CardTitle>
                        <CardDescription>Enter an order ID to proceed to the payment page.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={(e) => { e.preventDefault(); handleFindOrder(orderId); }} className="max-w-sm space-y-2">
                            <Label htmlFor="orderId">Order ID</Label>
                            <div className="flex gap-2">
                                <Input
                                    id="orderId"
                                    value={orderId}
                                    onChange={(e) => setOrderId(e.target.value)}
                                    placeholder="e.g., swift-0001-14:32"
                                />
                                <Button type="submit">
                                    <Search className="mr-2 h-4 w-4" /> Find
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Recent Unpaid Orders</CardTitle>
                        <CardDescription>Click on an order to proceed to payment.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ScrollArea className="h-72">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Order ID</TableHead>
                                        <TableHead>Time</TableHead>
                                        <TableHead className="text-right">Amount</TableHead>
                                        <TableHead className="w-24 text-right">Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {unpaidOrders.map(order => (
                                        <TableRow key={order.id}>
                                            <TableCell className="font-medium">{order.id}</TableCell>
                                            <TableCell>{new Date(order.timestamp).toLocaleTimeString()}</TableCell>
                                            <TableCell className="text-right font-mono">৳{order.total.toFixed(2)}</TableCell>
                                            <TableCell className="text-right">
                                                <Button size="sm" variant="outline" onClick={() => handleFindOrder(order.id)}>
                                                    <CreditCard className="mr-2 h-4 w-4" /> Pay
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {unpaidOrders.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                                                No unpaid orders.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </ScrollArea>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
