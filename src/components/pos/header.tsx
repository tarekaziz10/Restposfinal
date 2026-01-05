'use client';

import { useState } from 'react';
import type { Order, Settings } from '@/app/lib/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ClipboardList, Settings as SettingsIcon, Sparkles, ShoppingCart } from 'lucide-react';
import DailySalesSheet from './daily-sales-sheet';
import Link from 'next/link';

interface HeaderProps {
  settings: Settings;
  setSettings: (settings: Settings) => void;
  orders: Order[];
  onCartClick: () => void;
  cartItemCount: number;
}

export default function Header({ settings, orders, onCartClick, cartItemCount }: HeaderProps) {
  const [isSalesOpen, setSalesOpen] = useState(false);

  return (
    <>
      <header className="flex h-16 shrink-0 items-center justify-between border-b bg-card px-4 md:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary overflow-hidden">
            {settings.logo ? (
              <img src={settings.logo} alt={settings.restaurantName} className="h-full w-full object-cover" />
            ) : (
              <Sparkles className="h-5 w-5 text-primary-foreground" />
            )}
          </div>
          <h1 className="text-xl font-bold tracking-tight text-foreground font-headline">
            {settings.restaurantName}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setSalesOpen(true)}>
            <ClipboardList className="mr-2 h-4 w-4" />
            Daily Sales
          </Button>
          <Button variant="ghost" size="icon" className="relative md:hidden" onClick={onCartClick}>
            <ShoppingCart className="h-5 w-5" />
            {cartItemCount > 0 && (
              <Badge variant="destructive" className="absolute -top-1 -right-1 h-5 w-5 justify-center p-0">{cartItemCount}</Badge>
            )}
            <span className="sr-only">Open Cart</span>
          </Button>
          <Button variant="ghost" size="icon" asChild>
            <Link href="/settings">
              <SettingsIcon className="h-5 w-5" />
              <span className="sr-only">Settings</span>
            </Link>
          </Button>
        </div>
      </header>
      <DailySalesSheet isOpen={isSalesOpen} onOpenChange={setSalesOpen} orders={orders} />
    </>
  );
}
