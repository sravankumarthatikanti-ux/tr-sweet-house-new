import emailjs from '@emailjs/browser';

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

export const isEmailConfigured = 
  SERVICE_ID && 
  SERVICE_ID !== 'your_emailjs_service_id_here' && 
  PUBLIC_KEY && 
  PUBLIC_KEY !== 'your_emailjs_public_key_here';

/**
 * Sends a notification email on order status updates.
 * @param {Object} order - The order object
 * @param {String} status - The status update ("Order Placed", "Accepted", "Preparing", "Packed", "Out For Delivery", "Delivered", "Cancelled")
 */
export const sendOrderStatusEmail = async (order, status) => {
  const customerName = order.customerDetails.name;
  const customerEmail = order.customerDetails.email;
  const orderId = order.id;
  const deliverySlot = order.deliverySlot || "Standard Slot";
  
  let statusMessage = "";
  let subject = `TR Sweet House - Order Update: ${status}`;

  switch (status) {
    case "Order Placed":
      statusMessage = "Thank you for shopping with TR Sweet House! Your order has been successfully placed. We are reviewing your sweet selection.";
      subject = `TR Sweet House - Order Confirmed! [${orderId}]`;
      break;
    case "Accepted":
      statusMessage = "Great news! Your order has been accepted by our kitchen. We are preparing to craft your fresh traditional sweets.";
      subject = `TR Sweet House - Order Accepted [${orderId}]`;
      break;
    case "Preparing":
      statusMessage = "Our chefs are slow-simmering and shaping your premium sweets in pure ghee right now.";
      subject = `TR Sweet House - Sweets being Prepared [${orderId}]`;
      break;
    case "Packed":
      statusMessage = "Your delicious sweets have been packed in our premium royal boxes and are ready to go.";
      subject = `TR Sweet House - Order Packed & Sealed [${orderId}]`;
      break;
    case "Out For Delivery":
      statusMessage = `Our sweet courier is on the way! Your order will be delivered shortly to your address during the slot: ${deliverySlot}.`;
      subject = `TR Sweet House - Order Out for Delivery! 🚚 [${orderId}]`;
      break;
    case "Delivered":
      statusMessage = "Mouth-watering goodness delivered! We hope you love our traditional sweets. Share the sweetness and leave a review!";
      subject = `TR Sweet House - Order Delivered! Enjoy your Sweets 🎉 [${orderId}]`;
      break;
    case "Cancelled":
      statusMessage = "Your order has been successfully cancelled. If this was a mistake, you can place a repeat order from your dashboard.";
      subject = `TR Sweet House - Order Cancelled [${orderId}]`;
      break;
    default:
      statusMessage = `Your order status has been updated to: ${status}.`;
  }

  const itemsString = order.items
    .map(item => `- ${item.name} (${item.weight}) x ${item.quantity} - ₹${item.price * item.quantity}`)
    .join("\n");

  const templateParams = {
    to_name: customerName,
    to_email: customerEmail,
    subject: subject,
    order_id: orderId,
    status_title: status,
    message: statusMessage,
    items_list: itemsString,
    total_amount: `₹${order.totalAmount}`,
    delivery_address: order.customerDetails.address,
    whatsapp_contact: "+91 98765 43210"
  };

  if (isEmailConfigured) {
    try {
      await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY);
      console.log(`Notification email dispatched via EmailJS to ${customerEmail} for status: ${status}`);
      return true;
    } catch (error) {
      console.error("EmailJS dispatch failed:", error);
    }
  }

  // Graceful Console Fallback
  console.log(
    `%c[EMAIL NOTIFICATION LOG] (EmailJS Mock Mode)
To: ${customerName} (${customerEmail})
Subject: ${subject}
Order ID: ${orderId}
Status: ${status}

Content:
Dear ${customerName},
${statusMessage}

Items Ordered:
${itemsString}

Order Total: ₹${order.totalAmount}
Delivery Address: ${order.customerDetails.address}
Slot: ${deliverySlot}
---------------------------------------------`,
    "color: #7B1113; font-weight: bold; background-color: #FFF8E7; padding: 10px; border: 1px solid #D4AF37; border-radius: 4px;"
  );

  return true;
};

/**
 * Sends a one-time OTP email to a customer.
 * Falls back to console logging if EmailJS is not configured.
 */
export const sendOtpEmail = async (email, otp) => {
  const subject = `Your TR Sweet House OTP`;
  const message = `Your verification code is ${otp}. It expires in 5 minutes. Do not share this code with anyone.`;
  const templateParams = {
    to_email: email,
    subject,
    message,
    otp_code: otp,
  };

  if (isEmailConfigured) {
    try {
      await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY);
      console.log(`OTP email sent to ${email}`);
      return { success: true, delivered: true, otp };
    } catch (error) {
      console.error("EmailJS OTP send failed:", error);
    }
  }

  console.log(
    `%c[OTP EMAIL MOCK] To: ${email}
Subject: ${subject}

${message}`,
    "color: #7B1113; font-weight: bold; background-color: #FFF8E7; padding: 10px; border: 1px solid #D4AF37; border-radius: 4px;"
  );

  return { success: true, delivered: false, otp };
};
