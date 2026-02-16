import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Star, MapPin, User, Calendar, Shield, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import { listingsAPI, bookingsAPI } from "@/services/api";
import { toast } from "sonner";
import ReviewsSection from "@/components/ReviewsSection";
import CheckoutFlow from "@/components/CheckoutFlow";
import ShareListing from "@/components/ShareListing";
import BackToTop from "@/components/BackToTop";
import LocationMap from "@/components/LocationMap";
import ImageGallery from "@/components/ImageGallery";
import SimilarListings from "@/components/SimilarListings";
import Breadcrumbs from "@/components/Breadcrumbs";
import OwnerBadges from "@/components/OwnerBadges";
import CancellationPolicy from "@/components/CancellationPolicy";
import PriceAlertButton from "@/components/PriceAlertButton";
import { ListingDetailSkeleton } from "@/components/LoadingSkeleton";
import { useRecentlyViewed } from "@/hooks/useRecentlyViewed";

const ListingDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToRecentlyViewed } = useRecentlyViewed();
  const [listing, setListing] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [showCheckout, setShowCheckout] = useState(false);

  useEffect(() => {
    fetchListing();
  }, [id]);

  const fetchListing = async () => {
    try {
      setLoading(true);
      const response = await listingsAPI.getById(id!);
      setListing(response.data);
      
      // Add to recently viewed
      addToRecentlyViewed({
        id: response.data._id,
        title: response.data.title,
        image: response.data.images?.[0] || '/placeholder.svg',
        price: response.data.price,
        location: response.data.location
      });
    } catch (error: any) {
      console.error('Error fetching listing:', error);
      toast.error(error.response?.data?.message || "Failed to fetch listing");
    } finally {
      setLoading(false);
    }
  };

  const handleReserve = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error("Please login to make a booking");
      navigate('/login');
      return;
    }

    if (!startDate || !endDate) {
      toast.error("Please select check-in and check-out dates");
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) {
      toast.error("Check-in date cannot be in the past");
      return;
    }

    if (end <= start) {
      toast.error("Check-out date must be after check-in date");
      return;
    }

    setShowCheckout(true);
  };

  const handleCheckoutSuccess = async () => {
    try {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      const totalPrice = listing.price * days;

      const bookingData = {
        listing: listing._id,
        startDate: startDate,
        endDate: endDate,
        totalPrice: totalPrice
      };

      await bookingsAPI.create(bookingData);
      navigate('/dashboard');
    } catch (error: any) {
      console.error('Error creating booking:', error);
      toast.error(error.response?.data?.message || "Failed to create booking");
    }
  };

  if (loading) {
    return <ListingDetailSkeleton />;
  }

  if (!listing) {
    return (
      <main className="container flex min-h-[60vh] flex-col items-center justify-center py-20">
        <h1 className="mb-4 text-2xl font-bold text-foreground">Listing Not Found</h1>
        <Link to="/listings">
          <Button variant="outline" className="gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to Listings
          </Button>
        </Link>
      </main>
    );
  }

  const images = listing.images || [];
  const mainImage = images[0] || '/placeholder.svg';

  // Calculate total price if dates are selected
  const calculateTotal = () => {
    if (!startDate || !endDate) return null;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    if (days <= 0) return null;
    return { days, total: listing.price * days };
  };

  const priceCalculation = calculateTotal();

  return (
    <main className="container py-8">
      <Breadcrumbs 
        items={[
          { label: 'Listings', href: '/listings' },
          { label: listing.type === 'house' ? 'Houses' : 'Vehicles', href: `/listings?type=${listing.type}` },
          { label: listing.title }
        ]}
      />
      
      <div className="flex items-center justify-between mb-6">
        <Link to="/listings" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Back to Listings
        </Link>
        <div className="flex gap-2">
          <PriceAlertButton 
            listingId={listing._id}
            currentPrice={listing.price}
            title={listing.title}
          />
          <ShareListing listingId={listing._id} title={listing.title} />
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left: Image + Details */}
        <div className="lg:col-span-2">
          <ImageGallery images={images} title={listing.title} />

          <div className="mt-6">
            <div className="flex flex-wrap items-start gap-3">
              <Badge variant="secondary" className="text-sm">
                {listing.type === "house" ? "🏠" : "🚗"} {listing.category}
              </Badge>
              {listing.available ? (
                <Badge className="bg-success text-success-foreground">Available</Badge>
              ) : (
                <Badge variant="destructive">Not Available</Badge>
              )}
            </div>

            <h1 className="mt-4 text-3xl font-bold text-foreground">{listing.title}</h1>

            <div className="mt-2 flex flex-wrap items-center gap-4 text-muted-foreground">
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" /> {listing.location}
              </span>
              <span className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-secondary text-secondary" />
                {listing.rating} ({listing.reviews} reviews)
              </span>
              <span className="flex items-center gap-1">
                <User className="h-4 w-4" /> Hosted by {listing.owner?.name || 'Owner'}
              </span>
            </div>

            {/* Owner Badges */}
            <div className="mt-4">
              <OwnerBadges 
                instantBook={true}
                responseRate={95}
                verified={true}
                superhost={listing.rating >= 4.5}
              />
            </div>

            <p className="mt-6 text-muted-foreground leading-relaxed">{listing.description}</p>

            <div className="mt-6">
              <h3 className="mb-3 font-semibold text-foreground">Features</h3>
              <div className="flex flex-wrap gap-2">
                {listing.features?.map((f: string) => (
                  <span
                    key={f}
                    className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-accent-foreground"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {f}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Booking Card */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-2xl border border-border bg-card p-6 shadow-elevated">
            <div className="mb-6 flex items-baseline gap-1">
              <span className="text-3xl font-bold text-primary">₹{listing.price}</span>
              <span className="text-muted-foreground">/ {listing.priceUnit}</span>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  <Calendar className="mr-1 inline h-4 w-4" />
                  Check-in
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  <Calendar className="mr-1 inline h-4 w-4" />
                  Check-out
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  min={startDate || new Date().toISOString().split('T')[0]}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground"
                />
              </div>

              {priceCalculation && (
                <div className="rounded-lg bg-accent/50 p-3 space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>₹{listing.price} × {priceCalculation.days} {listing.priceUnit}s</span>
                    <span>₹{priceCalculation.total}</span>
                  </div>
                  <div className="flex justify-between font-semibold border-t border-border pt-2">
                    <span>Total</span>
                    <span>₹{priceCalculation.total}</span>
                  </div>
                </div>
              )}

              <Button 
                className="w-full" 
                size="lg" 
                disabled={!listing.available || bookingLoading}
                onClick={handleReserve}
              >
                {bookingLoading ? "Processing..." : listing.available ? "Reserve Now" : "Not Available"}
              </Button>

              <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                <Shield className="h-3.5 w-3.5" />
                Secure booking · Free cancellation
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-6">Reviews & Ratings</h2>
        <ReviewsSection listingId={listing._id} />
      </div>

      {/* Location Map */}
      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-6">Location & Directions</h2>
        <LocationMap location={listing.location} title={listing.title} />
      </div>

      {/* Cancellation Policy */}
      <div className="mt-12">
        <CancellationPolicy />
      </div>

      {/* Similar Listings */}
      <SimilarListings 
        currentListingId={listing._id}
        type={listing.type}
        category={listing.category}
        priceRange={listing.price}
      />

      {/* Checkout Flow */}
      {priceCalculation && (
        <CheckoutFlow
          open={showCheckout}
          onClose={() => setShowCheckout(false)}
          onSuccess={handleCheckoutSuccess}
          listing={listing}
          startDate={startDate}
          endDate={endDate}
          totalAmount={priceCalculation.total}
          days={priceCalculation.days}
        />
      )}

      <BackToTop />
    </main>
  );
};

export default ListingDetail;
