import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface InvoiceData {
  bookingId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  listingTitle: string;
  listingLocation: string;
  checkIn: string;
  checkOut: string;
  days: number;
  pricePerDay: number;
  subtotal: number;
  serviceFee: number;
  gst: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  bookingDate: string;
}

export const generateInvoice = (data: InvoiceData) => {
  const doc = new jsPDF();
  
  // Colors
  const primaryColor: [number, number, number] = [102, 126, 234]; // #667eea
  const darkColor: [number, number, number] = [51, 51, 51];
  const lightGray: [number, number, number] = [240, 240, 240];
  
  // Header with logo and company info
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, 210, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.text('RentEase', 20, 25);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Your Trusted Rental Platform', 20, 32);
  
  // Invoice title
  doc.setTextColor(...darkColor);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('INVOICE', 150, 25);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Invoice #: ${data.bookingId.slice(-8).toUpperCase()}`, 150, 32);
  doc.text(`Date: ${new Date(data.bookingDate).toLocaleDateString()}`, 150, 37);
  
  // Customer details
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Bill To:', 20, 55);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(data.customerName, 20, 62);
  doc.text(data.customerEmail, 20, 68);
  doc.text(data.customerPhone, 20, 74);
  
  // Booking details
  doc.setFont('helvetica', 'bold');
  doc.text('Booking Details:', 120, 55);
  
  doc.setFont('helvetica', 'normal');
  doc.text(`Check-in: ${new Date(data.checkIn).toLocaleDateString()}`, 120, 62);
  doc.text(`Check-out: ${new Date(data.checkOut).toLocaleDateString()}`, 120, 68);
  doc.text(`Duration: ${data.days} day${data.days > 1 ? 's' : ''}`, 120, 74);
  
  // Listing details box
  doc.setFillColor(...lightGray);
  doc.roundedRect(20, 85, 170, 20, 3, 3, 'F');
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Property:', 25, 93);
  doc.setFont('helvetica', 'normal');
  doc.text(data.listingTitle, 25, 99);
  
  doc.setFont('helvetica', 'bold');
  doc.text('Location:', 120, 93);
  doc.setFont('helvetica', 'normal');
  doc.text(data.listingLocation, 120, 99);
  
  // Items table
  autoTable(doc, {
    startY: 115,
    head: [['Description', 'Quantity', 'Rate', 'Amount']],
    body: [
      [data.listingTitle, `${data.days} day${data.days > 1 ? 's' : ''}`, `₹${data.pricePerDay}`, `₹${data.subtotal}`],
      ['Service Fee (5%)', '', '', `₹${data.serviceFee}`],
      ['GST (18%)', '', '', `₹${data.gst}`],
    ],
    theme: 'striped',
    headStyles: {
      fillColor: primaryColor,
      fontSize: 11,
      fontStyle: 'bold'
    },
    styles: {
      fontSize: 10,
    },
    columnStyles: {
      0: { cellWidth: 80 },
      1: { cellWidth: 30, halign: 'center' },
      2: { cellWidth: 40, halign: 'right' },
      3: { cellWidth: 40, halign: 'right' }
    }
  });
  
  // Total
  const finalY = (doc as any).lastAutoTable.finalY || 160;
  
  doc.setFillColor(...primaryColor);
  doc.rect(130, finalY + 5, 60, 12, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL:', 135, finalY + 13);
  doc.text(`₹${data.total}`, 180, finalY + 13, { align: 'right' });
  
  // Payment info
  doc.setTextColor(...darkColor);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Payment Information:', 20, finalY + 30);
  
  doc.setFont('helvetica', 'normal');
  doc.text(`Payment Method: ${data.paymentMethod}`, 20, finalY + 37);
  doc.text(`Payment Status: ${data.paymentStatus}`, 20, finalY + 43);
  
  // Footer
  doc.setFillColor(...lightGray);
  doc.rect(0, 270, 210, 27, 'F');
  
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text('Thank you for choosing RentEase!', 105, 280, { align: 'center' });
  doc.text('For support, contact us at support@rentease.com | +91 98765 43210', 105, 286, { align: 'center' });
  doc.text('www.rentease.com', 105, 292, { align: 'center' });
  
  // Save PDF
  doc.save(`RentEase-Invoice-${data.bookingId.slice(-8).toUpperCase()}.pdf`);
};

export const generateInvoicePreview = (data: InvoiceData): string => {
  const doc = new jsPDF();
  
  // Same generation logic as above
  // ... (copy the same code)
  
  // Return as data URL for preview
  return doc.output('dataurlstring');
};
