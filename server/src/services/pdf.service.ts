import PDFDocument from 'pdfkit';
import { IBooking } from '../models/Booking';
import { ITourPackage } from '../models/TourPackage';
import { IWebsiteSettings } from '../models/WebsiteSettings';

export const generateBookingConfirmationPdf = (
  booking: IBooking,
  pkg: ITourPackage,
  settings?: IWebsiteSettings | null
): Promise<Buffer> => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 48 });
    const buffers: Buffer[] = [];

    doc.on('data', (chunk) => buffers.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(buffers)));
    doc.on('error', reject);

    const companyName = settings?.companyName || 'Aurelia Voyages';
    const currency = settings?.currency || 'USD';

    // Header Banner
    doc.rect(0, 0, doc.page.width, 105).fill('#112A46');
    doc.fillColor('#FFFFFF').fontSize(22).font('Helvetica-Bold').text(companyName, 48, 32);
    doc
      .fillColor('#C8A46B')
      .fontSize(10)
      .font('Helvetica')
      .text('OFFICIAL BOOKING CONFIRMATION & INVOICE', 48, 62);
    doc
      .fillColor('#FFFFFF')
      .fontSize(11)
      .font('Helvetica-Bold')
      .text(`Ref: ${booking.bookingRef}`, 380, 42, { align: 'right', width: 165 });
    doc
      .fillColor('#E5E2DC')
      .fontSize(9)
      .font('Helvetica')
      .text(`Issued: ${new Date().toLocaleDateString('en-US', { dateStyle: 'medium' })}`, 380, 60, {
        align: 'right',
        width: 165,
      });

    doc.moveDown(3);
    let y = 130;

    // Customer & Status Section
    doc.fillColor('#152232').fontSize(12).font('Helvetica-Bold').text('Guest Details', 48, y);
    doc.text('Booking Summary', 320, y);
    y += 20;

    doc.fontSize(10).font('Helvetica').fillColor('#152232');
    doc.text(`Name: ${booking.customerName}`, 48, y);
    doc.text(`Booking Status: ${booking.bookingStatus.toUpperCase()}`, 320, y);
    y += 16;
    doc.text(`Email: ${booking.customerEmail}`, 48, y);
    doc.text(`Payment Status: ${booking.paymentStatus.toUpperCase()}`, 320, y);
    y += 16;
    doc.text(`Phone: ${booking.customerPhone}`, 48, y);
    doc.text(
      `Travel Date: ${new Date(booking.travelDate).toLocaleDateString('en-US', { dateStyle: 'long' })}`,
      320,
      y
    );
    y += 16;
    if (booking.pickupLocation) {
      doc.text(`Pickup: ${booking.pickupLocation}`, 48, y);
    }
    doc.text(
      `Party: ${booking.adults} Adult(s), ${booking.children} Child(ren) • ${booking.rooms} Room(s)`,
      320,
      y
    );

    y += 32;
    doc.moveTo(48, y).lineTo(547, y).strokeColor('#E5E2DC').stroke();
    y += 18;

    // Package Details
    doc.fillColor('#112A46').fontSize(13).font('Helvetica-Bold').text('Tour Package Details', 48, y);
    y += 20;
    doc.fillColor('#152232').fontSize(11).font('Helvetica-Bold').text(pkg.title, 48, y);
    y += 16;
    doc
      .fillColor('#64707D')
      .fontSize(10)
      .font('Helvetica')
      .text(
        `Category: ${pkg.category}  |  Duration: ${pkg.durationDays} Days / ${pkg.durationNights} Nights`,
        48,
        y
      );
    y += 28;

    // Pricing Table
    doc.rect(48, y, 499, 24).fill('#F8F6F2');
    doc.fillColor('#112A46').fontSize(10).font('Helvetica-Bold');
    doc.text('Description', 58, y + 7);
    doc.text('Amount', 450, y + 7, { width: 85, align: 'right' });
    y += 28;

    const addRow = (label: string, amount: string, bold = false) => {
      doc
        .fillColor('#152232')
        .fontSize(10)
        .font(bold ? 'Helvetica-Bold' : 'Helvetica');
      doc.text(label, 58, y);
      doc.text(amount, 450, y, { width: 85, align: 'right' });
      y += 20;
    };

    addRow(
      `Adults (${booking.adults} × ${currency} ${booking.pricePerAdult.toFixed(2)})`,
      `${currency} ${(booking.adults * booking.pricePerAdult).toFixed(2)}`
    );
    if (booking.children > 0) {
      addRow(
        `Children (${booking.children} × ${currency} ${booking.pricePerChild.toFixed(2)})`,
        `${currency} ${(booking.children * booking.pricePerChild).toFixed(2)}`
      );
    }
    if (booking.discountAmount > 0) {
      addRow('Package Discount', `-${currency} ${booking.discountAmount.toFixed(2)}`);
    }
    addRow('Taxes & Service Fees', `${currency} ${booking.taxAmount.toFixed(2)}`);

    doc.moveTo(48, y).lineTo(547, y).strokeColor('#E5E2DC').stroke();
    y += 10;
    addRow('Total Package Amount', `${currency} ${booking.totalAmount.toFixed(2)}`, true);
    addRow('Amount Paid', `${currency} ${booking.amountPaid.toFixed(2)}`);
    addRow(
      'Balance Due',
      `${currency} ${Math.max(0, booking.totalAmount - booking.amountPaid).toFixed(2)}`,
      true
    );

    if (booking.specialRequirements) {
      y += 16;
      doc.fillColor('#112A46').fontSize(10).font('Helvetica-Bold').text('Special Requirements:', 48, y);
      y += 14;
      doc.fillColor('#152232').fontSize(9.5).font('Helvetica').text(booking.specialRequirements, 48, y, {
        width: 499,
      });
    }

    // Footer
    const footerY = doc.page.height - 85;
    doc.moveTo(48, footerY).lineTo(547, footerY).strokeColor('#E5E2DC').stroke();
    doc
      .fillColor('#64707D')
      .fontSize(8.5)
      .font('Helvetica')
      .text(
        `${companyName} • ${settings?.officeAddress || '450 Lexington Ave, New York, NY'} • ${
          settings?.email || 'concierge@aureliavoyages.com'
        } • ${settings?.phone || '98132 63928'}`,
        48,
        footerY + 14,
        { align: 'center', width: 499 }
      );
    doc.text(
      'Thank you for traveling with us. Please present this confirmation reference upon arrival.',
      48,
      footerY + 28,
      { align: 'center', width: 499 }
    );

    doc.end();
  });
};
