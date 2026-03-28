export type Client = {
  id: string;
  user_id?: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type JobSite = {
  id: string;
  user_id?: string;
  client_id: string;
  title: string;
  address: string | null;
  start_date: string | null;
  end_date: string | null;
  status: "planned" | "in_progress" | "completed";
  notes: string | null;
  created_at: string;
  updated_at: string;
  client?: Client;
};

export type Quote = {
  id: string;
  user_id?: string;
  quote_number: string;
  job_site_id: string;
  date: string;
  status: "draft" | "sent" | "accepted" | "rejected";
  created_at: string;
  updated_at: string;
  job_site?: JobSite & { client?: Client };
};

export type QuoteItem = {
  id: string;
  quote_id: string;
  description: string;
  quantity: number;
  unit_price: number;
  created_at: string;
};

export type SubscriptionStatus = 'free' | 'active' | 'past_due' | 'cancelled';

export type Profile = {
  id: string;
  subscription_status: SubscriptionStatus;
  stripe_customer_id: string | null;
  created_at: string;
  updated_at: string;
};
