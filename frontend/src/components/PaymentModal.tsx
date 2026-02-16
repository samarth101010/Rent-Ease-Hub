import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { CreditCard, Wallet, Building2, Smartphone } from 'lucide-react';
import { toast } from 'sonner';

interface PaymentModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  amount: number;
  bookingId: string;
}

const PaymentModal = ({ open, onClose, onSuccess, amount, bookingId }: PaymentModalProps) => {
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [processing, setProcessing] = useState(false);
  const [cardDetails, setCardDetails] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: ''
  });
  const [upiId, setUpiId] = useState('');

  const handlePayment = async () => {
    // Validate based on payment method
    if (paymentMethod === 'card') {
      if (!cardDetails.number || !cardDetails.name || !cardDetails.expiry || !cardDetails.cvv) {
        toast.error('Please fill all card details');
        return;
      }
      if (cardDetails.number.replace(/\s/g, '').length !== 16) {
        toast.error('Invalid card number');
        return;
      }
    } else if (paymentMethod === 'upi') {
      if (!upiId) {
        toast.error('Please enter UPI ID');
        return;
      }
      if (!upiId.includes('@')) {
        toast.error('Invalid UPI ID format');
        return;
      }
    }

    setProcessing(true);
    
    // Simulate payment processing
    setTimeout(() => {
      toast.success('Payment successful!');
      setProcessing(false);
      onSuccess();
      onClose();
    }, 2000);
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length) {
      return parts.join(' ');
    } else {
      return value;
    }
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.slice(0, 2) + '/' + v.slice(2, 4);
    }
    return v;
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Complete Payment</DialogTitle>
          <DialogDescription>
            Choose your payment method and enter details to complete your booking
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Amount Display */}
          <div className="bg-primary/10 rounded-lg p-4 text-center">
            <p className="text-sm text-muted-foreground">Total Amount</p>
            <p className="text-3xl font-bold text-primary">₹{amount.toLocaleString()}</p>
          </div>

          {/* Payment Method Selection */}
          <div>
            <Label className="text-base font-semibold mb-3 block">Select Payment Method</Label>
            <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
              <div className="grid grid-cols-2 gap-3">
                <label className={`flex items-center space-x-3 border-2 rounded-lg p-4 cursor-pointer transition-all ${
                  paymentMethod === 'card' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                }`}>
                  <RadioGroupItem value="card" id="card" />
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    <span className="font-medium">Card</span>
                  </div>
                </label>

                <label className={`flex items-center space-x-3 border-2 rounded-lg p-4 cursor-pointer transition-all ${
                  paymentMethod === 'upi' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                }`}>
                  <RadioGroupItem value="upi" id="upi" />
                  <div className="flex items-center gap-2">
                    <Smartphone className="h-5 w-5" />
                    <span className="font-medium">UPI</span>
                  </div>
                </label>

                <label className={`flex items-center space-x-3 border-2 rounded-lg p-4 cursor-pointer transition-all ${
                  paymentMethod === 'netbanking' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                }`}>
                  <RadioGroupItem value="netbanking" id="netbanking" />
                  <div className="flex items-center gap-2">
                    <Building2 className="h-5 w-5" />
                    <span className="font-medium">Net Banking</span>
                  </div>
                </label>

                <label className={`flex items-center space-x-3 border-2 rounded-lg p-4 cursor-pointer transition-all ${
                  paymentMethod === 'wallet' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                }`}>
                  <RadioGroupItem value="wallet" id="wallet" />
                  <div className="flex items-center gap-2">
                    <Wallet className="h-5 w-5" />
                    <span className="font-medium">Wallet</span>
                  </div>
                </label>
              </div>
            </RadioGroup>
          </div>

          {/* Payment Details Form */}
          <div className="space-y-4">
            {paymentMethod === 'card' && (
              <>
                <div>
                  <Label htmlFor="cardNumber">Card Number</Label>
                  <Input
                    id="cardNumber"
                    placeholder="1234 5678 9012 3456"
                    value={cardDetails.number}
                    onChange={(e) => setCardDetails({ ...cardDetails, number: formatCardNumber(e.target.value) })}
                    maxLength={19}
                  />
                </div>
                <div>
                  <Label htmlFor="cardName">Cardholder Name</Label>
                  <Input
                    id="cardName"
                    placeholder="John Doe"
                    value={cardDetails.name}
                    onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="expiry">Expiry Date</Label>
                    <Input
                      id="expiry"
                      placeholder="MM/YY"
                      value={cardDetails.expiry}
                      onChange={(e) => setCardDetails({ ...cardDetails, expiry: formatExpiry(e.target.value) })}
                      maxLength={5}
                    />
                  </div>
                  <div>
                    <Label htmlFor="cvv">CVV</Label>
                    <Input
                      id="cvv"
                      type="password"
                      placeholder="123"
                      value={cardDetails.cvv}
                      onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value.replace(/\D/g, '') })}
                      maxLength={3}
                    />
                  </div>
                </div>
              </>
            )}

            {paymentMethod === 'upi' && (
              <div>
                <Label htmlFor="upiId">UPI ID</Label>
                <Input
                  id="upiId"
                  placeholder="yourname@upi"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Enter your UPI ID (e.g., 9876543210@paytm)
                </p>
              </div>
            )}

            {paymentMethod === 'netbanking' && (
              <div className="text-center py-8">
                <Building2 className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">
                  You will be redirected to your bank's website to complete the payment
                </p>
              </div>
            )}

            {paymentMethod === 'wallet' && (
              <div className="text-center py-8">
                <Wallet className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">
                  Select your preferred wallet to complete the payment
                </p>
                <div className="grid grid-cols-3 gap-3 mt-4">
                  <Button variant="outline">Paytm</Button>
                  <Button variant="outline">PhonePe</Button>
                  <Button variant="outline">Google Pay</Button>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1" disabled={processing}>
              Cancel
            </Button>
            <Button onClick={handlePayment} className="flex-1" disabled={processing}>
              {processing ? 'Processing...' : `Pay ₹${amount.toLocaleString()}`}
            </Button>
          </div>

          <p className="text-xs text-center text-muted-foreground">
            🔒 Your payment information is secure and encrypted
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PaymentModal;
