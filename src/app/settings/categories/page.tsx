'use client';
import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PlusCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useCategories } from '@/hooks/use-azure-data';

export default function CategoriesSettingsPage() {
    const { categories, setCategories, isLoading } = useCategories();
    const [newCategoryName, setNewCategoryName] = useState('');
    const { toast } = useToast();

    const handleAddCategory = () => {
        if (newCategoryName.trim()) {
            const newCategory = {
                id: newCategoryName.toLowerCase().replace(/\s+/g, '-'),
                name: newCategoryName.trim(),
            };
            if (categories.some(c => c.id === newCategory.id)) {
                toast({
                    variant: 'destructive',
                    title: 'Category already exists',
                    description: `A category with the ID '${newCategory.id}' already exists.`,
                });
                return;
            }
            setCategories([...categories, newCategory]);
            setNewCategoryName('');
            toast({
                title: 'Category Added',
                description: `The category "${newCategory.name}" has been added.`,
            })
        }
    };

    if (isLoading) {
        return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Menu Categories</h1>
                <p className="text-muted-foreground">Manage your restaurant's menu categories.</p>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Add New Category</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={(e) => { e.preventDefault(); handleAddCategory(); }} className="flex items-end gap-2">
                        <div className="w-full space-y-2">
                            <Label htmlFor="category-name">Category Name</Label>
                            <Input
                                id="category-name"
                                value={newCategoryName}
                                onChange={(e) => setNewCategoryName(e.target.value)}
                                placeholder="e.g., Pizza"
                            />
                        </div>
                        <Button type="submit">
                            <PlusCircle className="mr-2 h-4 w-4" /> Add Category
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>All Categories</CardTitle>
                    <CardDescription>View and manage all your categories.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>ID</TableHead>
                                <TableHead className="w-24 text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {categories.map(cat => (
                                <TableRow key={cat.id}>
                                    <TableCell className="font-medium">{cat.name}</TableCell>
                                    <TableCell className="font-mono text-xs">{cat.id}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" disabled>
                                            ...
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
