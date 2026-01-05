'use client';

import type { CartItem as CartItemType, MenuItem as MenuItemType } from '@/app/lib/types';
import { Button } from '@/components/ui/button';
import { CardContent, CardFooter } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import CartItem from './cart-item';
import { ShoppingCart, XCircle, ClipboardCheck } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { SheetHeader, SheetTitle } from '@/components/ui/sheet';

interface CartProps {
  items: CartItemType[];
  menuItems: MenuItemType[];
  total: number;
  onUpdateItem: (menuItemId: string, updates: Partial<CartItemType>) => void;
  onClearCart: () => void;
  onPlaceOrder: () => void;
}

export default function Cart({ items, menuItems, total, onUpdateItem, onClearCart, onPlaceOrder }: CartProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [items.length]);

  return (
    <div className="flex h-full flex-col bg-card">
      <SheetHeader className="p-6">
        <SheetTitle>Current Order</SheetTitle>
      </SheetHeader>
      
      <CardContent className="flex-1 p-0 overflow-hidden">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-4">
            <ShoppingCart className="h-16 w-16 mb-4 opacity-50" />
            <p className="text-lg font-medium">Your cart is empty</p>
            <p className="text-sm text-center">Tap on items to add them to the order.</p>
          </div>
        ) : (
          <ScrollArea className="h-full" ref={scrollAreaRef}>
            <div className="p-4 space-y-4">
              {items.map((item) => (
                <CartItem key={item.menuItemId} item={item} menuItems={menuItems} onUpdate={onUpdateItem} />
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
      {items.length > 0 && (
        <CardFooter className="flex-shrink-0 flex-col gap-4 p-4 bg-card border-t">
          <div className="w-full flex justify-between items-center text-xl font-bold">
            <span>Total</span>
            <span className="font-mono text-primary">৳{total.toFixed(2)}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 w-full">
              <Button variant="outline" onClick={onPlaceOrder} disabled={items.length === 0} className="w-full col-span-2">
                  <ClipboardCheck className="mr-2 h-5 w-5" />
                  Place Order
              </Button>
          </div>
           <Button variant="destructive" onClick={onClearCart} disabled={items.length === 0} className="w-full">
                <XCircle className="mr-2 h-4 w-4" />
                Clear Cart
            </Button>
        </CardFooter>
      )}
    </div>
  );
}
