import Stripe from "stripe";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

function createStripeClient(): Stripe | null {
  if (!stripeSecretKey) {
    return null;
  }
  return new Stripe(stripeSecretKey, {
    apiVersion: "2026-03-25.dahlia",
    typescript: true,
  });
}

export const stripe = createStripeClient();

export const STRIPE_PRICE_ID = process.env.STRIPE_PRICE_ID ?? "";
export const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET ?? "";
