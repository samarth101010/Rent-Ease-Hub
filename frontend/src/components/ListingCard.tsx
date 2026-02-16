import { Link } from "react-router-dom";
import { Star, MapPin, ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Listing } from "@/data/listings";
import { useState, useEffect } from "react";
import { favoritesAPI } from "@/services/api";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

interface ListingCardProps {
  listing: Listing;
}

const ListingCard = ({ listing }: ListingCardProps) => {
  const { isAuthenticated } = useAuth();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const images = Array.isArray(listing.image) ? listing.image : [listing.image];
  const hasMultipleImages = images.length > 1;

  useEffect(() => {
    if (isAuthenticated) {
      checkFavoriteStatus();
    }
  }, [listing.id, isAuthenticated]);

  const checkFavoriteStatus = async () => {
    try {
      const response = await favoritesAPI.check(listing.id);
      setIsFavorite(response.data.isFavorite);
    } catch (error) {
      // Silently fail - user might not be authenticated
      console.log('Failed to check favorite status:', error);
    }
  };

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      toast.error("Please login to add favorites");
      return;
    }

    setFavoriteLoading(true);
    try {
      if (isFavorite) {
        await favoritesAPI.remove(listing.id);
        setIsFavorite(false);
        toast.success("Removed from favorites");
      } else {
        await favoritesAPI.add(listing.id);
        setIsFavorite(true);
        toast.success("Added to favorites");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update favorites");
    } finally {
      setFavoriteLoading(false);
    }
  };

  const nextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <Link
      to={`/listing/${listing.id}`}
      className="group block overflow-hidden rounded-xl bg-card shadow-card transition-all duration-300 hover:shadow-card-hover hover:-translate-y-1"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={images[currentImageIndex]}
          alt={listing.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        
        {/* Image Navigation Arrows */}
        {hasMultipleImages && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-1.5 opacity-0 transition-opacity hover:bg-white group-hover:opacity-100"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-4 w-4 text-gray-800" />
            </button>
            <button
              onClick={nextImage}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-1.5 opacity-0 transition-opacity hover:bg-white group-hover:opacity-100"
              aria-label="Next image"
            >
              <ChevronRight className="h-4 w-4 text-gray-800" />
            </button>
            
            {/* Image Indicators */}
            <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1">
              {images.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1.5 w-1.5 rounded-full transition-all ${
                    idx === currentImageIndex ? "bg-white w-4" : "bg-white/50"
                  }`}
                />
              ))}
            </div>
          </>
        )}
        
        <div className="absolute left-3 top-3 flex gap-2">
          <Badge variant="secondary" className="bg-card/90 text-foreground backdrop-blur-sm">
            {listing.type === "house" ? "🏠" : "🚗"} {listing.category}
          </Badge>
        </div>
        
        {/* Favorite Heart Icon */}
        <button
          onClick={toggleFavorite}
          disabled={favoriteLoading}
          className="absolute right-3 top-3 rounded-full bg-white/90 p-2 transition-all hover:bg-white hover:scale-110 disabled:opacity-50"
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          <Heart
            className={`h-5 w-5 transition-colors ${
              isFavorite ? "fill-red-500 text-red-500" : "text-gray-700"
            }`}
          />
        </button>
        
        {!listing.available && (
          <div className="absolute inset-0 flex items-center justify-center bg-foreground/50 backdrop-blur-sm">
            <Badge variant="destructive" className="text-sm">Not Available</Badge>
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="mb-2 flex items-start justify-between">
          <h3 className="text-base font-semibold text-foreground line-clamp-1">
            {listing.title}
          </h3>
          <div className="flex items-center gap-1 shrink-0 ml-2">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-medium text-foreground">
              {listing.rating > 0 ? listing.rating.toFixed(1) : '0.0'}
            </span>
            <span className="text-xs text-muted-foreground">
              ({listing.reviews || 0})
            </span>
          </div>
        </div>

        <div className="mb-3 flex items-center gap-1 text-muted-foreground">
          <MapPin className="h-3.5 w-3.5" />
          <span className="text-sm">{listing.location}</span>
        </div>

        <div className="mb-3 flex flex-wrap gap-1.5">
          {listing.features.slice(0, 3).map((f) => (
            <span
              key={f}
              className="rounded-md bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground"
            >
              {f}
            </span>
          ))}
        </div>

        <div className="flex items-baseline gap-1 border-t border-border pt-3">
          <span className="text-lg font-bold text-primary">₹{listing.price}</span>
          <span className="text-sm text-muted-foreground">/ {listing.priceUnit}</span>
        </div>
      </div>
    </Link>
  );
};

export default ListingCard;
