'use client';

import type { Order } from '@/app/lib/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Printer, Loader2 } from 'lucide-react';

export interface PrintOutput {
  customerReceipt: string;
  kitchenOrder: string;
}

interface PrintPreviewDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  order: Order;
  printData: PrintOutput | null;
  restaurantName: string;
  isLoading: boolean;
}

function Receipt({ title, content, onPrint, isVisible }: { title: string; content: string, onPrint: () => void, isVisible: boolean }) {
  if (!isVisible) return null;
  const formattedContent = content.replace(/\n/g, '<br />');

  return (
    <Card className="flex-1">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>{title}</CardTitle>
        <Button variant="outline" size="sm" onClick={onPrint}><Printer className="mr-2 h-4 w-4" />Print</Button>
      </CardHeader>
      <CardContent>
        <div className="bg-gray-100 p-4 rounded-md font-mono text-sm overflow-x-auto" dangerouslySetInnerHTML={{ __html: formattedContent }} />
      </CardContent>
    </Card>
  );
}


export default function PrintPreviewDialog({
  isOpen,
  onOpenChange,
  order,
  printData,
  restaurantName,
  isLoading,
}: PrintPreviewDialogProps) {

  const handlePrint = (content: string) => {
    console.log("Printing content:", content);
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
            <html>
                <head>
                    <title>Print Receipt</title>
                    <style>
                        body { font-family: monospace; padding: 20px; }
                        img { max-height: 60px; display: block; margin: 0 auto 10px; }
                        .center { text-align: center; }
                        hr { border: none; border-top: 1px dashed #000; margin: 10px 0; }
                    </style>
                </head>
                <body>
                    ${content.replace(/\n/g, '<br />')}
                </body>
            </html>
        `);
      printWindow.document.close();
      // Wait for images to load before printing
      const img = printWindow.document.querySelector('img');
      if (img) {
        img.onload = () => {
          printWindow.print();
          printWindow.close();
        };
      } else {
        printWindow.print();
        printWindow.close();
      }
    }
  };

  const FallbackReceipts = () => {
    const customerFallback = `
    <div style="text-align: center;">
        ${order.id ? '' : 'FALLBACK'}
    </div>
    Order: ${order.id}\n
    Date: ${new Date(order.timestamp).toLocaleDateString()}\n
    Time: ${new Date(order.timestamp).toLocaleTimeString()}\n
    --------------------------------\n
    Total: ৳${order.total.toFixed(2)}\n
    Payment: ${order.paymentMethod || 'N/A'}\n
    Status: ${order.status}\n
    --------------------------------\n
    Thank you!
    `;
    const kitchenFallback = `
    Order: ${order.id}\n
    Time: ${new Date(order.timestamp).toLocaleTimeString()}\n
    --------------------------------\n
    Please prepare the items.
    `;
    return (
      <>
        <Receipt title="Customer Receipt" content={printData?.customerReceipt || customerFallback} onPrint={() => handlePrint(printData?.customerReceipt || customerFallback)} isVisible={true} />
        <Receipt title="Kitchen Order" content={printData?.kitchenOrder || kitchenFallback} onPrint={() => handlePrint(printData?.kitchenOrder || kitchenFallback)} isVisible={true} />
      </>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Print Order #{order.id}</DialogTitle>
          <DialogDescription>
            Preview for customer and kitchen receipts.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="text-muted-foreground">Preparing receipts...</p>
            </div>
          ) : (
            <div className="flex gap-4">
              {printData ?
                <>
                  <Receipt title="Customer Receipt" content={printData.customerReceipt} onPrint={() => handlePrint(printData.customerReceipt)} isVisible={!!printData.customerReceipt} />
                  <Receipt title="Kitchen Order" content={printData.kitchenOrder} onPrint={() => handlePrint(printData.kitchenOrder)} isVisible={!!printData.kitchenOrder} />
                </> : <FallbackReceipts />
              }
            </div>
          )}
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
