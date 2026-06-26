import { jsPDF } from 'jspdf';

/**
 * Compiles and downloads a beautiful, print-ready PDF invoice for a customer order.
 * @param {Object} order - The complete order object
 */
export const generateInvoicePDF = (order) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const maroonColor = [123, 17, 19]; // #7B1113
  const goldColor = [212, 175, 55];   // #D4AF37
  const brownColor = [62, 39, 35];     // #3E2723

  // Page Width and height
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // --- HEADER SECTION ---
  // Royal Maroon Top Bar Accent
  doc.setFillColor(maroonColor[0], maroonColor[1], maroonColor[2]);
  doc.rect(0, 0, pageWidth, 12, 'F');

  // Gold separator line
  doc.setDrawColor(goldColor[0], goldColor[1], goldColor[2]);
  doc.setLineWidth(1);
  doc.line(0, 12, pageWidth, 12);

  // Shop Brand Name (Left)
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(24);
  doc.setTextColor(maroonColor[0], maroonColor[1], maroonColor[2]);
  doc.text('TR SWEET HOUSE', 14, 25);

  // Tagline
  doc.setFont('Helvetica', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(goldColor[0], goldColor[1], goldColor[2]);
  doc.text('Traditional Indian Sweets & Decadence', 14, 29);

  // Invoice Label (Right)
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(brownColor[0], brownColor[1], brownColor[2]);
  doc.text('TAX INVOICE', pageWidth - 55, 25);

  // Shop Contact Details (Left side below title)
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(brownColor[0], brownColor[1], brownColor[2]);
  doc.text([
    '123, Royal Palace Road, Mysore, KA - 570001',
    'Phone: +91 98765 43210 | WhatsApp: +91 98765 43210',
    'Email: contact@trsweethouse.com'
  ], 14, 35);

  // Invoice Meta (Right side)
  doc.text([
    `Order ID: ${order.id}`,
    `Date: ${new Date(order.createdAt).toLocaleDateString('en-IN')}`,
    `Time: ${new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`,
    `Slot: ${order.deliverySlot || 'Standard Slot'}`
  ], pageWidth - 70, 35);

  // Double divider lines
  doc.setDrawColor(goldColor[0], goldColor[1], goldColor[2]);
  doc.setLineWidth(0.5);
  doc.line(14, 54, pageWidth - 14, 54);
  doc.line(14, 55, pageWidth - 14, 55);

  // --- CUSTOMER DETAILS ---
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(maroonColor[0], maroonColor[1], maroonColor[2]);
  doc.text('DELIVER TO:', 14, 62);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(brownColor[0], brownColor[1], brownColor[2]);
  
  const customerMeta = [
    `Name: ${order.customerDetails.name}`,
    `Phone: ${order.customerDetails.phone}`,
    `Email: ${order.customerDetails.email}`,
    `Address: ${order.customerDetails.address}`
  ];
  
  // Split long address lines to avoid clipping
  const splitAddress = doc.splitTextToSize(`Address: ${order.customerDetails.address}`, pageWidth - 28 - 70);
  
  doc.text([
    `Name: ${order.customerDetails.name}`,
    `Phone: ${order.customerDetails.phone}`,
    `Email: ${order.customerDetails.email}`,
  ], 14, 68);
  doc.text(splitAddress, 14, 80);

  // Payment method (Right box)
  doc.setFillColor(255, 248, 231); // Brand Ivory
  doc.rect(pageWidth - 75, 62, 61, 23, 'F');
  doc.setDrawColor(goldColor[0], goldColor[1], goldColor[2]);
  doc.rect(pageWidth - 75, 62, 61, 23, 'S');

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(maroonColor[0], maroonColor[1], maroonColor[2]);
  doc.text('PAYMENT METRICS', pageWidth - 70, 67);

  doc.setFont('Helvetica', 'normal');
  doc.text([
    `Method: ${order.paymentMethod === 'COD' ? 'Cash On Delivery' : 'Razorpay (Online)'}`,
    `Status: ${order.paymentStatus || 'Paid'}`,
    order.paymentId ? `Transaction ID: ${order.paymentId.substr(0, 15)}...` : 'Txn ID: N/A'
  ], pageWidth - 70, 73);

  // --- PRODUCT ITEMS TABLE ---
  const tableTop = 95;
  
  // Table Header
  doc.setFillColor(maroonColor[0], maroonColor[1], maroonColor[2]);
  doc.rect(14, tableTop, pageWidth - 28, 8, 'F');
  
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text('S.No', 16, tableTop + 5.5);
  doc.text('Sweet Item / Description', 28, tableTop + 5.5);
  doc.text('Weight', 95, tableTop + 5.5);
  doc.text('Price', 125, tableTop + 5.5);
  doc.text('Qty', 155, tableTop + 5.5);
  doc.text('Total (INR)', 175, tableTop + 5.5);

  let currentY = tableTop + 8;
  doc.setTextColor(brownColor[0], brownColor[1], brownColor[2]);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9.5);

  order.items.forEach((item, index) => {
    // Draw row separator line
    doc.setDrawColor(230, 230, 230);
    doc.setLineWidth(0.2);
    doc.line(14, currentY + 7, pageWidth - 14, currentY + 7);

    // Render row text
    doc.text((index + 1).toString(), 17, currentY + 4.5);
    
    // Check if it's a custom box or normal item
    const itemName = item.isCustomBox ? `Custom Gift Box (${item.name})` : item.name;
    doc.text(itemName, 28, currentY + 4.5);
    
    doc.text(item.weight, 95, currentY + 4.5);
    doc.text(`₹${item.price}`, 125, currentY + 4.5);
    doc.text(item.quantity.toString(), 156, currentY + 4.5);
    doc.text(`₹${item.price * item.quantity}`, 175, currentY + 4.5);

    currentY += 7.2;
  });

  // Space before totals
  currentY += 5;

  // --- TOTALS BREAKDOWN ---
  const totalsX = pageWidth - 80;
  
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(brownColor[0], brownColor[1], brownColor[2]);

  doc.text('Subtotal:', totalsX, currentY);
  doc.text(`₹${order.subtotal}`, pageWidth - 35, currentY, { align: 'right' });
  currentY += 5;

  if (order.discountAmount && order.discountAmount > 0) {
    doc.setTextColor(180, 0, 0); // Soft Red for discounts
    doc.text(`Discount (${order.couponApplied || 'Coupon/Points'}):`, totalsX, currentY);
    doc.text(`- ₹${order.discountAmount}`, pageWidth - 35, currentY, { align: 'right' });
    doc.setTextColor(brownColor[0], brownColor[1], brownColor[2]);
    currentY += 5;
  }

  doc.text('Delivery Charges:', totalsX, currentY);
  doc.text(order.deliveryCharges === 0 ? 'FREE' : `₹${order.deliveryCharges}`, pageWidth - 35, currentY, { align: 'right' });
  currentY += 5.5;

  // Final Total Divider
  doc.setDrawColor(goldColor[0], goldColor[1], goldColor[2]);
  doc.setLineWidth(0.5);
  doc.line(totalsX - 2, currentY - 2, pageWidth - 14, currentY - 2);

  // Grand Total
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(maroonColor[0], maroonColor[1], maroonColor[2]);
  doc.text('Grand Total:', totalsX, currentY + 2);
  doc.text(`₹${order.totalAmount}`, pageWidth - 35, currentY + 2, { align: 'right' });

  // --- FOOTER & THANK YOU NOTE ---
  const footerY = pageHeight - 25;

  // Decorative Golden Ribbon Line
  doc.setDrawColor(goldColor[0], goldColor[1], goldColor[2]);
  doc.setLineWidth(0.8);
  doc.line(14, footerY - 5, pageWidth - 14, footerY - 5);

  // Thank You Message
  doc.setFont('Helvetica', 'italic');
  doc.setFontSize(10);
  doc.setTextColor(maroonColor[0], maroonColor[1], maroonColor[2]);
  doc.text('Thank you for sharing the sweetness of traditions!', pageWidth / 2, footerY, { align: 'center' });

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text('This is an electronically generated invoice. No physical signature required.', pageWidth / 2, footerY + 5, { align: 'center' });

  // Download trigger
  doc.save(`TRSH-Invoice-${order.id}.pdf`);
};

/**
 * Compiles and downloads a beautiful, print-ready PDF Quotation for a Bulk/Event Order.
 * @param {Object} bulkRequest - The bulk order database record
 * @param {Array} quotationItems - List of itemized sweets and prices
 * @param {Number} deliveryFee - Estimated delivery fee
 * @param {String} validUntil - Expiry date of quotation
 */
export const generateQuotationPDF = (bulkRequest, quotationItems, deliveryFee = 0, validUntil = "") => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const maroonColor = [123, 17, 19];
  const goldColor = [212, 175, 55];
  const brownColor = [62, 39, 35];

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Top Accent Bar
  doc.setFillColor(maroonColor[0], maroonColor[1], maroonColor[2]);
  doc.rect(0, 0, pageWidth, 12, 'F');
  doc.setDrawColor(goldColor[0], goldColor[1], goldColor[2]);
  doc.setLineWidth(1);
  doc.line(0, 12, pageWidth, 12);

  // Brand Header
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(maroonColor[0], maroonColor[1], maroonColor[2]);
  doc.text('TR SWEET HOUSE', 14, 25);

  doc.setFont('Helvetica', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(goldColor[0], goldColor[1], goldColor[2]);
  doc.text('Traditional Indian Sweets & Event Catering', 14, 29);

  // Document Title
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(brownColor[0], brownColor[1], brownColor[2]);
  doc.text('BULK ORDER QUOTATION', pageWidth - 80, 25);

  // Shop Details
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(brownColor[0], brownColor[1], brownColor[2]);
  doc.text([
    '123, Royal Palace Road, Mysore, KA - 570001',
    'Email: events@trsweethouse.com | Phone: +91 98765 43210'
  ], 14, 35);

  // Quotation Metadata
  doc.text([
    `Quotation ID: TRSH-QT-${bulkRequest.id.split('-')[1]}`,
    `Date: ${new Date().toLocaleDateString('en-IN')}`,
    `Valid Until: ${validUntil ? new Date(validUntil).toLocaleDateString('en-IN') : '30 Days from issue'}`
  ], pageWidth - 80, 35);

  doc.setDrawColor(goldColor[0], goldColor[1], goldColor[2]);
  doc.setLineWidth(0.5);
  doc.line(14, 48, pageWidth - 14, 48);

  // Customer & Event Context
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(maroonColor[0], maroonColor[1], maroonColor[2]);
  doc.text('CLIENT & EVENT INFORMATION:', 14, 55);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(brownColor[0], brownColor[1], brownColor[2]);
  doc.text([
    `Client Name: ${bulkRequest.customerDetails.name}`,
    `Contact Phone: ${bulkRequest.customerDetails.phone}`,
    `Contact Email: ${bulkRequest.customerDetails.email}`,
  ], 14, 62);

  doc.text([
    `Event Type: ${bulkRequest.eventType}`,
    `Event Date: ${new Date(bulkRequest.eventDate).toLocaleDateString('en-IN')}`,
    `Estimated Guest Count: ${bulkRequest.guestCount} guests`,
  ], pageWidth - 90, 62);

  // Divider
  doc.setDrawColor(200, 200, 200);
  doc.line(14, 78, pageWidth - 14, 78);

  // Quotation Items Table
  const tableTop = 84;
  doc.setFillColor(maroonColor[0], maroonColor[1], maroonColor[2]);
  doc.rect(14, tableTop, pageWidth - 28, 8, 'F');
  
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text('S.No', 16, tableTop + 5.5);
  doc.text('Sweet Description / Variant Specifications', 28, tableTop + 5.5);
  doc.text('Rate per Unit', 115, tableTop + 5.5);
  doc.text('Est. Qty Required', 145, tableTop + 5.5);
  doc.text('Subtotal (INR)', 175, tableTop + 5.5);

  let currentY = tableTop + 8;
  doc.setTextColor(brownColor[0], brownColor[1], brownColor[2]);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9.5);

  let itemsSubtotal = 0;

  quotationItems.forEach((item, index) => {
    doc.setDrawColor(230, 230, 230);
    doc.line(14, currentY + 7, pageWidth - 14, currentY + 7);

    const lineTotal = item.price * item.quantity;
    itemsSubtotal += lineTotal;

    doc.text((index + 1).toString(), 17, currentY + 4.5);
    doc.text(`${item.name} (${item.weight || 'Standard Variant'})`, 28, currentY + 4.5);
    doc.text(`₹${item.price}`, 115, currentY + 4.5);
    doc.text(item.quantity.toString(), 146, currentY + 4.5);
    doc.text(`₹${lineTotal}`, 175, currentY + 4.5);

    currentY += 7.2;
  });

  currentY += 5;
  const totalsX = pageWidth - 80;

  doc.text('Items Est. Subtotal:', totalsX, currentY);
  doc.text(`₹${itemsSubtotal}`, pageWidth - 35, currentY, { align: 'right' });
  currentY += 5;

  doc.text('Estimated Logistics & Delivery:', totalsX, currentY);
  doc.text(deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`, pageWidth - 35, currentY, { align: 'right' });
  currentY += 5.5;

  doc.setDrawColor(goldColor[0], goldColor[1], goldColor[2]);
  doc.setLineWidth(0.5);
  doc.line(totalsX - 2, currentY - 2, pageWidth - 14, currentY - 2);

  const grandTotal = itemsSubtotal + deliveryFee;

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(maroonColor[0], maroonColor[1], maroonColor[2]);
  doc.text('Estimated Total Quote:', totalsX, currentY + 2);
  doc.text(`₹${grandTotal}`, pageWidth - 35, currentY + 2, { align: 'right' });

  // Notes section
  currentY += 15;
  if (currentY < pageHeight - 45) {
    doc.setFillColor(255, 248, 231);
    doc.rect(14, currentY, pageWidth - 28, 20, 'F');
    doc.setDrawColor(goldColor[0], goldColor[1], goldColor[2]);
    doc.rect(14, currentY, pageWidth - 28, 20, 'S');

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(maroonColor[0], maroonColor[1], maroonColor[2]);
    doc.text('TERMS & CONDITIONS:', 17, currentY + 5);

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(brownColor[0], brownColor[1], brownColor[2]);
    doc.text([
      '1. Prices are estimated based on seasonal ingredient availability and current guest sizes.',
      '2. Final billing will reflect actual product weights delivered.',
      '3. To confirm this bulk booking, a 30% advance deposit is required 7 days prior to the event.'
    ], 17, currentY + 9);
  }

  // Footer
  const footerY = pageHeight - 20;
  doc.setDrawColor(goldColor[0], goldColor[1], goldColor[2]);
  doc.setLineWidth(0.8);
  doc.line(14, footerY - 5, pageWidth - 14, footerY - 5);

  doc.setFont('Helvetica', 'italic');
  doc.setFontSize(10);
  doc.setTextColor(maroonColor[0], maroonColor[1], maroonColor[2]);
  doc.text('Making your royal events sweeter!', pageWidth / 2, footerY, { align: 'center' });

  doc.save(`TRSH-Quotation-Event-${bulkRequest.id}.pdf`);
};
