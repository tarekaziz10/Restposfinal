'use client';

import type { MenuItem } from '@/app/lib/types';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import Image from 'next/image';

interface MenuItemCardProps {
  item: MenuItem;
  onAddToCart: (item: MenuItem) => void;
}

export default function MenuItemCard({ item, onAddToCart }: MenuItemCardProps) {
  return (
    <Card
      className="group flex flex-col cursor-pointer overflow-hidden transition-all duration-200 ease-in-out hover:shadow-md hover:-translate-y-1 active:scale-[0.98] active:shadow-sm"
      onClick={() => onAddToCart(item)}
      role="button"
      aria-label={`Add ${item.name} to cart`}
    >
      <CardContent className="relative p-0 aspect-[4/3]">
        <Image
          src={item.image || 'https://placehold.co/400x300?text=No+Image'}
          alt={item.name}
          data-ai-hint="food item"
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, (max-width: 1280px) 20vw, 15vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
         <div className="absolute inset-0 bg-gradient-to-t from-black/5 via-transparent to-transparent group-hover:from-black/10 transition-colors" />
      </CardContent>
      <CardFooter className="flex flex-col items-start p-3 bg-card">
        <p className="font-semibold text-sm truncate w-full">{item.name}</p>
        <p className="text-xs text-muted-foreground font-mono">৳{item.price.toFixed(2)}</p>
      </CardFooter>
    </Card>
  );
}
