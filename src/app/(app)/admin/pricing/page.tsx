
"use client";

import { useState, type FormEvent } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { PricingTier } from '@/lib/types';
import { Loader2, Save, DollarSign } from 'lucide-react';

const initialPricingTiers: PricingTier[] = [
  { duration: 15, price: 25 },
  { duration: 30, price: 45 },
  { duration: 45, price: 60 },
  { duration: 60, price: 75 },
];

export default function AdminPricingPage() {
  const [pricingTiers, setPricingTiers] = useState<PricingTier[]>(initialPricingTiers);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const handlePriceChange = (duration: number, newPrice: string) => {
    const priceValue = parseFloat(newPrice);
    if (isNaN(priceValue) && newPrice !== '') return; // Allow empty input for typing

    setPricingTiers(currentTiers =>
      currentTiers.map(tier =>
        tier.duration === duration ? { ...tier, price: isNaN(priceValue) ? 0 : priceValue } : tier
      )
    );
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Updated pricing tiers:', pricingTiers); // Placeholder
    toast({
      title: 'Pricing Updated',
      description: 'Session prices have been successfully updated.',
    });
    setIsSaving(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Pricing Management" 
        description="Set prices for different 1-on-1 session durations."
      />

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Session Prices (USD)</CardTitle>
            <CardDescription>
              Define the cost for each available 1-on-1 session length. This is a placeholder and does not integrate with a real payment system.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {pricingTiers.map(tier => (
              <div key={tier.duration} className="flex items-center justify-between gap-4 p-3 border rounded-md bg-muted/20">
                <Label htmlFor={`price-${tier.duration}`} className="text-sm whitespace-nowrap">
                  {tier.duration} minute session
                </Label>
                <div className="relative w-32">
                  <DollarSign className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id={`price-${tier.duration}`}
                    type="number"
                    value={tier.price === 0 && pricingTiers.find(t=>t.duration === tier.duration)?.price.toString().length > 1 ? '' : tier.price.toString()} // Handle initial 0 for typing
                    onChange={(e) => handlePriceChange(tier.duration, e.target.value)}
                    min="0"
                    step="0.01"
                    className="pl-7 text-right h-9"
                    placeholder="0.00"
                  />
                </div>
              </div>
            ))}
          </CardContent>
          <CardFooter className="flex justify-end border-t pt-4">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Save Pricing Changes
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
