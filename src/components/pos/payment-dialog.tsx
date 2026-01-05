'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { CreditCard, Smartphone, Wallet, CheckCircle } from 'lucide-react';

interface PaymentDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  total: number;
  onConfirm: (paymentMethod: 'Cash' | 'Mobile Banking') => void;
}

export default function PaymentDialog({ isOpen, onOpenChange, total, onConfirm }: PaymentDialogProps) {
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Mobile Banking'>('Cash');

  const handleConfirm = () => {
    onConfirm(paymentMethod);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-headline text-center">Confirm Payment</DialogTitle>
          <DialogDescription className="text-center">Select a payment method to complete the order.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center justify-center space-y-4 py-8">
          <p className="text-sm text-muted-foreground">TOTAL AMOUNT</p>
          <p className="text-5xl font-bold font-mono text-primary">৳{total.toFixed(2)}</p>
        </div>
        <RadioGroup
          defaultValue="Cash"
          className="grid grid-cols-2 gap-4"
          onValueChange={(value: 'Cash' | 'Mobile Banking') => setPaymentMethod(value)}
        >
          <div>
            <RadioGroupItem value="Cash" id="cash" className="peer sr-only" />
            <Label
              htmlFor="cash"
              className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent/50 hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
            >
              <Wallet className="mb-3 h-6 w-6" />
              Cash
            </Label>
          </div>
          <div>
            <RadioGroupItem value="Mobile Banking" id="mobile" className="peer sr-only" />
            <Label
              htmlFor="mobile"
              className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent/50 hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
            >
              <Smartphone className="mb-3 h-6 w-6" />
              Mobile
            </Label>
          </div>
        </RadioGroup>
        <DialogFooter className="mt-4">
          <Button type="button" size="lg" className="w-full text-lg" onClick={handleConfirm}>
            <CheckCircle className="mr-2 h-5 w-5" />
            Confirm Payment
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
