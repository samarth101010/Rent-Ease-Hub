import { useState } from 'react';
import { Bell, BellOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { priceAlertsAPI } from '@/services/api';

interface PriceAlertButtonProps {
  listingId: string;
  currentPrice: number;
  title: string;
}

const PriceAlertButton = ({ listingId, currentPrice, title }: PriceAlertButtonProps) => {
  const [open, setOpen] = useState(false);
  const [targetPrice, setTargetPrice] = useState(Math.round(currentPrice * 0.9)); // 10% discount
  const [loading, setLoading] = useState(false);

  const handleCreateAlert = async () => {
    if (targetPrice >= currentPrice) {
      toast.error('Target price must be lower than current price');
      return;
    }

    if (targetPrice <= 0) {
      toast.error('Please enter a valid price');
      return;
    }

    setLoading(true);
    try {
      await priceAlertsAPI.create({
        listing: listingId,
        targetPrice
      });
      toast.success('Price alert created! We\'ll notify you when the price drops.');
      setOpen(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create alert');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Bell className="h-4 w-4" />
          Price Alert
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Set Price Alert</DialogTitle>
          <DialogDescription>
            Get notified when the price drops below your target
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Property</Label>
            <p className="text-sm text-muted-foreground">{title}</p>
          </div>

          <div className="space-y-2">
            <Label>Current Price</Label>
            <p className="text-2xl font-bold text-primary">₹{currentPrice.toLocaleString()}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="targetPrice">Target Price (₹)</Label>
            <Input
              id="targetPrice"
              type="number"
              value={targetPrice}
              onChange={(e) => setTargetPrice(Number(e.target.value))}
              placeholder="Enter your target price"
            />
            <p className="text-xs text-muted-foreground">
              Save ₹{(currentPrice - targetPrice).toLocaleString()} ({Math.round(((currentPrice - targetPrice) / currentPrice) * 100)}% off)
            </p>
          </div>

          <div className="bg-accent p-3 rounded-lg">
            <div className="flex items-start gap-2">
              <Bell className="h-4 w-4 text-primary mt-0.5" />
              <div className="text-xs text-muted-foreground">
                <p className="font-medium text-foreground mb-1">How it works:</p>
                <ul className="space-y-1">
                  <li>• We'll monitor the price daily</li>
                  <li>• You'll get notified when it drops</li>
                  <li>• Alert expires after 30 days</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setOpen(false)} className="flex-1">
            Cancel
          </Button>
          <Button onClick={handleCreateAlert} disabled={loading} className="flex-1">
            {loading ? 'Creating...' : 'Create Alert'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PriceAlertButton;
