import { Badge } from '@/components/ui/badge';
import { Zap, MessageCircle, Award, Shield } from 'lucide-react';

interface OwnerBadgesProps {
  instantBook?: boolean;
  responseRate?: number;
  superhost?: boolean;
  verified?: boolean;
}

const OwnerBadges = ({ 
  instantBook = false, 
  responseRate = 0, 
  superhost = false,
  verified = true 
}: OwnerBadgesProps) => {
  return (
    <div className="flex flex-wrap gap-2">
      {verified && (
        <Badge variant="secondary" className="gap-1 bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
          <Shield className="h-3 w-3" />
          Verified Owner
        </Badge>
      )}
      
      {instantBook && (
        <Badge variant="secondary" className="gap-1 bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
          <Zap className="h-3 w-3" />
          Instant Book
        </Badge>
      )}
      
      {responseRate >= 90 && (
        <Badge variant="secondary" className="gap-1 bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300">
          <MessageCircle className="h-3 w-3" />
          {responseRate}% Response Rate
        </Badge>
      )}
      
      {superhost && (
        <Badge variant="secondary" className="gap-1 bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300">
          <Award className="h-3 w-3" />
          Superhost
        </Badge>
      )}
    </div>
  );
};

export default OwnerBadges;
