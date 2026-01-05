'use client';

import type { Category, MenuItem as MenuItemType } from '@/app/lib/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import MenuItemCard from './menu-item-card';
import { LayoutGrid } from 'lucide-react';

interface MenuProps {
  categories: Category[];
  menuItems: MenuItemType[];
  onAddToCart: (item: MenuItemType) => void;
}

export default function Menu({ categories, menuItems, onAddToCart }: MenuProps) {
  return (
    <Tabs defaultValue="all" className="flex flex-col h-full">
      <TabsList className="grid w-full grid-cols-3 md:grid-cols-5 mb-4 shrink-0">
        <TabsTrigger value="all">
          <LayoutGrid className="mr-2 h-4 w-4" />
          All
        </TabsTrigger>
        {categories.map((category) => (
          <TabsTrigger key={category.id} value={category.id}>
            <category.icon className="mr-2 h-4 w-4" />
            {category.name}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="all" className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {menuItems.map((item) => (
            <MenuItemCard key={item.id} item={item} onAddToCart={onAddToCart} />
          ))}
        </div>
      </TabsContent>
      {categories.map((category) => (
        <TabsContent key={category.id} value={category.id} className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {menuItems
              .filter((item) => item.categoryId === category.id)
              .map((item) => (
                <MenuItemCard key={item.id} item={item} onAddToCart={onAddToCart} />
              ))}
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
