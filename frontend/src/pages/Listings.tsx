import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Home, Car, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ListingCard from "@/components/ListingCard";
import AdvancedFilters from "@/components/AdvancedFilters";
import { listingsAPI } from "@/services/api";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

const Listings = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get("type") || "all";
  const initialQuery = searchParams.get("q") || "";

  const [typeFilter, setTypeFilter] = useState(initialType);
  const [query, setQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState("featured");
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [advancedFilters, setAdvancedFilters] = useState<any>(null);

  useEffect(() => {
    fetchListings();
  }, [typeFilter]);

  const fetchListings = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (typeFilter !== "all") {
        params.type = typeFilter;
      }
      console.log('Fetching listings with params:', params);
      const response = await listingsAPI.getAll(params);
      console.log('Received response:', response.data);
      
      // Handle both old format (array) and new format (object with listings array)
      const listingsData = Array.isArray(response.data) 
        ? response.data 
        : response.data.listings || [];
      
      console.log('Processed listings:', listingsData.length);
      setListings(listingsData);
    } catch (error: any) {
      console.error('Error fetching listings:', error);
      toast.error(error.response?.data?.message || "Failed to fetch listings");
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    let result = listings;

    // Apply search query
    if (query) {
      const q = query.toLowerCase();
      result = result.filter(
        (l: any) =>
          l.title.toLowerCase().includes(q) ||
          l.location.toLowerCase().includes(q) ||
          l.category.toLowerCase().includes(q)
      );
    }

    // Apply advanced filters if set
    if (advancedFilters) {
      // Apply price range
      if (advancedFilters.priceRange) {
        result = result.filter((l: any) => 
          l.price >= advancedFilters.priceRange[0] && l.price <= advancedFilters.priceRange[1]
        );
      }

      // Apply category
      if (advancedFilters.category && advancedFilters.category !== 'all') {
        result = result.filter((l: any) => l.category === advancedFilters.category);
      }

      // Apply location
      if (advancedFilters.location) {
        result = result.filter((l: any) => 
          l.location.toLowerCase().includes(advancedFilters.location.toLowerCase())
        );
      }

      // Apply features
      if (advancedFilters.features && advancedFilters.features.length > 0) {
        result = result.filter((l: any) =>
          advancedFilters.features.every((f: string) => l.features?.includes(f))
        );
      }

      // Use advanced filter sorting if set
      if (advancedFilters.sortBy === "price-low") {
        result = [...result].sort((a: any, b: any) => a.price - b.price);
      } else if (advancedFilters.sortBy === "price-high") {
        result = [...result].sort((a: any, b: any) => b.price - a.price);
      } else if (advancedFilters.sortBy === "rating") {
        result = [...result].sort((a: any, b: any) => b.rating - a.rating);
      }
    } else {
      // Use basic sorting
      if (sortBy === "price-low") result = [...result].sort((a: any, b: any) => a.price - b.price);
      if (sortBy === "price-high") result = [...result].sort((a: any, b: any) => b.price - a.price);
      if (sortBy === "rating") result = [...result].sort((a: any, b: any) => b.rating - a.rating);
    }

    return result;
  }, [listings, query, sortBy, advancedFilters]);

  const handleApplyFilters = (filters: any) => {
    setAdvancedFilters(filters);
  };

  return (
    <main className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">{t('listings.title')}</h1>
        <p className="mt-1 text-muted-foreground">{t('listings.subtitle')}</p>
      </div>

      {/* Filters */}
      <div className="mb-8 flex flex-col gap-4 rounded-xl bg-card p-4 shadow-card sm:flex-row sm:items-center">
        <div className="flex gap-2">
          {[
            { value: "all", label: t('listings.all'), icon: SlidersHorizontal },
            { value: "house", label: t('listings.houses'), icon: Home },
            { value: "vehicle", label: t('listings.vehicles'), icon: Car },
          ].map((item) => (
            <Button
              key={item.value}
              variant={typeFilter === item.value ? "default" : "outline"}
              size="sm"
              className="gap-1.5"
              onClick={() => setTypeFilter(item.value)}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Button>
          ))}
        </div>

        <Input
          placeholder={t('listings.searchPlaceholder')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="sm:max-w-xs"
        />

        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder={t('listings.sortBy')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="featured">{t('listings.featured')}</SelectItem>
            <SelectItem value="price-low">{t('listings.priceLowHigh')}</SelectItem>
            <SelectItem value="price-high">{t('listings.priceHighLow')}</SelectItem>
            <SelectItem value="rating">{t('listings.topRated')}</SelectItem>
          </SelectContent>
        </Select>

        <AdvancedFilters onApplyFilters={handleApplyFilters} />
      </div>

      {/* Results */}
      {loading ? (
        <div className="flex justify-center py-20">
          <p className="text-muted-foreground">{t('common.loading')}</p>
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((listing: any) => (
            <ListingCard key={listing._id} listing={{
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
            }} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
            <Home className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="mb-1 text-lg font-semibold text-foreground">{t('listings.noResults')}</h3>
          <p className="text-muted-foreground">{t('listings.tryAdjusting')}</p>
        </div>
      )}
    </main>
  );
};

export default Listings;
