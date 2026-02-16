import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import ListingCard from '@/components/ListingCard';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';

const Favorites = () => {
  const { t } = useTranslation();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      const { favoritesAPI } = await import('@/services/api');
      const response = await favoritesAPI.getAll();
      console.log('Favorites response:', response.data);
      setFavorites(response.data);
    } catch (error: any) {
      console.error('Failed to fetch favorites:', error);
      toast.error('Failed to fetch favorites');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-20 text-center">
        <p className="text-muted-foreground">{t('common.loading')}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">{t('favorites.title')}</h1>
        <p className="text-muted-foreground">{t('favorites.subtitle')}</p>
      </div>

      {favorites.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Heart className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-semibold mb-2">{t('favorites.noFavorites')}</h3>
            <p className="text-muted-foreground mb-6">
              {t('favorites.startBrowsing')}
            </p>
            <Link to="/listings">
              <Button>{t('dashboard.customer.browseListing')}</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {favorites.map((fav: any) => (
            <ListingCard 
              key={fav._id} 
              listing={{
                id: fav.listing._id,
                title: fav.listing.title,
                type: fav.listing.type,
                category: fav.listing.category,
                price: fav.listing.price,
                priceUnit: fav.listing.priceUnit,
                location: fav.listing.location,
                image: fav.listing.images || ['/placeholder.svg'],
                rating: fav.listing.rating,
                reviews: fav.listing.reviews,
                features: fav.listing.features,
                available: fav.listing.available,
                owner: fav.listing.owner?.name || 'Owner',
                description: fav.listing.description
              }} 
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Favorites;
