import { useEffect, useState } from 'react';
import { bookingsAPI } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Calendar, MapPin, CreditCard, Package, Clock, XCircle, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import PaymentModal from '@/components/PaymentModal';
import { useTranslation } from 'react-i18next';

const CustomerDashboard = () => {
  const { t } = useTranslation();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paymentModal, setPaymentModal] = useState<{ open: boolean; bookingId: string; amount: number }>({
    open: false,
    bookingId: '',
    amount: 0
  });
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    completed: 0
  });

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await bookingsAPI.getMyBookings();
      const bookingsData = response.data;
      setBookings(bookingsData);
      
      // Calculate stats
      setStats({
        total: bookingsData.length,
        pending: bookingsData.filter((b: any) => b.status === 'pending').length,
        confirmed: bookingsData.filter((b: any) => b.status === 'confirmed').length,
        completed: bookingsData.filter((b: any) => b.status === 'completed').length
      });
    } catch (error: any) {
      console.error('Error fetching bookings:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    
    try {
      await bookingsAPI.cancel(id);
      toast.success('Booking cancelled successfully');
      fetchBookings();
    } catch (error: any) {
      console.error('Error cancelling booking:', error);
      toast.error(error.response?.data?.message || 'Failed to cancel booking');
    }
  };

  const handlePayNow = (bookingId: string, amount: number) => {
    setPaymentModal({ open: true, bookingId, amount });
  };

  const handlePaymentSuccess = async () => {
    try {
      // Update booking status to confirmed and payment to paid
      await bookingsAPI.updateStatus(paymentModal.bookingId, 'confirmed');
      toast.success('Booking confirmed successfully!');
      fetchBookings();
    } catch (error: any) {
      console.error('Error updating booking:', error);
      toast.error(error.response?.data?.message || 'Failed to update booking');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'confirmed': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'completed': return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'cancelled': return 'bg-red-500/10 text-red-500 border-red-500/20';
      default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'pending': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'failed': return 'bg-red-500/10 text-red-500 border-red-500/20';
      default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    }
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">{t('dashboard.customer.title')}</h1>
        <p className="text-muted-foreground">{t('dashboard.customer.subtitle')}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t('dashboard.customer.totalBookings')}</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <Package className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t('dashboard.customer.pending')}</p>
                <p className="text-2xl font-bold text-yellow-500">{stats.pending}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t('dashboard.customer.confirmed')}</p>
                <p className="text-2xl font-bold text-blue-500">{stats.confirmed}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-blue-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t('dashboard.customer.completed')}</p>
                <p className="text-2xl font-bold text-green-500">{stats.completed}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Bookings List */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">{t('dashboard.customer.loading')}</p>
          </div>
        </div>
      ) : bookings.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-semibold mb-2">{t('dashboard.customer.noBookings')}</h3>
            <p className="text-muted-foreground mb-6">{t('dashboard.customer.noBookingsText')}</p>
            <Link to="/listings">
              <Button>{t('dashboard.customer.browseListing')}</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {bookings.map((booking: any) => (
            <Card key={booking._id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="md:flex">
                {/* Listing Image */}
                {booking.listing?.images?.[0] && (
                  <div className="md:w-64 h-48 md:h-auto">
                    <img
                      src={booking.listing.images[0]}
                      alt={booking.listing.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                
                {/* Booking Details */}
                <div className="flex-1">
                  <CardHeader>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-2">
                          {booking.listing?.title || 'Listing Unavailable'}
                        </CardTitle>
                        <div className="flex flex-wrap gap-2">
                          <Badge className={getStatusColor(booking.status)}>
                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                          </Badge>
                          <Badge className={getPaymentStatusColor(booking.paymentStatus)}>
                            Payment: {booking.paymentStatus}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-primary">₹{booking.totalPrice}</p>
                        <p className="text-sm text-muted-foreground">Total Amount</p>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div className="flex items-start gap-3">
                        <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">Check-in</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(booking.startDate).toLocaleDateString('en-IN', {
                              weekday: 'short',
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-3">
                        <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">Check-out</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(booking.endDate).toLocaleDateString('en-IN', {
                              weekday: 'short',
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>
                      
                      {booking.listing?.location && (
                        <div className="flex items-start gap-3">
                          <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                          <div>
                            <p className="text-sm font-medium">Location</p>
                            <p className="text-sm text-muted-foreground">{booking.listing.location}</p>
                          </div>
                        </div>
                      )}
                      
                      <div className="flex items-start gap-3">
                        <CreditCard className="h-5 w-5 text-muted-foreground mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">Booking ID</p>
                          <p className="text-sm text-muted-foreground font-mono">
                            {booking._id.slice(-8).toUpperCase()}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-3 pt-4 border-t">
                      {booking.listing?._id && (
                        <Link to={`/listing/${booking.listing._id}`}>
                          <Button variant="outline" size="sm">
                            View Listing
                          </Button>
                        </Link>
                      )}
                      
                      {booking.status === 'pending' && (
                        <Button 
                          variant="destructive" 
                          size="sm"
                          onClick={() => handleCancel(booking._id)}
                        >
                          <XCircle className="h-4 w-4 mr-1" />
                          Cancel Booking
                        </Button>
                      )}
                      
                      {booking.status === 'pending' && booking.paymentStatus === 'pending' && (
                        <Button 
                          size="sm"
                          onClick={() => handlePayNow(booking._id, booking.totalPrice)}
                        >
                          <CreditCard className="h-4 w-4 mr-1" />
                          Pay Now
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Payment Modal */}
      <PaymentModal
        open={paymentModal.open}
        onClose={() => setPaymentModal({ open: false, bookingId: '', amount: 0 })}
        onSuccess={handlePaymentSuccess}
        amount={paymentModal.amount}
        bookingId={paymentModal.bookingId}
      />
    </div>
  );
};

export default CustomerDashboard;
