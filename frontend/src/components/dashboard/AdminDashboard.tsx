import { useEffect, useState } from 'react';
import { usersAPI, listingsAPI, bookingsAPI } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Users, Home, Calendar, DollarSign, Trash2, CheckCircle, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const AdminDashboard = () => {
  const { t } = useTranslation();
  const [stats, setStats] = useState({ users: 0, listings: 0, bookings: 0, revenue: 0 });
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [usersRes, listingsRes, bookingsRes] = await Promise.all([
        usersAPI.getAll(),
        listingsAPI.getAll({}),
        bookingsAPI.getAll()
      ]);
      
      setUsers(usersRes.data);
      setListings(listingsRes.data);
      setBookings(bookingsRes.data);
      
      const revenue = bookingsRes.data
        .filter((b: any) => b.paymentStatus === 'paid')
        .reduce((sum: number, b: any) => sum + b.totalPrice, 0);
      
      setStats({
        users: usersRes.data.length,
        listings: listingsRes.data.length,
        bookings: bookingsRes.data.length,
        revenue
      });
    } catch (error: any) {
      console.error('Error fetching admin data:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleBlockUser = async (id: string) => {
    try {
      await usersAPI.toggleBlock(id);
      toast.success('User status updated');
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update user');
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await usersAPI.delete(id);
      toast.success('User deleted');
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleListingStatus = async (id: string, status: string) => {
    try {
      await listingsAPI.updateStatus(id, status);
      toast.success(`Listing ${status} successfully! ${status === 'approved' ? 'It will now be visible to all users.' : ''}`);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update listing');
    }
  };

  const handleDeleteListing = async (id: string) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    try {
      await listingsAPI.delete(id);
      toast.success('Listing deleted');
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete listing');
    }
  };

  const handleBookingStatus = async (id: string, status: string) => {
    try {
      await bookingsAPI.updateStatus(id, status);
      toast.success(`Booking ${status} successfully! Customer will see the updated status.`);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update booking');
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="flex justify-center items-center py-20">
          <p className="text-muted-foreground">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage users, listings, and bookings</p>
      </div>
      
      <div className="grid gap-4 md:grid-cols-4 mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Users</p>
                <p className="text-3xl font-bold">{stats.users}</p>
              </div>
              <Users className="h-8 w-8 text-blue-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Listings</p>
                <p className="text-3xl font-bold">{stats.listings}</p>
              </div>
              <Home className="h-8 w-8 text-green-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Bookings</p>
                <p className="text-3xl font-bold">{stats.bookings}</p>
              </div>
              <Calendar className="h-8 w-8 text-purple-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Revenue</p>
                <p className="text-3xl font-bold">₹{stats.revenue}</p>
              </div>
              <DollarSign className="h-8 w-8 text-yellow-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="users" className="space-y-4">
        <TabsList>
          <TabsTrigger value="users">Users ({users.length})</TabsTrigger>
          <TabsTrigger value="listings">Listings ({listings.length})</TabsTrigger>
          <TabsTrigger value="bookings">Bookings ({bookings.length})</TabsTrigger>
        </TabsList>
        
        <TabsContent value="users" className="space-y-4">
          {users.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                No users found
              </CardContent>
            </Card>
          ) : (
            users.map((user: any) => (
              <Card key={user._id}>
                <CardContent className="flex justify-between items-center py-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <div>
                        <p className="font-semibold text-lg">{user.name}</p>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                        {user.phone && <p className="text-sm text-muted-foreground">{user.phone}</p>}
                      </div>
                    </div>
                    <div className="flex gap-2 mt-2">
                      <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
                        {user.role}
                      </Badge>
                      {user.isBlocked && <Badge variant="destructive">Blocked</Badge>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      size="sm"
                      variant={user.isBlocked ? "default" : "destructive"}
                      onClick={() => handleBlockUser(user._id)}
                    >
                      {user.isBlocked ? 'Unblock' : 'Block'}
                    </Button>
                    <Button 
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteUser(user._id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
        
        <TabsContent value="listings" className="space-y-4">
          {listings.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                No listings found
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Houses Section */}
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Home className="h-5 w-5" />
                  Houses ({listings.filter((l: any) => l.type === 'house').length})
                </h3>
                {listings.filter((l: any) => l.type === 'house').length === 0 ? (
                  <Card>
                    <CardContent className="py-6 text-center text-muted-foreground">
                      No houses found
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {listings.filter((l: any) => l.type === 'house').map((listing: any) => (
                      <Card key={listing._id}>
                        <CardContent className="py-4">
                          <div className="flex gap-4">
                            {listing.images?.[0] && (
                              <img 
                                src={listing.images[0]} 
                                alt={listing.title}
                                className="w-32 h-24 object-cover rounded-lg"
                              />
                            )}
                            <div className="flex-1">
                              <div className="flex justify-between items-start">
                                <div>
                                  <p className="font-semibold text-lg">{listing.title}</p>
                                  <p className="text-sm text-muted-foreground">{listing.location}</p>
                                  <p className="text-sm font-medium mt-1">₹{listing.price}/{listing.priceUnit}</p>
                                  <div className="flex gap-2 mt-2">
                                    <Badge variant="default">
                                      🏠 {listing.category}
                                    </Badge>
                                    <Badge variant={
                                      listing.status === 'approved' ? 'default' :
                                      listing.status === 'pending' ? 'secondary' : 'destructive'
                                    }>
                                      {listing.status}
                                    </Badge>
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  {listing.status !== 'approved' && (
                                    <Button 
                                      size="sm"
                                      onClick={() => handleListingStatus(listing._id, 'approved')}
                                    >
                                      <CheckCircle className="h-4 w-4 mr-1" />
                                      Approve
                                    </Button>
                                  )}
                                  {listing.status !== 'rejected' && (
                                    <Button 
                                      size="sm"
                                      variant="destructive"
                                      onClick={() => handleListingStatus(listing._id, 'rejected')}
                                    >
                                      <XCircle className="h-4 w-4 mr-1" />
                                      Reject
                                    </Button>
                                  )}
                                  <Button 
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleDeleteListing(listing._id)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>

              {/* Vehicles Section */}
              <div>
                <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Vehicles ({listings.filter((l: any) => l.type === 'vehicle').length})
                </h3>
                {listings.filter((l: any) => l.type === 'vehicle').length === 0 ? (
                  <Card>
                    <CardContent className="py-6 text-center text-muted-foreground">
                      No vehicles found
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {listings.filter((l: any) => l.type === 'vehicle').map((listing: any) => (
                      <Card key={listing._id}>
                        <CardContent className="py-4">
                          <div className="flex gap-4">
                            {listing.images?.[0] && (
                              <img 
                                src={listing.images[0]} 
                                alt={listing.title}
                                className="w-32 h-24 object-cover rounded-lg"
                              />
                            )}
                            <div className="flex-1">
                              <div className="flex justify-between items-start">
                                <div>
                                  <p className="font-semibold text-lg">{listing.title}</p>
                                  <p className="text-sm text-muted-foreground">{listing.location}</p>
                                  <p className="text-sm font-medium mt-1">₹{listing.price}/{listing.priceUnit}</p>
                                  <div className="flex gap-2 mt-2">
                                    <Badge variant="secondary">
                                      🚗 {listing.category}
                                    </Badge>
                                    <Badge variant={
                                      listing.status === 'approved' ? 'default' :
                                      listing.status === 'pending' ? 'secondary' : 'destructive'
                                    }>
                                      {listing.status}
                                    </Badge>
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  {listing.status !== 'approved' && (
                                    <Button 
                                      size="sm"
                                      onClick={() => handleListingStatus(listing._id, 'approved')}
                                    >
                                      <CheckCircle className="h-4 w-4 mr-1" />
                                      Approve
                                    </Button>
                                  )}
                                  {listing.status !== 'rejected' && (
                                    <Button 
                                      size="sm"
                                      variant="destructive"
                                      onClick={() => handleListingStatus(listing._id, 'rejected')}
                                    >
                                      <XCircle className="h-4 w-4 mr-1" />
                                      Reject
                                    </Button>
                                  )}
                                  <Button 
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleDeleteListing(listing._id)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </TabsContent>
        
        <TabsContent value="bookings" className="space-y-4">
          {bookings.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                No bookings found
              </CardContent>
            </Card>
          ) : (
            bookings.map((booking: any) => (
              <Card key={booking._id}>
                <CardContent className="py-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="font-semibold text-lg">{booking.listing?.title || 'Deleted Listing'}</p>
                      <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                        <p><strong>Customer:</strong> {booking.user?.name}</p>
                        <p><strong>Email:</strong> {booking.user?.email}</p>
                        <p><strong>Check-in:</strong> {new Date(booking.startDate).toLocaleDateString()}</p>
                        <p><strong>Check-out:</strong> {new Date(booking.endDate).toLocaleDateString()}</p>
                        <p><strong>Total:</strong> ₹{booking.totalPrice}</p>
                        <p><strong>Payment:</strong> <Badge variant="outline">{booking.paymentStatus}</Badge></p>
                      </div>
                      <div className="mt-2">
                        <Badge variant={
                          booking.status === 'confirmed' ? 'default' :
                          booking.status === 'pending' ? 'secondary' :
                          booking.status === 'completed' ? 'default' : 'destructive'
                        }>
                          {booking.status}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {booking.status === 'pending' && (
                        <Button 
                          size="sm"
                          onClick={() => handleBookingStatus(booking._id, 'confirmed')}
                        >
                          Confirm
                        </Button>
                      )}
                      {booking.status === 'confirmed' && (
                        <Button 
                          size="sm"
                          variant="outline"
                          onClick={() => handleBookingStatus(booking._id, 'completed')}
                        >
                          Complete
                        </Button>
                      )}
                      {booking.status !== 'cancelled' && (
                        <Button 
                          size="sm"
                          variant="destructive"
                          onClick={() => handleBookingStatus(booking._id, 'cancelled')}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminDashboard;
