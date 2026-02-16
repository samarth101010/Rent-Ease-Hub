import { MapPin, ExternalLink, Navigation, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface LocationMapProps {
  location: string;
  title: string;
}

const LocationMap = ({ location, title }: LocationMapProps) => {
  // Generate Google Maps embed URL
  const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
  const mapEmbedUrl = `https://www.google.com/maps/embed/v1/place?key=${googleMapsApiKey}&q=${encodeURIComponent(location)}&zoom=15`;
  
  // Generate Google Maps link for opening in new tab
  const mapLinkUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;

  // Generate directions URL
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(location)}`;

  // Generate Street View URL
  const streetViewUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${encodeURIComponent(location)}`;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-primary/5 to-primary/10">
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-primary" />
          Location & Directions
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {/* Location Info Bar */}
        <div className="p-4 bg-accent/50 border-b border-border">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <MapPin className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-base">{title}</p>
              <p className="text-sm text-muted-foreground mt-1">{location}</p>
              <div className="flex gap-2 mt-2">
                <Badge variant="secondary" className="text-xs">
                  <Clock className="h-3 w-3 mr-1" />
                  Available 24/7
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Map Embed */}
        <div className="relative w-full h-80 bg-muted">
          <iframe
            width="100%"
            height="100%"
            style={{ border: 0 }}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            src={mapEmbedUrl}
            title={`Map of ${location}`}
            className="w-full h-full"
          />
          
          {/* Map Overlay Badge */}
          <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm rounded-lg shadow-lg px-3 py-2 flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs font-medium">Live Location</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="default"
              size="sm"
              className="gap-2"
              onClick={() => window.open(directionsUrl, '_blank')}
            >
              <Navigation className="h-4 w-4" />
              Get Directions
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => window.open(mapLinkUrl, '_blank')}
            >
              <ExternalLink className="h-4 w-4" />
              Open in Maps
            </Button>
          </div>

          <Button
            variant="outline"
            size="sm"
            className="w-full gap-2"
            onClick={() => window.open(streetViewUrl, '_blank')}
          >
            <MapPin className="h-4 w-4" />
            View Street View
          </Button>

          {/* Info Text */}
          <div className="text-xs text-center text-muted-foreground pt-2 border-t border-border">
            <p>📍 Explore nearby restaurants, shops, and attractions</p>
            <p className="mt-1">🚗 Get real-time traffic updates and best routes</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default LocationMap;
