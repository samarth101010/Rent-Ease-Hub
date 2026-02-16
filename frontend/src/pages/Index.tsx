import { Home, Car, Shield, CreditCard, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import SearchBar from "@/components/SearchBar";
import ListingCard from "@/components/ListingCard";
import Testimonials from "@/components/Testimonials";
import FAQ from "@/components/FAQ";
import BackToTop from "@/components/BackToTop";
import TrustBadges from "@/components/TrustBadges";
import LiveChat from "@/components/LiveChat";
import RecentlyViewed from "@/components/RecentlyViewed";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { ListingCardSkeleton } from "@/components/LoadingSkeleton";
import { listingsAPI } from "@/services/api";
import heroImage from "@/assets/hero-house.jpg";
import { useTranslation } from 'react-i18next';

const Index = () => {
  const { t } = useTranslation();
  const [featuredListings, setFeaturedListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        setLoading(true);
        const response = await listingsAPI.getAll();
        // Handle both old format (array) and new format (object with listings array)
        const listingsData = Array.isArray(response.data) 
          ? response.data 
          : response.data.listings || [];
        const featured = listingsData.filter((l: any) => l.available).slice(0, 4);
        setFeaturedListings(featured);
      } catch (error) {
        console.error('Error fetching featured listings:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <main>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="Luxury property"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/80 via-foreground/50 to-transparent" />
        </div>

        <div className="container relative z-10 flex min-h-[600px] flex-col items-start justify-center py-20">
          <div className="max-w-xl animate-fade-in">
            <h1 className="mb-4 text-4xl font-extrabold leading-tight text-primary-foreground sm:text-5xl lg:text-6xl">
              {t('home.hero.title')}
              <span className="block text-secondary">{t('home.hero.subtitle')}</span>
            </h1>
            <p className="mb-8 text-lg text-primary-foreground/80">
              {t('home.hero.description')}
            </p>
          </div>
          <div className="w-full animate-slide-up" style={{ animationDelay: "0.2s" }}>
            <SearchBar />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container py-16">
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            to="/listings?type=house"
            className="group relative flex items-center gap-4 overflow-hidden rounded-2xl bg-primary p-6 transition-all hover:shadow-elevated"
          >
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary-foreground/20">
              <Home className="h-7 w-7 text-primary-foreground" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-primary-foreground">{t('home.categories.houses')}</h3>
              <p className="text-sm text-primary-foreground/70">
                Apartments, villas, cabins & more
              </p>
            </div>
            <ArrowRight className="ml-auto h-5 w-5 text-primary-foreground/60 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            to="/listings?type=vehicle"
            className="group relative flex items-center gap-4 overflow-hidden rounded-2xl bg-foreground p-6 transition-all hover:shadow-elevated"
          >
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary-foreground/20">
              <Car className="h-7 w-7 text-primary-foreground" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-primary-foreground">{t('home.categories.vehicles')}</h3>
              <p className="text-sm text-primary-foreground/70">
                Cars, SUVs, sports & electric
              </p>
            </div>
            <ArrowRight className="ml-auto h-5 w-5 text-primary-foreground/60 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      {/* Featured Listings */}
      <section className="container pb-16">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              {t('listings.featured')} Rentals
            </h2>
            <p className="mt-1 text-muted-foreground">
              Hand-picked properties and vehicles for you
            </p>
          </div>
          <Link to="/listings">
            <Button variant="outline" className="gap-2">
              {t('home.categories.viewAll')} <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {loading ? (
            <>
              {[1, 2, 3, 4].map((i) => (
                <ListingCardSkeleton key={i} />
              ))}
            </>
          ) : (
            featuredListings.map((listing: any) => (
              <ListingCard key={listing._id} listing={{
                id: listing._id,
                title: listing.title,
                type: listing.type,
                category: listing.category,
                price: listing.price,
                priceUnit: listing.priceUnit,
                location: listing.location,
                image: listing.images?.[0] || '/placeholder.svg',
                rating: listing.rating,
                reviews: listing.reviews,
                features: listing.features,
                available: listing.available,
                owner: listing.owner?.name || 'Owner',
                description: listing.description
              }} />
            ))
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-t border-border bg-muted/50 py-16">
        <div className="container">
          <h2 className="mb-10 text-center text-2xl font-bold text-foreground sm:text-3xl">
            {t('home.howItWorks')}
          </h2>
          <div className="grid gap-8 sm:grid-cols-3">
            {[
              {
                icon: Home,
                title: t('home.browseListings'),
                desc: t('home.browseDesc'),
              },
              {
                icon: Shield,
                title: t('home.bookSecurely'),
                desc: t('home.bookDesc'),
              },
              {
                icon: CreditCard,
                title: t('home.enjoyRental'),
                desc: t('home.enjoyDesc'),
              },
            ].map((step, i) => (
              <div
                key={step.title}
                className="flex flex-col items-center text-center"
              >
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent">
                  <step.icon className="h-8 w-8 text-accent-foreground" />
                </div>
                <div className="mb-2 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  {i + 1}
                </div>
                <h3 className="mb-2 text-lg font-semibold text-foreground">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <Testimonials />

      {/* Trust Badges */}
      <TrustBadges />

      {/* Recently Viewed */}
      <RecentlyViewed />

      {/* FAQ */}
      <FAQ />

      {/* Live Chat */}
      <LiveChat />

      {/* Back to Top */}
      <BackToTop />
    </main>
  );
};

export default Index;
