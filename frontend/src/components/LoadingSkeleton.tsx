import { Card, CardContent } from '@/components/ui/card';

export const ListingCardSkeleton = () => (
  <Card className="overflow-hidden animate-pulse">
    <div className="aspect-[4/3] bg-muted" />
    <CardContent className="p-4">
      <div className="h-4 bg-muted rounded w-3/4 mb-2" />
      <div className="h-3 bg-muted rounded w-1/2 mb-3" />
      <div className="flex gap-2 mb-3">
        <div className="h-6 bg-muted rounded w-16" />
        <div className="h-6 bg-muted rounded w-16" />
      </div>
      <div className="h-5 bg-muted rounded w-24" />
    </CardContent>
  </Card>
);

export const ListingDetailSkeleton = () => (
  <div className="container py-8 animate-pulse">
    <div className="h-6 bg-muted rounded w-32 mb-6" />
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <div className="aspect-[16/9] bg-muted rounded-2xl mb-4" />
        <div className="grid grid-cols-4 gap-2 mb-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-square bg-muted rounded-lg" />
          ))}
        </div>
        <div className="space-y-3">
          <div className="h-8 bg-muted rounded w-3/4" />
          <div className="h-4 bg-muted rounded w-1/2" />
          <div className="h-20 bg-muted rounded" />
        </div>
      </div>
      <div className="lg:col-span-1">
        <div className="h-64 bg-muted rounded-2xl" />
      </div>
    </div>
  </div>
);

export const DashboardSkeleton = () => (
  <div className="container py-8 animate-pulse">
    <div className="h-8 bg-muted rounded w-48 mb-8" />
    <div className="grid gap-6 md:grid-cols-4 mb-8">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="h-32 bg-muted rounded-xl" />
      ))}
    </div>
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-48 bg-muted rounded-xl" />
      ))}
    </div>
  </div>
);
