import { createPaymentIntent, constructWebhookEvent } from '../services/payment.service.js';
import { sendOrderConfirmation } from '../services/notification.service.js';
import * as orderService from '../services/order.service.js';

export const createPaymentIntentHandler = async (req, res, next) => {
  try {
    const amount = Number(req.body?.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ message: 'A valid order total is required to start payment' });
    }

    const paymentIntent = await createPaymentIntent({
      amount,
      currency: 'php',
      metadata: {
        userId: String(req.user?.id || ''),
        email: String(req.user?.email || ''),
      },
    });

    res.status(200).json({
      clientSecret: paymentIntent.client_secret,
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
    });
  } catch (err) {
    next(err);
  }
};

export const stripeWebhook = async (req, res, next) => {
  const signature = req.headers['stripe-signature'];
  const event = constructWebhookEvent(req.body, signature);
  if (!event) {
    return res.status(400).json({ message: 'Invalid webhook signature' });
  }

  try {
    if (event.type === 'payment_intent.succeeded') {
      const metadata = event.data.object.metadata || {};
      const orderNumber = metadata.order_number;
      const email = metadata.email;

      if (orderNumber) {
        try {
          await orderService.updateOrderStatus(orderNumber, 'confirmed', 'Payment confirmed by Stripe');
        } catch (orderErr) {
          console.warn('Stripe webhook order update failed:', orderErr.message);
        }
      }

      if (email) {
        try {
          await sendOrderConfirmation({
            to: email,
            orderNumber,
            total: event.data.object.amount / 100,
          });
        } catch (mailErr) {
          console.warn('Stripe webhook confirmation email failed:', mailErr.message);
        }
      }
    }

    res.json({ received: true });
  } catch (err) {
    next(err);
  }
};

