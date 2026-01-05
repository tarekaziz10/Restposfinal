'use client';

import { useState } from 'react';
import type { CartItem, MenuItem as MenuItemType } from '@/app/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Minus, Plus, Trash2, MessageSquarePlus, Check } from 'lucide-react';
import Image from 'next/image';

interface CartItemProps {
  item: CartItem;
  menuItems: MenuItemType[];
  onUpdate: (menuItemId: string, updates: Partial<CartItem>) => void;
}

export default function CartItem({ item, menuItems, onUpdate }: CartItemProps) {
  const menuItem = menuItems.find((mi) => mi.id === item.menuItemId);
  const [note, setNote] = useState(item.notes);

  if (!menuItem) return null;

  const handleNoteSave = () => {
    onUpdate(item.menuItemId, { notes: note });
  };

  return (
    <div className="flex items-start gap-4">
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md">
        <Image src={menuItem.image} alt={menuItem.name} fill className="object-cover" data-ai-hint="food item" />
      </div>
      <div className="flex-1">
        <p className="font-semibold">{menuItem.name}</p>
        <p className="text-sm text-muted-foreground">৳{menuItem.price.toFixed(2)}</p>
         {item.notes && <p className="text-xs text-primary/80 mt-1 italic line-clamp-1">Note: {item.notes}</p>}
      </div>
      <div className="flex flex-col items-end gap-2">
        <div className="flex items-center gap-1">
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            onClick={() => onUpdate(item.menuItemId, { quantity: item.quantity - 1 })}
          >
            {item.quantity === 1 ? <Trash2 className="h-4 w-4 text-destructive" /> : <Minus className="h-4 w-4" />}
          </Button>
          <span className="w-6 text-center font-bold">{item.quantity}</span>
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            onClick={() => onUpdate(item.menuItemId, { quantity: item.quantity + 1 })}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex items-center">
            <p className="font-bold text-sm w-16 text-right pr-2">৳{(menuItem.price * item.quantity).toFixed(2)}</p>
            <Popover>
                <PopoverTrigger asChild>
                    <Button size="icon" variant="ghost" className="h-7 w-7">
                        <MessageSquarePlus className={`h-4 w-4 ${item.notes ? 'text-primary' : ''}`} />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-60">
                    <div className="grid gap-4">
                        <div className="space-y-2">
                            <h4 className="font-medium leading-none">Add Special Note</h4>
                            <p className="text-sm text-muted-foreground">Any specific instructions for the kitchen.</p>
                        </div>
                        <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g., Extra spicy" />
                        <PopoverTrigger asChild>
                            <Button size="sm" onClick={handleNoteSave}><Check className="mr-2 h-4 w-4"/>Save</Button>
                        </PopoverTrigger>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
      </div>
    </div>
  );
}
