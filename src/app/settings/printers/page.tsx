import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Printer, Save } from 'lucide-react';

export default function PrinterSettingsPage() {
  return (
    <div className="space-y-6">
        <div>
            <h1 className="text-2xl font-bold tracking-tight">Printer Settings</h1>
            <p className="text-muted-foreground">Manage your receipt and kitchen printers.</p>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Printers</CardTitle>
                <CardDescription>Configure your connected printers.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label>Front Desk Printer</Label>
                    <div className="flex items-center gap-2">
                        <Printer className="h-4 w-4 text-muted-foreground"/>
                        <Input defaultValue="POS-80C" />
                    </div>
                </div>
                <div className="space-y-2">
                    <Label>Kitchen Printer</Label>
                    <div className="flex items-center gap-2">
                        <Printer className="h-4 w-4 text-muted-foreground"/>
                        <Input defaultValue="Kitchen-XP-Q200" />
                    </div>
                </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
                 <Button>
                    <Save className="mr-2 h-4 w-4" /> Save Changes
                </Button>
            </CardFooter>
        </Card>
    </div>
  );
}
