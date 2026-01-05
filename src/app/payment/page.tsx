'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { Order, CartItem, MenuItem as MenuItemType, Settings } from '@/app/lib/types';
import { menuItems as initialMenuItems } from '@/app/lib/data';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Wallet, Smartphone, CheckCircle, ArrowLeft, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import PrintPreviewDialog from '@/components/pos/print-preview-dialog';
import { useToast } from '@/hooks/use-toast';
import { useOrders, useSettings, useMenu } from '@/hooks/use-azure-data';

export interface PrintOutput {
    customerReceipt: string;
    kitchenOrder: string;
}

function PaymentContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { toast } = useToast();

    const { orders, isLoading: isOrdersLoading, addOrder } = useOrders();
    const { settings, isLoading: isSettingsLoading } = useSettings();
    const { menuItems, isLoading: isMenuLoading } = useMenu();

    const [order, setOrder] = useState<Order | null>(null);
    const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Mobile Banking'>('Cash');
    const [isPrinting, setIsPrinting] = useState(false);
    const [isPrintPreviewOpen, setPrintPreviewOpen] = useState(false);
    const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
    const [printData, setPrintData] = useState<PrintOutput | null>(null);

    useEffect(() => {
        if (isOrdersLoading) return;

        const orderIdToPay = searchParams.get('orderId');

        if (orderIdToPay) {
            const orderToPay = orders.find(o => o.id === orderIdToPay);
            if (orderToPay) {
                if (orderToPay.status === 'Paid') {
                    toast({
                        title: 'Order Already Paid',
                        description: `Order #${orderIdToPay} has already been paid.`,
                    });
                }
                setOrder(orderToPay);
            } else {
                toast({
                    variant: 'destructive',
                    title: 'Order Not Found',
                    description: `Could not find order #${orderIdToPay}.`,
                });
            }
        }
    }, [router, searchParams, toast, orders, isOrdersLoading]);

    const orderItems = useMemo(() => {
        if (!order) return [];
        return order.items.map(cartItem => {
            const menuItem = menuItems.find(mi => mi.id === cartItem.menuItemId);
            return {
                ...cartItem,
                name: menuItem?.name || 'Unknown',
                price: menuItem?.price || 0,
                image: menuItem?.image || '',
                subtotal: (menuItem?.price || 0) * cartItem.quantity
            }
        });
    }, [order, menuItems]);

    const generateReceipts = (order: Order): PrintOutput => {
        const itemList = order.items.map(item => {
            const menuItem = menuItems.find(mi => mi.id === item.menuItemId);
            return {
                name: menuItem?.name || 'Unknown Item',
                quantity: item.quantity,
                notes: item.notes,
                price: menuItem?.price || 0
            };
        });

        const customerReceipt = `
<div style="text-align: center; margin-bottom: 10px;">
    ${settings.logo ? `<img src="${settings.logo}" style="max-height: 50px; margin-bottom: 5px; display: block; margin: 0 auto;" /><br />` : ''}
    <strong style="font-size: 1.2em;">${settings.restaurantName}</strong>
</div>
    Order: ${order.id}
    Date: ${new Date(order.timestamp).toLocaleString()}
    --------------------------------
    ${itemList.map(item => `${item.name} x${item.quantity} - ৳${(item.price * item.quantity).toFixed(2)}`).join('\n')}
    --------------------------------
    Total: ৳${order.total.toFixed(2)}
    Payment: ${order.paymentMethod}
    Status: ${order.status}
    Thank you!
        `;

        const kitchenOrder = `
    KITCHEN COPY - REPRINT
    Order: ${order.id}
    Time: ${new Date(order.timestamp).toLocaleTimeString()}
    --------------------------------
    ${itemList.map(item => `${item.name} x${item.quantity}${item.notes ? ` (${item.notes})` : ''}`).join('\n')}
        `;

        return { customerReceipt, kitchenOrder };
    }

    const handleConfirmPayment = async () => {
        if (!order || !order.id) return;
        setIsPrinting(true);
        setPrintPreviewOpen(true);

        const updatedOrder: Order = {
            ...order,
            status: 'Paid',
            paymentMethod: paymentMethod
        };

        await addOrder(updatedOrder);

        setCurrentOrder(updatedOrder);

        const result = generateReceipts(updatedOrder);
        setPrintData(result);

        setIsPrinting(false);
    };

    const handleClosePrintPreview = () => {
        setPrintPreviewOpen(false);
        setPrintData(null);
        setCurrentOrder(null);
        router.push('/');
    };

    if (isOrdersLoading || isSettingsLoading || isMenuLoading) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-background">
                <Loader2 className="animate-spin mr-2" /> Loading...
            </div>
        );
    }

    if (!order) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-background">
                <p>Select an order to pay.</p>
                <Button variant="outline" className="ml-4" onClick={() => router.push('/')}>Home</Button>
            </div>
        );
    }

    return (
        <div className="flex h-screen w-full flex-col items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
            <div className="w-full max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Left side: Order Summary */}
                <div className="flex flex-col">
                    <Button variant="outline" className="mb-4 w-fit" onClick={() => router.push('/')}>
                        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Home
                    </Button>
                    <Card>
                        <CardHeader>
                            <CardTitle>Order Summary {order.id && `(#${order.id})`}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ScrollArea className="h-96">
                                <div className="space-y-4">
                                    {orderItems.map(item => (
                                        <div key={item.menuItemId} className="flex items-start gap-4">
                                            {item.image ? (
                                                <Image src={item.image} alt={item.name || ''} width={64} height={64} className="rounded-md object-cover" />
                                            ) : (
                                                <div className="w-16 h-16 bg-muted rounded-md flex items-center justify-center text-[10px] text-muted-foreground">No Img</div>
                                            )}
                                            <div className="flex-1">
                                                <p className="font-semibold">{item.name}</p>
                                                <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                                                {item.notes && <p className="text-xs text-primary/80 mt-1 italic line-clamp-1">Note: {item.notes}</p>}
                                            </div>
                                            <p className="font-mono text-right">৳{item.subtotal.toFixed(2)}</p>
                                        </div>
                                    ))}
                                </div>
                            </ScrollArea>
                        </CardContent>
                    </Card>
                </div>

                {/* Right side: Payment */}
                <Card className="flex flex-col">
                    <CardHeader>
                        <CardTitle className="text-2xl font-headline text-center">Confirm Payment</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col items-center justify-center">
                        <p className="text-sm text-muted-foreground">TOTAL AMOUNT</p>
                        <p className="text-5xl font-bold font-mono text-primary my-4">৳{order.total.toFixed(2)}</p>
                        <RadioGroup
                            defaultValue="Cash"
                            className="grid grid-cols-2 gap-4 w-full max-w-sm"
                            value={paymentMethod}
                            onValueChange={(value: 'Cash' | 'Mobile Banking') => setPaymentMethod(value)}
                        >
                            <div>
                                <RadioGroupItem value="Cash" id="cash" className="peer sr-only" />
                                <Label htmlFor="cash" className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent/50 hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer">
                                    <Wallet className="mb-3 h-6 w-6" />
                                    Cash
                                </Label>
                            </div>
                            <div>
                                <RadioGroupItem value="Mobile Banking" id="mobile" className="peer sr-only" />
                                <Label htmlFor="mobile" className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent/50 hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer">
                                    <Smartphone className="mb-3 h-6 w-6" />
                                    Mobile
                                </Label>
                            </div>
                        </RadioGroup>
                    </CardContent>
                    <CardFooter>
                        <Button size="lg" className="w-full text-lg" onClick={handleConfirmPayment}>
                            <CheckCircle className="mr-2 h-5 w-5" />
                            Confirm Payment
                        </Button>
                    </CardFooter>
                </Card>
            </div>
            {currentOrder && (
                <PrintPreviewDialog
                    isOpen={isPrintPreviewOpen}
                    onOpenChange={handleClosePrintPreview}
                    order={currentOrder}
                    printData={printData}
                    restaurantName={settings.restaurantName}
                    isLoading={isPrinting}
                />
            )}
        </div>
    );
}

export default function PaymentPage() {
    return (
        <Suspense fallback={<div className="flex h-screen w-full items-center justify-center"><Loader2 className="animate-spin" /></div>}>
            <PaymentContent />
        </Suspense>
    );
}
