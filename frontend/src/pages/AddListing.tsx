import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { listingsAPI } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { X, Upload, Image as ImageIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const AddListing = () => {
  const { t } = useTranslation();
  const { isOwner } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [currentImageUrl, setCurrentImageUrl] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'house',
    category: '',
    price: '',
    priceUnit: 'night',
    location: '',
    features: ''
  });

  if (!isOwner) {
    navigate('/');
    return null;
  }

  const handleAddImageUrl = () => {
    if (currentImageUrl.trim()) {
      setImageUrls([...imageUrls, currentImageUrl.trim()]);
      setCurrentImageUrl('');
    }
  };

  const handleRemoveImage = (index: number) => {
    setImageUrls(imageUrls.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (imageUrls.length === 0) {
      toast.error('Please add at least one image URL');
      return;
    }

    if (!formData.category) {
      toast.error('Please select a category');
      return;
    }

    setLoading(true);

    try {
      const data = {
        ...formData,
        price: Number(formData.price),
        features: formData.features.split(',').map(f => f.trim()).filter(f => f),
        images: imageUrls
      };
      
      console.log('Creating listing with data:', data);
      const response = await listingsAPI.create(data);
      console.log('Full response:', response);
      console.log('Response data:', response.data);
      console.log('Listing ID:', response.data._id);
      
      if (response.data && response.data._id) {
        toast.success(t('addListing.success'));
        
        // Wait a bit before redirecting to show the success message
        setTimeout(() => {
          navigate('/dashboard');
        }, 1500);
      } else {
        toast.error('Listing created but no ID returned. Please check admin dashboard.');
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      }
    } catch (error: any) {
      console.error('Error creating listing:', error);
      console.error('Error response:', error.response);
      console.error('Error message:', error.message);
      toast.error(error.response?.data?.message || error.message || 'Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">{t('addListing.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="title">{t('addListing.listingTitle')} *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Luxury Apartment in Mumbai"
                required
              />
            </div>

            <div>
              <Label htmlFor="description">{t('addListing.description')} *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder={
                  formData.type === 'house'
                    ? "Describe your property: location highlights, amenities, nearby attractions, room details, etc."
                    : "Describe your vehicle: model year, condition, mileage, special features, insurance details, etc."
                }
                required
                rows={4}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="type">{t('addListing.type')} *</Label>
                <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value, category: '' })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="house">🏠 House/Property</SelectItem>
                    <SelectItem value="vehicle">🚗 Vehicle</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="category">{t('addListing.category')} *</Label>
                <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('addListing.selectCategory')} />
                  </SelectTrigger>
                  <SelectContent>
                    {formData.type === 'house' ? (
                      <>
                        <SelectItem value="Apartment">Apartment</SelectItem>
                        <SelectItem value="Villa">Villa</SelectItem>
                        <SelectItem value="Cottage">Cottage</SelectItem>
                        <SelectItem value="Penthouse">Penthouse</SelectItem>
                        <SelectItem value="Studio">Studio</SelectItem>
                        <SelectItem value="Haveli">Haveli</SelectItem>
                        <SelectItem value="Houseboat">Houseboat</SelectItem>
                      </>
                    ) : (
                      <>
                        <SelectItem value="SUV">SUV</SelectItem>
                        <SelectItem value="Sedan">Sedan</SelectItem>
                        <SelectItem value="Hatchback">Hatchback</SelectItem>
                        <SelectItem value="MUV">MUV</SelectItem>
                        <SelectItem value="Electric">Electric</SelectItem>
                        <SelectItem value="Luxury">Luxury</SelectItem>
                        <SelectItem value="Motorcycle">Motorcycle</SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="price">{t('addListing.price')} (₹) *</Label>
                <Input
                  id="price"
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="5000"
                  required
                />
              </div>

              <div>
                <Label htmlFor="priceUnit">{t('addListing.priceUnit')} *</Label>
                <Select value={formData.priceUnit} onValueChange={(value) => setFormData({ ...formData, priceUnit: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {formData.type === 'house' ? (
                      <>
                        <SelectItem value="night">Per Night</SelectItem>
                        <SelectItem value="day">Per Day</SelectItem>
                        <SelectItem value="month">Per Month</SelectItem>
                      </>
                    ) : (
                      <>
                        <SelectItem value="day">Per Day</SelectItem>
                        <SelectItem value="hour">Per Hour</SelectItem>
                        <SelectItem value="month">Per Month</SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="location">{t('addListing.location')} *</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder={
                  formData.type === 'house'
                    ? "e.g., Bandra West, Mumbai, Maharashtra"
                    : "e.g., Delhi NCR or Bangalore, Karnataka"
                }
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                {formData.type === 'house' 
                  ? 'Include area/neighborhood, city, and state' 
                  : 'City or region where vehicle is available'}
              </p>
            </div>

            <div>
              <Label htmlFor="features">
                {t('addListing.features')} (comma-separated)
              </Label>
              <Input
                id="features"
                value={formData.features}
                onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                placeholder={
                  formData.type === 'house' 
                    ? "e.g., 3 BHK, WiFi, Parking, Pool, AC, Garden" 
                    : "e.g., Automatic, GPS, AC, 5 Seats, Bluetooth, Sunroof"
                }
              />
              <p className="text-xs text-muted-foreground mt-1">
                {formData.type === 'house' 
                  ? 'Example: 2 BHK, Sea View, WiFi, Parking, AC, Modular Kitchen' 
                  : 'Example: Manual, 4WD, GPS, Bluetooth, 4 Seats, Diesel'}
              </p>
            </div>

            {/* Image URLs Section */}
            <div className="space-y-3">
              <Label>{t('addListing.images')} * ({t('addListing.imageUrl')})</Label>
              <div className="flex gap-2">
                <Input
                  value={currentImageUrl}
                  onChange={(e) => setCurrentImageUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg or https://images.unsplash.com/..."
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddImageUrl())}
                />
                <Button type="button" onClick={handleAddImageUrl} variant="outline">
                  <Upload className="h-4 w-4 mr-2" />
                  {t('addListing.addImage')}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Use image URLs from Unsplash, Imgur, or any direct image link
              </p>

              {/* Image Preview */}
              {imageUrls.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4">
                  {imageUrls.map((url, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={url}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg border"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/placeholder.svg';
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(index)}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-4 w-4" />
                      </button>
                      <div className="absolute bottom-1 left-1 bg-black/50 text-white text-xs px-2 py-1 rounded">
                        Image {index + 1}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {imageUrls.length === 0 && (
                <div className="border-2 border-dashed rounded-lg p-8 text-center text-muted-foreground">
                  <ImageIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No images added yet</p>
                  <p className="text-xs">Add at least one image URL above</p>
                </div>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={loading || imageUrls.length === 0}>
              {loading ? t('addListing.submitting') : t('addListing.submit')}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AddListing;
