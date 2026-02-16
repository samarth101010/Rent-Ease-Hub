import { Printer, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PrintBookingProps {
  booking: any;
}

const PrintBooking = ({ booking }: PrintBookingProps) => {
  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    // Create printable content
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Booking Confirmation - ${booking._id}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; }
          .header { text-align: center; margin-bottom: 30px; }
          .logo { font-size: 24px; font-weight: bold; color: #0ea5e9; }
          .booking-details { margin: 20px 0; }
          .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
          .label { font-weight: bold; }
          .total { font-size: 20px; font-weight: bold; color: #0ea5e9; margin-top: 20px; }
          .footer { margin-top: 40px; text-align: center; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">RentEase</div>
          <h2>Booking Confirmation</h2>
          <p>Booking ID: ${booking._id}</p>
        </div>
        
        <div class="booking-details">
          <div class="detail-row">
            <span class="label">Property:</span>
            <span>${booking.listing?.title || 'N/A'}</span>
          </div>
          <div class="detail-row">
            <span class="label">Location:</span>
            <span>${booking.listing?.location || 'N/A'}</span>
          </div>
          <div class="detail-row">
            <span class="label">Check-in:</span>
            <span>${new Date(booking.startDate).toLocaleDateString()}</span>
          </div>
          <div class="detail-row">
            <span class="label">Check-out:</span>
            <span>${new Date(booking.endDate).toLocaleDateString()}</span>
          </div>
          <div class="detail-row">
            <span class="label">Status:</span>
            <span>${booking.status}</span>
          </div>
          <div class="detail-row">
            <span class="label">Payment Status:</span>
            <span>${booking.paymentStatus}</span>
          </div>
          <div class="total">
            Total Amount: ₹${booking.totalPrice?.toLocaleString()}
          </div>
        </div>
        
        <div class="footer">
          <p>Thank you for choosing RentEase!</p>
          <p>For support, contact: support@rentease.com | +91 98765 43210</p>
          <p>© 2024 RentEase. All rights reserved.</p>
        </div>
      </body>
      </html>
    `;

    // Create blob and download
    const blob = new Blob([printContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `booking-${booking._id}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex gap-2">
      <Button variant="outline" size="sm" onClick={handlePrint} className="gap-2">
        <Printer className="h-4 w-4" />
        Print
      </Button>
      <Button variant="outline" size="sm" onClick={handleDownloadPDF} className="gap-2">
        <Download className="h-4 w-4" />
        Download
      </Button>
    </div>
  );
};

export default PrintBooking;
