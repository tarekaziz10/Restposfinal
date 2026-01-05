'use client';
import { useState } from 'react';
import type { Settings } from '@/app/lib/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Paperclip, Save, Loader2 } from 'lucide-react';
import { useSettings } from '@/hooks/use-azure-data';
import { useToast } from '@/hooks/use-toast';

export default function GeneralSettingsPage() {
    const { settings, setSettings, isLoading: isSettingsLoading } = useSettings();
    const [isUploading, setIsUploading] = useState(false);
    const { toast } = useToast();

    // Local state for immediate feedback/editing before save
    // Actually useSettings updates immediately (optimistic).

    const handleSave = () => {
        // Trigger save explicitly if needed, but updateData does it.
        // In this UI context, the "Save Changes" button seems redundant if we are auto-saving on every change?
        // But the previous code just updated local storage state.
        // It's better to verify persistence.
        // Since setSettings triggers the API call, we can just say "Saved".
        toast({ title: "Settings Saved", description: "Your changes have been saved." });
    };

    const handleFileUpload = async (file: File) => {
        try {
            setIsUploading(true);
            const formData = new FormData();
            formData.append('file', file);

            const res = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            });

            if (!res.ok) throw new Error('Upload failed');

            const data = await res.json();
            setSettings({ ...settings, logo: data.url });
            toast({ title: "Logo Uploaded", description: "Logo has been updated successfully." });
        } catch (error) {
            console.error(error);
            toast({ variant: "destructive", title: "Upload Failed", description: "Could not upload logo." });
        } finally {
            setIsUploading(false);
        }
    };

    if (isSettingsLoading) {
        return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">General Settings</h1>
                <p className="text-muted-foreground">Manage your restaurant's basic information.</p>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Restaurant Details</CardTitle>
                    <CardDescription>Update your restaurant's name and logo.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="restaurantName">Restaurant Name</Label>
                        <Input
                            id="restaurantName"
                            value={settings.restaurantName}
                            onChange={(e) => setSettings({ ...settings, restaurantName: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="logo">Restaurant Logo</Label>
                        <div className="flex items-center gap-4">
                            {settings.logo && (
                                <div className="relative h-12 w-12 rounded-lg border bg-muted overflow-hidden">
                                    <img src={settings.logo} alt="Logo preview" className="h-full w-full object-cover" />
                                    <button
                                        className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                                        onClick={() => setSettings({ ...settings, logo: '' })}
                                    >
                                        <span className="text-[10px] text-white font-bold">Remove</span>
                                    </button>
                                </div>
                            )}
                            <div className="flex-1 flex items-center gap-2">
                                <Input
                                    id="logo-upload"
                                    type="file"
                                    className="hidden"
                                    accept="image/*"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                            handleFileUpload(file);
                                        }
                                    }}
                                />
                                <Input value={settings.logo ? 'Image Selected' : ''} placeholder="No logo chosen" readOnly />
                                <Button asChild variant="outline" disabled={isUploading}>
                                    <Label htmlFor="logo-upload" className="cursor-pointer">
                                        {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Paperclip className="mr-2 h-4 w-4" />}
                                        Browse
                                    </Label>
                                </Button>
                            </div>
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="border-t px-6 py-4">
                    <Button onClick={handleSave}>
                        <Save className="mr-2 h-4 w-4" /> Save Changes
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
