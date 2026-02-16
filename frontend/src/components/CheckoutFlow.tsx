import { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { Card } from '@/components/ui/card';
import { CreditCard, Wallet, Building2, Smartphone, MapPin, Check, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

interface CheckoutFlowProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  listing: any;
  startDate: string;
  endDate: string;
  totalAmount: number;
  days: number;
}

const CheckoutFlow = ({ open, onClose, onSuccess, listing, startDate, endDate, totalAmount, days }: CheckoutFlowProps) => {
  const [step, setStep] = useState(1); // 1: Review, 2: Address, 3: Payment
  const [processing, setProcessing] = useState(false);
  
  const [address, setAddress] = useState({
    fullName: '',
    phone: '',
    addressLine: '',
    city: '',
    state: '',
    pincode: ''
  });

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardDetails, setCardDetails] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: ''
  });
  const [upiId, setUpiId] = useState('');
  const [savePayment, setSavePayment] = useState(false);

  const handleContinueToAddress = () => {
    setStep(2);
  };

  const handleContinueToPayment = () => {
    if (!address.fullName || !address.phone || !address.addressLine || !address.city || !address.state || !address.pincode) {
      toast.error('Please fill all address fields');
      return;
    }
    setStep(3);
  };

  const handlePlaceOrder = async () => {
    // Validate payment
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
      if (!upiId || !upiId.includes('@')) {
        toast.error('Please enter valid UPI ID');
        return;
      }
    }

    setProcessing(true);
    
    // Simulate payment processing
    setTimeout(() => {
      toast.success('Booking confirmed! Payment successful.');
      setProcessing(false);
      onSuccess();
      onClose();
      setStep(1);
    }, 2500);
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    return parts.length ? parts.join(' ') : value;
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
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-6">
          {[
            { num: 1, label: 'Review' },
            { num: 2, label: 'Address' },
            { num: 3, label: 'Payment' }
          ].map((s, idx) => (
            <div key={s.num} className="flex items-center flex-1">
              <div className={`flex items-center gap-2 ${step >= s.num ? 'text-primary' : 'text-muted-foreground'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
                  step > s.num ? 'bg-primary text-primary-foreground' : 
                  step === s.num ? 'bg-primary text-primary-foreground' : 
                  'bg-muted'
                }`}>
                  {step > s.num ? <Check className="h-4 w-4" /> : s.num}
                </div>
                <span className="font-medium hidden sm:inline">{s.label}</span>
              </div>
              {idx < 2 && <ChevronRight className="h-5 w-5 text-muted-foreground mx-2" />}
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-6">
            {/* Step 1: Review Order */}
            {step === 1 && (
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">Review Your Booking</h2>
                <Card className="p-4">
                  <div className="flex gap-4">
                    <img src={listing.images?.[0]} alt={listing.title} className="w-24 h-24 object-cover rounded-lg" />
                    <div className="flex-1">
                      <h3 className="font-semibold">{listing.title}</h3>
                      <p className="text-sm text-muted-foreground">{listing.location}</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        {new Date(startDate).toLocaleDateString()} - {new Date(endDate).toLocaleDateString()}
                      </p>
                      <p className="text-sm font-medium mt-1">{days} {listing.priceUnit}s</p>
                    </div>
                  </div>
                </Card>
                <Button onClick={handleContinueToAddress} className="w-full" size="lg">
                  Continue to Address
                </Button>
              </div>
            )}

            {/* Step 2: Address */}
            {step === 2 && (
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">Delivery Address</h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="fullName">Full Name</Label>
                      <Input
                        id="fullName"
                        value={address.fullName}
                        onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                        placeholder="John Doe"
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        value={address.phone}
                        onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                        placeholder="+91 9876543210"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="addressLine">Address</Label>
                    <Input
                      id="addressLine"
                      value={address.addressLine}
                      onChange={(e) => setAddress({ ...address, addressLine: e.target.value })}
                      placeholder="House no., Building name, Street"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="city">City</Label>
                      <Input
                        id="city"
                        value={address.city}
                        onChange={(e) => setAddress({ ...address, city: e.target.value })}
                        placeholder="Mumbai"
                      />
                    </div>
                    <div>
                      <Label htmlFor="state">State</Label>
                      <Input
                        id="state"
                        value={address.state}
                        onChange={(e) => setAddress({ ...address, state: e.target.value })}
                        placeholder="Maharashtra"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="pincode">Pincode</Label>
                    <Input
                      id="pincode"
                      value={address.pincode}
                      onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                      placeholder="400001"
                      maxLength={6}
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                    Back
                  </Button>
                  <Button onClick={handleContinueToPayment} className="flex-1">
                    Continue to Payment
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Payment */}
            {step === 3 && (
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">Payment Method</h2>
                
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                  <div className="space-y-3">
                    <label className={`flex items-center space-x-3 border-2 rounded-lg p-4 cursor-pointer ${
                      paymentMethod === 'card' ? 'border-primary bg-primary/5' : 'border-border'
                    }`}>
                      <RadioGroupItem value="card" />
                      <CreditCard className="h-5 w-5" />
                      <span className="font-medium">Credit / Debit Card</span>
                    </label>

                    <label className={`flex items-center space-x-3 border-2 rounded-lg p-4 cursor-pointer ${
                      paymentMethod === 'upi' ? 'border-primary bg-primary/5' : 'border-border'
                    }`}>
                      <RadioGroupItem value="upi" />
                      <Smartphone className="h-5 w-5" />
                      <span className="font-medium">UPI</span>
                    </label>

                    <label className={`flex items-center space-x-3 border-2 rounded-lg p-4 cursor-pointer ${
                      paymentMethod === 'netbanking' ? 'border-primary bg-primary/5' : 'border-border'
                    }`}>
                      <RadioGroupItem value="netbanking" />
                      <Building2 className="h-5 w-5" />
                      <span className="font-medium">Net Banking</span>
                    </label>

                    <label className={`flex items-center space-x-3 border-2 rounded-lg p-4 cursor-pointer ${
                      paymentMethod === 'wallet' ? 'border-primary bg-primary/5' : 'border-border'
                    }`}>
                      <RadioGroupItem value="wallet" />
                      <Wallet className="h-5 w-5" />
                      <span className="font-medium">Wallets</span>
                    </label>
                  </div>
                </RadioGroup>

                {paymentMethod === 'card' && (
                  <div className="space-y-4 mt-4">
                    <div>
                      <Label>Card Number</Label>
                      <Input
                        placeholder="1234 5678 9012 3456"
                        value={cardDetails.number}
                        onChange={(e) => setCardDetails({ ...cardDetails, number: formatCardNumber(e.target.value) })}
                        maxLength={19}
                      />
                    </div>
                    <div>
                      <Label>Cardholder Name</Label>
                      <Input
                        placeholder="John Doe"
                        value={cardDetails.name}
                        onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Expiry (MM/YY)</Label>
                        <Input
                          placeholder="MM/YY"
                          value={cardDetails.expiry}
                          onChange={(e) => setCardDetails({ ...cardDetails, expiry: formatExpiry(e.target.value) })}
                          maxLength={5}
                        />
                      </div>
                      <div>
                        <Label>CVV</Label>
                        <Input
                          type="password"
                          placeholder="123"
                          value={cardDetails.cvv}
                          onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value.replace(/\D/g, '') })}
                          maxLength={3}
                        />
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="saveCard"
                        checked={savePayment}
                        onChange={(e) => setSavePayment(e.target.checked)}
                        className="rounded"
                      />
                      <label htmlFor="saveCard" className="text-sm">
                        Save this card for future purchases
                      </label>
                    </div>
                  </div>
                )}

                {paymentMethod === 'upi' && (
                  <div className="mt-4">
                    <Label>UPI ID</Label>
                    <Input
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
                  <div className="text-center py-6">
                    <Building2 className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      You will be redirected to your bank's website
                    </p>
                  </div>
                )}

                {paymentMethod === 'wallet' && (
                  <div className="mt-4">
                    <div className="grid grid-cols-3 gap-3">
                      <Button variant="outline">Paytm</Button>
                      <Button variant="outline">PhonePe</Button>
                      <Button variant="outline">Google Pay</Button>
                    </div>
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <Button variant="outline" onClick={() => setStep(2)} className="flex-1" disabled={processing}>
                    Back
                  </Button>
                  <Button onClick={handlePlaceOrder} className="flex-1" disabled={processing}>
                    {processing ? 'Processing...' : 'Place Order'}
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="md:col-span-1">
            <Card className="p-4 sticky top-4">
              <h3 className="font-semibold mb-4">Order Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Price ({days} {listing.priceUnit}s)</span>
                  <span>₹{(listing.price * days).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Service Fee</span>
                  <span>₹{Math.round(totalAmount * 0.05).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">GST (18%)</span>
                  <span>₹{Math.round(totalAmount * 0.18).toLocaleString()}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-primary">₹{Math.round(totalAmount * 1.23).toLocaleString()}</span>
                </div>
              </div>
              
              {step === 2 && address.fullName && (
                <>
                  <Separator className="my-4" />
                  <div>
                    <h4 className="font-semibold text-sm mb-2">Delivery Address</h4>
                    <div className="text-xs text-muted-foreground space-y-1">
                      <p className="font-medium text-foreground">{address.fullName}</p>
                      <p>{address.addressLine}</p>
                      <p>{address.city}, {address.state} - {address.pincode}</p>
                      <p>{address.phone}</p>
                    </div>
                  </div>
                </>
              )}

              <div className="mt-4 p-3 bg-accent rounded-lg">
                <p className="text-xs text-center">
                  🔒 Secure checkout powered by RentEase
                </p>
              </div>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CheckoutFlow;
