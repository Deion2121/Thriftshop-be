import Stripe from 'stripe';

const getStripe = () => {
  const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;
  if (!STRIPE_SECRET_KEY) {
    throw new Error('STRIPE_SECRET_KEY is not set. Add it to your .env file.');
  }

  return new Stripe(STRIPE_SECRET_KEY, {
    apiVersion: '2025-04-30.basil',
  });
};

export const createPaymentIntent = async ({ amount, currency = 'php', metadata = {} }) => {
  if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    throw new Error('Invalid payment amount');
  }

  const stripe = getStripe();
  const params = {
    amount: Math.round(Number(amount) * 100),
    currency,
    automatic_payment_methods: { enabled: true },
    metadata,
  };

  const paymentIntent = await stripe.paymentIntents.create(params);
  return paymentIntent;
};

export const constructWebhookEvent = (payload, signature) => {
  const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET;
  const stripe = getStripe();
  if (!STRIPE_WEBHOOK_SECRET) return null;

  try {
    return stripe.webhooks.constructEvent(payload, signature, STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return null;
  }
};
