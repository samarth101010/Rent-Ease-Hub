import { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { Card } from '@/components/ui/card';
import { CreditCard, Wallet, Building2, Smartphone, MapPin, Check, ChevronRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { bookingsAPI, paymentsAPI } from '@/services/api';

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

// Declare Razorpay on window
declare global {
  interface Window {
    Razorpay: any;
  }
}

const CheckoutFlowEnhanced = ({ open, onClose, onSuccess, listing, startDate, endDate, totalAmount, days }: CheckoutFlowProps) => {
  const [step, setStep] = useState(1);
  const [processing, setProcessing] = useState(false);
  
  const [address, setAddress] = useState({
    fullName: '',
    phone: '',
    addressLine: '',
    city: '',
    state: '',
    pincode: ''
  });

  const [paymentMethod, setPaymentMethod] = useState('razorpay');

  const serviceFee = Math.round(totalAmount * 0.05);
  const gst = Math.round((totalAmount + serviceFee) * 0.18);
  const finalAmount = totalAmount + serviceFee + gst;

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

  const handleRazorpayPayment = async () => {
    try {
      setProcessing(true);

      // Step 1: Create booking
      const bookingData = {
        listing: listing.id,
        startDate,
        endDate,
        totalPrice: finalAmount,
        notes: `${address.addressLine}, ${address.city}, ${address.state} - ${address.pincode}`
      };

      const bookingResponse = await bookingsAPI.create(bookingData);
      const booking = bookingResponse.data;

      // Step 2: Create Razorpay order
      const orderResponse = await paymentsAPI.createOrder({
        bookingId: booking._id,
        amount: finalAmount
      });

      const { orderId, amount, currency } = orderResponse.data;

      // Step 3: Open Razorpay checkout
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_dummy',
        amount: amount,
        currency: currency,
        name: 'RentEase',
        description: listing.title,
        order_id: orderId,
        prefill: {
          name: address.fullName,
          contact: address.phone,
        },
        theme: {
          color: '#667eea'
        },
        handler: async function (response: any) {
          try {
            // Step 4: Verify payment
            await paymentsAPI.verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              paymentId: orderResponse.data.paymentId
            });

            toast.success('🎉 Booking confirmed! Payment successful.');
            setProcessing(false);
            onSuccess();
            onClose();
            setStep(1);
          } catch (error: any) {
            toast.error('Payment verification failed');
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: function() {
            setProcessing(false);
            toast.error('Payment cancelled');
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();

    } catch (error: any) {
      console.error('Payment error:', error);
      toast.error(error.response?.data?.message || 'Payment failed. Please try again.');
      setProcessing(false);
    }
  };

  const handleSimulatedPayment = async () => {
    try {
      setProcessing(true);

      const bookingData = {
        listing: listing.id,
        startDate,
        endDate,
        totalPrice: finalAmount,
        notes: `${address.addressLine}, ${address.city}, ${address.state} - ${address.pincode}`
      };

      await bookingsAPI.create(bookingData);

      setTimeout(() => {
        toast.success('🎉 Booking confirmed! (Simulated payment)');
        setProcessing(false);
        onSuccess();
        onClose();
        setStep(1);
      }, 2000);

    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Booking failed');
      setProcessing(false);
    }
  };

  const handlePlaceOrder = () => {
    if (paymentMethod === 'razorpay' && window.Razorpay) {
      handleRazorpayPayment();
    } else {
      handleSimulatedPayment();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="space-y-6">
          {/* Progress Steps */}
          <div className="flex items-center justify-between">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center flex-1">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                  step >= s ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                }`}>
                  {step > s ? <Check className="h-5 w-5" /> : s}
                </div>
                {s < 3 && (
                  <div className={`flex-1 h-1 mx-2 ${step > s ? 'bg-primary' : 'bg-muted'}`} />
                )}
              </div>
            ))}
          </div>

          {/* Step 1: Review Booking */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold">Review Your Booking</h2>
                <p className="text-muted-foreground">Verify booking details before proceeding</p>
              </div>

              <Card className="p-6">
                <div className="flex gap-4">
                  <img 
                    src={listing.image[0] || '/placeholder.svg'} 
                    alt={listing.title}
                    className="w-32 h-32 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold">{listing.title}</h3>
                    <p className="text-muted-foreground flex items-center gap-1 mt-1">
                      <MapPin className="h-4 w-4" />
                      {listing.location}
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Check-in</p>
                        <p className="font-medium">{new Date(startDate).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Check-out</p>
                        <p className="font-medium">{new Date(endDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="font-semibold mb-4">Price Breakdown</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>₹{listing.price} × {days} {days > 1 ? 'days' : 'day'}</span>
                    <span>₹{totalAmount}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Service fee (5%)</span>
                    <span>₹{serviceFee}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>GST (18%)</span>
                    <span>₹{gst}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span>₹{finalAmount}</span>
                  </div>
                </div>
              </Card>

              <Button onClick={handleContinueToAddress} className="w-full" size="lg">
                Continue to Address
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          )}

          {/* Step 2: Delivery Address */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold">Delivery Address</h2>
                <p className="text-muted-foreground">Where should we send the confirmation?</p>
              </div>

              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Full Name *</Label>
                    <Input 
                      value={address.fullName}
                      onChange={(e) => setAddress({...address, fullName: e.target.value})}
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <Label>Phone Number *</Label>
                    <Input 
                      value={address.phone}
                      onChange={(e) => setAddress({...address, phone: e.target.value})}
                      placeholder="+91 98765 43210"
                    />
                  </div>
                </div>

                <div>
                  <Label>Address *</Label>
                  <Input 
                    value={address.addressLine}
                    onChange={(e) => setAddress({...address, addressLine: e.target.value})}
                    placeholder="House no, Street name"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label>City *</Label>
                    <Input 
                      value={address.city}
                      onChange={(e) => setAddress({...address, city: e.target.value})}
                      placeholder="Mumbai"
                    />
                  </div>
                  <div>
                    <Label>State *</Label>
                    <Input 
                      value={address.state}
                      onChange={(e) => setAddress({...address, state: e.target.value})}
                      placeholder="Maharashtra"
                    />
                  </div>
                  <div>
                    <Label>Pincode *</Label>
                    <Input 
                      value={address.pincode}
                      onChange={(e) => setAddress({...address, pincode: e.target.value})}
                      placeholder="400001"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <Button onClick={() => setStep(1)} variant="outline" className="flex-1">
                  Back
                </Button>
                <Button onClick={handleContinueToPayment} className="flex-1">
                  Continue to Payment
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Payment */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold">Payment Method</h2>
                <p className="text-muted-foreground">Choose how you want to pay</p>
              </div>

              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                <Card className={`p-4 cursor-pointer ${paymentMethod === 'razorpay' ? 'border-primary' : ''}`}>
                  <div className="flex items-center space-x-4">
                    <RadioGroupItem value="razorpay" id="razorpay" />
                    <Label htmlFor="razorpay" className="flex items-center gap-2 cursor-pointer flex-1">
                      <CreditCard className="h-5 w-5" />
                      <div>
                        <p className="font-medium">Razorpay (Recommended)</p>
                        <p className="text-sm text-muted-foreground">Card, UPI, Net Banking, Wallets</p>
                      </div>
                    </Label>
                  </div>
                </Card>

                <Card className={`p-4 cursor-pointer ${paymentMethod === 'simulated' ? 'border-primary' : ''}`}>
                  <div className="flex items-center space-x-4">
                    <RadioGroupItem value="simulated" id="simulated" />
                    <Label htmlFor="simulated" className="flex items-center gap-2 cursor-pointer flex-1">
                      <Wallet className="h-5 w-5" />
                      <div>
                        <p className="font-medium">Simulated Payment (Demo)</p>
                        <p className="text-sm text-muted-foreground">For testing purposes</p>
                      </div>
                    </Label>
                  </div>
                </Card>
              </RadioGroup>

              <Card className="p-6 bg-muted">
                <h3 className="font-semibold mb-4">Order Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>{listing.title}</span>
                    <span>₹{totalAmount}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Service fee</span>
                    <span>₹{serviceFee}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>GST</span>
                    <span>₹{gst}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total Amount</span>
                    <span>₹{finalAmount}</span>
                  </div>
                </div>
              </Card>

              <div className="flex gap-4">
                <Button onClick={() => setStep(2)} variant="outline" className="flex-1" disabled={processing}>
                  Back
                </Button>
                <Button onClick={handlePlaceOrder} className="flex-1" disabled={processing}>
                  {processing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>Pay ₹{finalAmount}</>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CheckoutFlowEnhanced;
