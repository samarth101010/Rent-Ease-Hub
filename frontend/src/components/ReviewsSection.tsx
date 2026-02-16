import { useState, useEffect } from 'react';
import { Star, ThumbsUp, MessageSquare } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';

interface ReviewsSectionProps {
  listingId: string;
  canReview?: boolean;
  bookingId?: string;
}

const ReviewsSection = ({ listingId, canReview = false, bookingId }: ReviewsSectionProps) => {
  const { isAuthenticated, user } = useAuth();
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [userHasBooked, setUserHasBooked] = useState(false);
  const [bookingIdForReview, setBookingIdForReview] = useState(bookingId || '');

  useEffect(() => {
    fetchReviews();
    if (isAuthenticated) {
      checkUserBooking();
    }
  }, [listingId, isAuthenticated]);

  const checkUserBooking = async () => {
    try {
      const { bookingsAPI } = await import('@/services/api');
      const response = await bookingsAPI.getMyBookings();
      const userBooking = response.data.find((booking: any) => 
        booking.listing._id === listingId && 
        (booking.status === 'confirmed' || booking.status === 'completed')
      );
      
      if (userBooking) {
        setUserHasBooked(true);
        // Store booking ID for review submission
        if (canReview) {
          // Use the provided bookingId if available, otherwise use the found booking
          setBookingIdForReview(bookingId || userBooking._id);
        } else {
          setBookingIdForReview(userBooking._id);
        }
      }
    } catch (error) {
      console.log('Failed to check booking status:', error);
    }
  };

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const { reviewsAPI } = await import('@/services/api');
      const response = await reviewsAPI.getByListing(listingId);
      setReviews(response.data);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async () => {
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }
    if (!comment.trim()) {
      toast.error('Please write a review');
      return;
    }

    setSubmitting(true);
    try {
      const { reviewsAPI } = await import('@/services/api');
      await reviewsAPI.create({
        listing: listingId,
        booking: bookingIdForReview,
        rating,
        comment
      });
      toast.success('Review submitted successfully!');
      setShowReviewForm(false);
      setRating(0);
      setComment('');
      fetchReviews();
    } catch (error: any) {
      console.error('Review submission error:', error);
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const calculateRatingDistribution = () => {
    if (reviews.length === 0) return { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(review => {
      distribution[review.rating as keyof typeof distribution]++;
    });
    
    return distribution;
  };

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : '0.0';

  const distribution = calculateRatingDistribution();

  return (
    <div className="space-y-6">
      {/* Rating Summary */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Overall Rating */}
            <div className="text-center border-r border-border pr-8">
              <div className="text-6xl font-bold mb-2 text-primary">{avgRating}</div>
              <div className="flex justify-center mb-3">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-6 w-6 ${
                      star <= Math.round(parseFloat(avgRating))
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <p className="text-base font-medium text-foreground mb-1">
                {reviews.length} {reviews.length === 1 ? 'Review' : 'Reviews'}
              </p>
              <p className="text-sm text-muted-foreground">
                {reviews.length > 0 ? 'Verified bookings' : 'No reviews yet'}
              </p>
            </div>

            {/* Rating Distribution */}
            <div className="space-y-3">
              {[5, 4, 3, 2, 1].map((stars) => {
                const count = distribution[stars as keyof typeof distribution];
                const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                return (
                  <div key={stars} className="flex items-center gap-3">
                    <div className="flex items-center gap-1 w-16">
                      <span className="text-sm font-medium">{stars}</span>
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    </div>
                    <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                      {percentage > 0 && (
                        <div 
                          className="h-full bg-orange-500 rounded-full transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        />
                      )}
                    </div>
                    <span className="text-sm text-muted-foreground w-12 text-right">
                      {count} ({Math.round(percentage)}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Write Review Button */}
      {isAuthenticated && userHasBooked && !showReviewForm && (
        <Button onClick={() => setShowReviewForm(true)} className="w-full">
          <MessageSquare className="h-4 w-4 mr-2" />
          Write a Review
        </Button>
      )}

      {isAuthenticated && !userHasBooked && (
        <Card>
          <CardContent className="py-8 text-center">
            <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
            <p className="text-muted-foreground">
              You need to complete a booking to leave a review
            </p>
          </CardContent>
        </Card>
      )}

      {/* Review Form */}
      {showReviewForm && (
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Your Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-8 w-8 ${
                        star <= (hoverRating || rating)
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Your Review</label>
              <Textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with this listing..."
                rows={4}
              />
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setShowReviewForm(false);
                  setRating(0);
                  setComment('');
                }}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmitReview}
                disabled={submitting}
                className="flex-1"
              >
                {submitting ? 'Submitting...' : 'Submit Review'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        {loading ? (
          <p className="text-center text-muted-foreground py-8">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-muted-foreground">No reviews yet. Be the first to review!</p>
            </CardContent>
          </Card>
        ) : (
          reviews.map((review) => (
            <Card key={review._id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={review.user?.avatar} />
                    <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                      {review.user?.name?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-semibold text-base">{review.user?.name}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <div className="flex">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`h-4 w-4 ${
                                  star <= review.rating
                                    ? 'fill-yellow-400 text-yellow-400'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {new Date(review.createdAt).toLocaleDateString('en-US', { 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric' 
                            })}
                          </span>
                        </div>
                      </div>
                      <div className="bg-success/10 text-success text-xs font-medium px-2 py-1 rounded">
                        ✓ Verified Booking
                      </div>
                    </div>
                    
                    <p className="text-foreground mt-3 leading-relaxed">{review.comment}</p>
                    
                    {review.images && review.images.length > 0 && (
                      <div className="flex gap-2 mt-4">
                        {review.images.map((img: string, idx: number) => (
                          <img
                            key={idx}
                            src={img}
                            alt={`Review ${idx + 1}`}
                            className="w-24 h-24 object-cover rounded-lg border border-border hover:scale-105 transition-transform cursor-pointer"
                          />
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
                      <button className="flex items-center gap-1 hover:text-primary transition-colors">
                        <ThumbsUp className="h-4 w-4" />
                        <span>Helpful</span>
                      </button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default ReviewsSection;
