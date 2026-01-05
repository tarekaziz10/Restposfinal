'use client';

import { useState, useMemo, useEffect } from 'react';
import type { CartItem, Order, MenuItem as MenuItemType, Settings, Category } from '@/app/lib/types';
import Header from '@/components/pos/header';
import Menu from '@/components/pos/menu';
import Cart from '@/components/pos/cart';
import PrintPreviewDialog from '@/components/pos/print-preview-dialog';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Utensils } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useOrders, useSettings, useMenu, useCategories } from '@/hooks/use-azure-data';

// Define the output type for printing.
export interface PrintOutput {
  customerReceipt: string;
  kitchenOrder: string;
}

export default function PosPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setCartOpen] = useState(false);

  const { orders, addOrder } = useOrders();
  const { settings, setSettings } = useSettings();
  const { menuItems } = useMenu();
  const { categories } = useCategories();

  const [isPrintPreviewOpen, setPrintPreviewOpen] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [printData, setPrintData] = useState<PrintOutput | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const router = useRouter();

  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const displayCategories: Category[] = useMemo(() => {
    // This is a workaround to give a default icon to categories created by the user, as we don't have an icon picker.
    // In a real app, you would have an icon picker in the category creation form.
    return categories.map(c => ({ ...c, icon: Utensils }));
  }, [categories]);

  const cartTotal = useMemo(() => {
    return cart.reduce((total, cartItem) => {
      const item = menuItems.find((mi) => mi.id === cartItem.menuItemId);
      return total + (item?.price || 0) * cartItem.quantity;
    }, 0);
  }, [cart, menuItems]);

  const cartItemCount = useMemo(() => {
    return cart.reduce((count, cartItem) => count + cartItem.quantity, 0);
  }, [cart]);

  const addToCart = (item: MenuItemType) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((ci) => ci.menuItemId === item.id);
      if (existingItem) {
        return prevCart.map((ci) =>
          ci.menuItemId === item.id ? { ...ci, quantity: ci.quantity + 1 } : ci
        );
      }
      return [...prevCart, { menuItemId: item.id, quantity: 1, notes: '' }];
    });
    setCartOpen(true);
  };

  const updateCartItem = (menuItemId: string, updates: Partial<CartItem>) => {
    setCart((prevCart) =>
      prevCart
        .map((item) =>
          item.menuItemId === menuItemId ? { ...item, ...updates } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const clearCart = () => {
    setCart([]);
  };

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
Payment: ${order.paymentMethod || 'N/A'}
Status: ${order.status}
Thank you!
    `;

    const kitchenOrder = `
Order: ${order.id}
Table: ${order.tableId || 'N/A'}
Time: ${new Date(order.timestamp).toLocaleTimeString()}
--------------------------------
${itemList.map(item => `${item.name} x${item.quantity}${item.notes ? ` (${item.notes})` : ''}`).join('\n')}
    `;

    return { customerReceipt, kitchenOrder };
  }

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;

    setIsPrinting(true);
    setPrintPreviewOpen(true);
    setCartOpen(false);

    const orderNumber = `${settings.orderNumberFormat.replace(
      '[seq]',
      (orders.length + 1).toString().padStart(4, '0')
    )}-${new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })}`;

    const newOrder: Order = {
      id: orderNumber,
      items: cart,
      total: cartTotal,
      paymentMethod: null,
      status: 'Unpaid',
      timestamp: new Date().toISOString(),
      tableId: 1, // Assuming a default table for now
    };

    addOrder(newOrder); // Use addOrder from hook
    setCurrentOrder(newOrder);

    const result = generateReceipts(newOrder);
    setPrintData(result);

    setIsPrinting(false);
    clearCart();
  };

  const handleClosePrintPreview = () => {
    setPrintPreviewOpen(false);
    setPrintData(null);
    setCurrentOrder(null);
  };


  return (
    <div className="flex h-screen w-full flex-col bg-background font-sans">
      <Header settings={settings} setSettings={setSettings} orders={orders} onCartClick={() => setCartOpen(true)} cartItemCount={cartItemCount} />
      <main className="flex flex-1 overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          {isClient && <Menu categories={displayCategories} menuItems={menuItems} onAddToCart={addToCart} />}
        </div>
      </main>
      <Sheet open={isCartOpen} onOpenChange={setCartOpen}>
        <SheetContent className="w-full max-w-sm md:max-w-md p-0 flex flex-col">
          <Cart
            items={cart}
            menuItems={menuItems}
            total={cartTotal}
            onUpdateItem={updateCartItem}
            onClearCart={() => {
              clearCart();
              setCartOpen(false);
            }}
            onPlaceOrder={handlePlaceOrder}
          />
        </SheetContent>
      </Sheet>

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
