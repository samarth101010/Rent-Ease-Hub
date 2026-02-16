import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, X, Star, MapPin, Check, Minus } from 'lucide-react';
import { toast } from 'sonner';

const Compare = () => {
  const [searchParams] = useSearchParams();
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ids = searchParams.get('ids')?.split(',') || [];
    if (ids.length > 0) {
      fetchListings(ids);
    } else {
      setLoading(false);
    }
  }, [searchParams]);

  const fetchListings = async (ids: string[]) => {
    try {
      setLoading(true);
      // API calls to fetch listings
      setListings([]);
    } catch (error) {
      toast.error('Failed to load listings');
    } finally {
      setLoading(false);
    }
  };

  const removeFromComparison = (id: string) => {
    const ids = searchParams.get('ids')?.split(',').filter(i => i !== id) || [];
    window.location.href = `/compare?ids=${ids.join(',')}`;
  };

  const allFeatures = Array.from(
    new Set(listings.flatMap(l => l.features || []))
  );

  if (loading) {
    return (
      <div className="container mx-auto py-20 text-center">
        <p className="text-muted-foreground">Loading comparison...</p>
      </div>
    );
  }

  if (listings.length === 0) {
    return (
      <div className="container mx-auto py-20 px-4">
        <Card>
          <CardContent className="py-16 text-center">
            <h2 className="text-2xl font-bold mb-2">No Listings to Compare</h2>
            <p className="text-muted-foreground mb-6">
              Add listings to comparison from the browse page
            </p>
            <Link to="/listings">
              <Button>Browse Listings</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <Link to="/listings" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6">
        <ArrowLeft className="h-4 w-4" />
        Back to Listings
      </Link>

      <h1 className="text-3xl font-bold mb-8">Compare Listings</h1>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="p-4 text-left bg-muted/50 sticky left-0 z-10">Feature</th>
              {listings.map((listing) => (
                <th key={listing._id} className="p-4 bg-muted/50 min-w-[300px]">
                  <div className="relative">
                    <button
                      onClick={() => removeFromComparison(listing._id)}
                      className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 hover:bg-destructive/90"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <img
                      src={listing.images?.[0] || '/placeholder.svg'}
                      alt={listing.title}
                      className="w-full h-40 object-cover rounded-lg mb-3"
                    />
                    <h3 className="font-semibold text-left">{listing.title}</h3>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* Price */}
            <tr className="border-t">
              <td className="p-4 font-medium bg-background sticky left-0">Price</td>
              {listings.map((listing) => (
                <td key={listing._id} className="p-4 text-center">
                  <div className="text-2xl font-bold text-primary">
                    ₹{listing.price}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    per {listing.priceUnit}
                  </div>
                </td>
              ))}
            </tr>

            {/* Rating */}
            <tr className="border-t">
              <td className="p-4 font-medium bg-background sticky left-0">Rating</td>
              {listings.map((listing) => (
                <td key={listing._id} className="p-4 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-semibold">{listing.rating}</span>
                    <span className="text-sm text-muted-foreground">
                      ({listing.reviews})
                    </span>
                  </div>
                </td>
              ))}
            </tr>

            {/* Location */}
            <tr className="border-t">
              <td className="p-4 font-medium bg-background sticky left-0">Location</td>
              {listings.map((listing) => (
                <td key={listing._id} className="p-4 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {listing.location}
                  </div>
                </td>
              ))}
            </tr>

            {/* Category */}
            <tr className="border-t">
              <td className="p-4 font-medium bg-background sticky left-0">Category</td>
              {listings.map((listing) => (
                <td key={listing._id} className="p-4 text-center">
                  <Badge>{listing.category}</Badge>
                </td>
              ))}
            </tr>

            {/* Features */}
            {allFeatures.map((feature) => (
              <tr key={feature} className="border-t">
                <td className="p-4 font-medium bg-background sticky left-0">{feature}</td>
                {listings.map((listing) => (
                  <td key={listing._id} className="p-4 text-center">
                    {listing.features?.includes(feature) ? (
                      <Check className="h-5 w-5 text-green-500 mx-auto" />
                    ) : (
                      <Minus className="h-5 w-5 text-gray-300 mx-auto" />
                    )}
                  </td>
                ))}
              </tr>
            ))}

            {/* Actions */}
            <tr className="border-t">
              <td className="p-4 font-medium bg-background sticky left-0">Actions</td>
              {listings.map((listing) => (
                <td key={listing._id} className="p-4 text-center">
                  <Link to={`/listing/${listing._id}`}>
                    <Button className="w-full">View Details</Button>
                  </Link>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Compare;
