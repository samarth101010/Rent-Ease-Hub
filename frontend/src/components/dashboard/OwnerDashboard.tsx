import { useEffect, useState } from 'react';
import { listingsAPI } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';

const OwnerDashboard = () => {
  const { t } = useTranslation();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      setLoading(true);
      console.log('Fetching owner listings...');
      const response = await listingsAPI.getMyListings();
      console.log('Owner listings received:', response.data);
      setListings(response.data);
    } catch (error: any) {
      console.error('Error fetching owner listings:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch listings');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    
    try {
      await listingsAPI.delete(id);
      toast.success('Listing deleted');
      fetchListings();
    } catch (error: any) {
      toast.error('Failed to delete listing');
    }
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{t('dashboard.owner.myListings')}</h1>
        <Link to="/add-listing">
          <Button>{t('nav.addListing')}</Button>
        </Link>
      </div>
      
      {loading ? (
        <p>{t('common.loading')}</p>
      ) : listings.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-gray-500">{t('dashboard.owner.noListings')}</p>
            <Link to="/add-listing">
              <Button className="mt-4">{t('dashboard.owner.createFirst')}</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing: any) => (
            <Card key={listing._id} className="overflow-hidden">
              {listing.images?.[0] && (
                <img 
                  src={listing.images[0]} 
                  alt={listing.title}
                  className="w-full h-48 object-cover"
                />
              )}
              <CardHeader>
                <CardTitle className="text-lg">{listing.title}</CardTitle>
                <Badge className="w-fit" variant={
                  listing.status === 'approved' ? 'default' :
                  listing.status === 'pending' ? 'secondary' : 'destructive'
                }>
                  {listing.status}
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p><strong>{t('addListing.type')}:</strong> {listing.type}</p>
                  <p><strong>{t('addListing.price')}:</strong> ₹{listing.price}/{listing.priceUnit}</p>
                  <p><strong>{t('addListing.location')}:</strong> {listing.location}</p>
                  <div className="flex gap-2 mt-4">
                    <Link to={`/listing/${listing._id}`}>
                      <Button variant="outline" size="sm">{t('common.view')}</Button>
                    </Link>
                    <Button variant="destructive" size="sm" onClick={() => handleDelete(listing._id)}>
                      {t('dashboard.owner.delete')}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default OwnerDashboard;
