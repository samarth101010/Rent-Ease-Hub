import { Info, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';

const CancellationPolicy = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Info className="h-5 w-5 text-primary" />
          Cancellation Policy
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Free cancellation available up to 48 hours before check-in
          </AlertDescription>
        </Alert>

        <div className="space-y-3">
          <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-950 rounded-lg">
            <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm text-green-900 dark:text-green-100">
                Full Refund
              </p>
              <p className="text-xs text-green-700 dark:text-green-300">
                Cancel more than 48 hours before check-in for 100% refund
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-orange-50 dark:bg-orange-950 rounded-lg">
            <AlertCircle className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm text-orange-900 dark:text-orange-100">
                50% Refund
              </p>
              <p className="text-xs text-orange-700 dark:text-orange-300">
                Cancel 24-48 hours before check-in for 50% refund
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-red-50 dark:bg-red-950 rounded-lg">
            <XCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm text-red-900 dark:text-red-100">
                No Refund
              </p>
              <p className="text-xs text-red-700 dark:text-red-300">
                Cancel less than 24 hours before check-in - no refund
              </p>
            </div>
          </div>
        </div>

        <div className="text-xs text-muted-foreground pt-3 border-t border-border">
          <p>• Refunds are processed within 5-7 business days</p>
          <p>• Service fees are non-refundable</p>
          <p>• Contact support for special circumstances</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default CancellationPolicy;
