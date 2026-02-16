import { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ListingCard from '@/components/ListingCard';
import { listingsAPI } from '@/services/api';
import { Link } from 'react-router-dom';

interface SimilarListingsProps {
  currentListingId: string;
  type: string;
  category: string;
  priceRange?: number;
}

const SimilarListings = ({ currentListingId, type, category, priceRange = 5000 }: SimilarListingsProps) => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSimilarListings();
  }, [currentListingId]);

  const fetchSimilarListings = async () => {
    try {
      setLoading(true);
      const response = await listingsAPI.getAll({ type });
      
      // Filter similar listings
      const similar = response.data
        .filter((l: any) => 
          l._id !== currentListingId && 
          l.available &&
          (l.category === category || Math.abs(l.price - priceRange) < priceRange * 0.5)
        )
        .slice(0, 4);
      
      setListings(similar);
    } catch (error) {
      console.error('Error fetching similar listings:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || listings.length === 0) return null;

  return (
    <section className="py-12 bg-muted/30 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <div className="container">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">You Might Also Like</h2>
            <p className="text-muted-foreground mt-1">Similar {type}s in this area</p>
          </div>
          <Link to={`/listings?type=${type}`}>
            <Button variant="outline" size="sm" className="gap-2">
              View All <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {listings.map((listing: any) => (
            <ListingCard
              key={listing._id}
              listing={{
                id: listing._id,
                title: listing.title,
                type: listing.type,
                category: listing.category,
                price: listing.price,
                priceUnit: listing.priceUnit,
                location: listing.location,
                image: listing.images || ['/placeholder.svg'],
                rating: listing.rating,
                reviews: listing.reviews,
                features: listing.features,
                available: listing.available,
                owner: listing.owner?.name || 'Owner',
                description: listing.description
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default SimilarListings;
