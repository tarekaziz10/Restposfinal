import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Server } from 'lucide-react';

export default function DataSettingsPage() {
  return (
    <div className="space-y-6">
        <div>
            <h1 className="text-2xl font-bold tracking-tight">Data Management</h1>
            <p className="text-muted-foreground">Backup and restore your application data.</p>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Backup & Restore</CardTitle>
                <CardDescription>It's a good practice to regularly backup your data.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex gap-2">
                    <Button variant="outline"><Server className="mr-2 h-4 w-4" />Backup Data</Button>
                    <Button variant="outline"><Server className="mr-2 h-4 w-4" />Restore Data</Button>
                </div>
            </CardContent>
        </Card>
    </div>
  );
}
