'use client';
import { useState, useMemo } from 'react';
import type { MenuItem } from '@/app/lib/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { PlusCircle, MoreHorizontal, Trash2, Edit, Loader2 } from 'lucide-react';
import Image from 'next/image';
import AddMenuItemDialog from './add-menu-item-dialog';
import EditMenuItemDialog from './edit-menu-item-dialog';
import { useToast } from '@/hooks/use-toast';
import { useMenu, useCategories } from '@/hooks/use-azure-data';

export default function MenuItemsSettingsPage() {
    const { menuItems, setMenuItems, isLoading: isMenuLoading } = useMenu();
    const { categories, isLoading: isCategoriesLoading } = useCategories();

    const [isAddDialogOpen, setAddDialogOpen] = useState(false);
    const [isEditDialogOpen, setEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
    const { toast } = useToast();

    const categoryMap = useMemo(() => {
        return new Map(categories.map(c => [c.id, c.name]));
    }, [categories]);

    const handleAddItem = (newItem: Omit<MenuItem, 'id'>) => {
        const fullNewItem = { ...newItem, id: `item-${Date.now()}` };
        setMenuItems([...menuItems, fullNewItem]);
        toast({
            title: "Menu Item Added",
            description: `"${newItem.name}" has been added to the menu.`,
        });
    };

    const handleEditItem = (updatedItem: MenuItem) => {
        setMenuItems(menuItems.map(item => item.id === updatedItem.id ? updatedItem : item));
        toast({
            title: "Menu Item Updated",
            description: `"${updatedItem.name}" has been updated.`,
        });
    };

    const handleDeleteItem = () => {
        if (!selectedItem) return;
        setMenuItems(menuItems.filter(item => item.id !== selectedItem.id));
        toast({
            variant: "destructive",
            title: "Menu Item Deleted",
            description: `"${selectedItem.name}" has been removed from the menu.`,
        });
        setDeleteDialogOpen(false);
        setSelectedItem(null);
    };

    const openEditDialog = (item: MenuItem) => {
        setSelectedItem(item);
        setEditDialogOpen(true);
    };

    const openDeleteDialog = (item: MenuItem) => {
        setSelectedItem(item);
        setDeleteDialogOpen(true);
    };

    const getCategoryName = (categoryId: string) => {
        return categoryMap.get(categoryId) || categoryId;
    }

    if (isMenuLoading || isCategoriesLoading) {
        return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;
    }

    return (
        <>
            <div className="space-y-6">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Menu Items</h1>
                        <p className="text-muted-foreground">Manage your restaurant's menu items.</p>
                    </div>
                    <Button onClick={() => setAddDialogOpen(true)}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add New Item
                    </Button>
                </div>
                <Card>
                    <CardHeader>
                        <CardTitle>All Menu Items</CardTitle>
                        <CardDescription>View and manage all food items.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-20">Image</TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Category</TableHead>
                                    <TableHead className="text-right">Price</TableHead>
                                    <TableHead className="w-24 text-center">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {menuItems.map(item => (
                                    <TableRow key={item.id}>
                                        <TableCell>
                                            <div className="relative h-12 w-12 overflow-hidden rounded-md">
                                                {item.image ? (
                                                    <Image src={item.image} alt={item.name} fill className="object-cover" />
                                                ) : <div className="h-full w-full bg-muted flex items-center justify-center text-xs">No Img</div>}
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-medium">{item.name}</TableCell>
                                        <TableCell>{getCategoryName(item.categoryId)}</TableCell>
                                        <TableCell className="text-right font-mono">৳{item.price.toFixed(2)}</TableCell>
                                        <TableCell className="text-center">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem onClick={() => openEditDialog(item)}>
                                                        <Edit className="mr-2 h-4 w-4" />
                                                        Edit
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem className="text-destructive" onClick={() => openDeleteDialog(item)}>
                                                        <Trash2 className="mr-2 h-4 w-4" />
                                                        Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>

            <AddMenuItemDialog
                isOpen={isAddDialogOpen}
                onOpenChange={setAddDialogOpen}
                onAddItem={handleAddItem}
                categories={categories}
            />

            {selectedItem && (
                <EditMenuItemDialog
                    isOpen={isEditDialogOpen}
                    onOpenChange={setEditDialogOpen}
                    onEditItem={handleEditItem}
                    item={selectedItem}
                    categories={categories}
                />
            )}

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the menu item
                            "{selectedItem?.name}".
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteItem}>Delete</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
