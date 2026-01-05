import type { Category, MenuItem } from '@/app/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Utensils, Sandwich, GlassWater, Beef } from 'lucide-react';

const findImage = (id: string) => {
    const image = PlaceHolderImages.find(img => img.id === id);
    return image ? image.imageUrl : '';
};


export const defaultCategories: Category[] = [
  { id: 'burgers', name: 'Burgers', icon: Utensils },
  { id: 'sandwiches', name: 'Sandwiches', icon: Sandwich },
  { id: 'drinks', name: 'Drinks', icon: GlassWater },
  { id: 'sides', name: 'Sides', icon: Beef },
];

export const menuItems: MenuItem[] = [
  {
    id: 'item-1',
    name: 'Classic Beef',
    price: 8.99,
    categoryId: 'burgers',
    image: findImage('burger-1'),
  },
  {
    id: 'item-2',
    name: 'Spicy Chicken',
    price: 9.49,
    categoryId: 'burgers',
    image: findImage('burger-2'),
  },
  {
    id: 'item-3',
    name: 'Veggie Delight',
    price: 7.99,
    categoryId: 'burgers',
    image: findImage('burger-3'),
  },
  {
    id: 'item-4',
    name: 'Club Sandwich',
    price: 10.5,
    categoryId: 'sandwiches',
    image: findImage('sandwich-1'),
  },
  {
    id: 'item-5',
    name: 'Grilled Cheese',
    price: 6.5,
    categoryId: 'sandwiches',
    image: findImage('sandwich-2'),
  },
  {
    id: 'item-6',
    name: 'Cola',
    price: 1.99,
    categoryId: 'drinks',
    image: findImage('drink-1'),
  },
  {
    id: 'item-7',
    name: 'Orange Juice',
    price: 2.49,
    categoryId: 'drinks',
    image: findImage('drink-2'),
  },
  {
    id: 'item-8',
    name: 'French Fries',
    price: 3.99,
    categoryId: 'sides',
    image: findImage('side-1'),
  },
];
