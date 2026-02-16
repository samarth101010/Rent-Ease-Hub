import { Shield, CheckCircle, Lock, Award, Clock, HeadphonesIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const TrustBadges = () => {
  const badges = [
    {
      icon: Shield,
      title: 'Verified Owners',
      description: 'All property owners are verified',
      color: 'text-blue-500'
    },
    {
      icon: Lock,
      title: 'Secure Payments',
      description: '256-bit SSL encryption',
      color: 'text-green-500'
    },
    {
      icon: CheckCircle,
      title: 'Quality Assured',
      description: 'Inspected properties',
      color: 'text-purple-500'
    },
    {
      icon: Award,
      title: 'Best Price',
      description: 'Guaranteed lowest rates',
      color: 'text-orange-500'
    },
    {
      icon: Clock,
      title: 'Instant Booking',
      description: 'Book in under 2 minutes',
      color: 'text-pink-500'
    },
    {
      icon: HeadphonesIcon,
      title: '24/7 Support',
      description: 'Always here to help',
      color: 'text-teal-500'
    }
  ];

  return (
    <section className="py-12 bg-gradient-to-b from-muted/30 to-background">
      <div className="container">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold mb-2">Why Choose RentEase?</h2>
          <p className="text-muted-foreground">Your trust and safety is our priority</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {badges.map((badge, index) => (
            <Card key={index} className="border-2 hover:border-primary/50 transition-all hover:shadow-lg">
              <CardContent className="pt-6 text-center">
                <div className={`inline-flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4 ${badge.color}`}>
                  <badge.icon className="h-8 w-8" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{badge.title}</h3>
                <p className="text-sm text-muted-foreground">{badge.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustBadges;
