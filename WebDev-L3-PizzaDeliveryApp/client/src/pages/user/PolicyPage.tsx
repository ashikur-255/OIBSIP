import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CreditCard,
  FileText,
  RefreshCcw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { Button, Card } from '@/components/common';
import { cn } from '@/utils/cn';

type PolicyKey = 'payment' | 'refund' | 'privacy' | 'delivery' | 'terms';

interface PolicySection {
  heading: string;
  body: string[];
}

interface PolicyDoc {
  key: PolicyKey;
  title: string;
  subtitle: string;
  updatedAt: string;
  icon: typeof CreditCard;
  sections: PolicySection[];
}

const POLICIES: Record<PolicyKey, PolicyDoc> = {
  payment: {
    key: 'payment',
    title: 'Payment Policy',
    subtitle: 'Transparent pricing, supported payment methods, and secure checkout.',
    updatedAt: 'December 2026',
    icon: CreditCard,
    sections: [
      {
        heading: '1. Accepted Payment Methods',
        body: [
          'Paradise of Pizza accepts Razorpay UPI, major Credit & Debit Cards (Visa, Mastercard, RuPay, Amex), Net Banking, and Cash on Delivery (COD) for eligible local orders.',
          'All online transactions are authorized via encrypted TLS channels and verified with HMAC-SHA256 signatures before your kitchen ticket is fired.',
        ],
      },
      {
        heading: '2. Pricing, Taxes & Delivery Fees',
        body: [
          'Menu and custom pizza prices are displayed in USD. Applicable sales tax (8%) is calculated automatically at checkout based on your discounted subtotal.',
          'Standard delivery is $3.99, and orders of $30.00 or more automatically qualify for FREE wood-fired delivery.',
        ],
      },
      {
        heading: '3. Promo Codes & Discounts',
        body: [
          'Promotional codes (such as SLICE20 for 20% off or FORNO10 for 10% off) may be applied inside your Pizza Box cart drawer prior to checkout. Only one promo code may be active per order.',
        ],
      },
    ],
  },
  refund: {
    key: 'refund',
    title: 'Return, Cancellation & Refund Policy',
    subtitle: 'Our 100% wood-fired freshness guarantee and hassle-free refund rules.',
    updatedAt: 'December 2026',
    icon: RefreshCcw,
    sections: [
      {
        heading: '1. Order Cancellations',
        body: [
          'Because every pizza is hand-stretched and baked fresh to order, you may cancel an order for a full refund while its live status is "Order Received".',
          'Once an order transitions to "In the Kitchen" or "Sent to Delivery", ingredients have already been fired in our 850°F stone oven and cancellations are no longer possible.',
        ],
      },
      {
        heading: '2. Quality, Wrong Item & Temperature Guarantee',
        body: [
          'If your pizza arrives damaged, cold, missing toppings, or incorrect, contact us within 2 hours of delivery with your order number (e.g. FS-1042).',
          'We will immediately dispatch a fresh replacement pie at zero cost or issue a full/partial refund to your original payment method.',
        ],
      },
      {
        heading: '3. Refund Processing Timelines',
        body: [
          'Approved UPI and Card refunds are initiated immediately and typically reflect in your bank or card statement within 3–5 business days.',
        ],
      },
    ],
  },
  privacy: {
    key: 'privacy',
    title: 'Privacy Policy',
    subtitle: 'How we collect, protect, and respect your personal information.',
    updatedAt: 'December 2026',
    icon: ShieldCheck,
    sections: [
      {
        heading: '1. Information We Collect',
        body: [
          'We collect only what is needed to bake and deliver your order: your name, email address, phone number, saved delivery addresses, profile photo (optional), and order history.',
          'Passwords are salted and hashed with bcrypt, and we never store raw credit card numbers or UPI PINs on Paradise of Pizza servers.',
        ],
      },
      {
        heading: '2. How We Use Your Data',
        body: [
          'Your contact details are used solely for order confirmation emails, real-time Socket.IO delivery updates, courier coordination, and account security (email verification & password resets).',
          'We never sell or rent customer data to third-party advertisers.',
        ],
      },
      {
        heading: '3. Your Rights',
        body: [
          'You may update your name, phone number, and profile photo anytime from your Account Profile page, or request full account deletion by emailing ashikurr255@gmail.com.',
        ],
      },
    ],
  },
  delivery: {
    key: 'delivery',
    title: 'Delivery & Freshness Policy',
    subtitle: 'Insulated thermal dispatch and real-time 4-stage kitchen tracking.',
    updatedAt: 'December 2026',
    icon: Truck,
    sections: [
      {
        heading: '1. Live 4-Stage Tracking',
        body: [
          'Every order includes live Socket.IO tracking through four stages: Order Received → In the Kitchen → Sent to Delivery → Delivered.',
          'Average delivery time is 24–28 minutes depending on oven queue and distance.',
        ],
      },
      {
        heading: '2. Thermal Packaging & Contactless Drop-Off',
        body: [
          'Pizzas are boxed in vented corrugated cartons inside insulated thermal pouches to keep crusts blistered and crisp.',
          'You can add gate codes or contactless drop-off instructions directly during checkout.',
        ],
      },
    ],
  },
  terms: {
    key: 'terms',
    title: 'Terms of Service',
    subtitle: 'Guidelines for using Paradise of Pizza online ordering & studio.',
    updatedAt: 'December 2026',
    icon: FileText,
    sections: [
      {
        heading: '1. Allergen & Kitchen Notice',
        body: [
          'Our 72-hour sourdough, cauliflower gluten-free crusts, cheeses, and basil pesto (containing pine nuts) are prepared in a shared stone-oven kitchen. Please add kitchen notes if you have mild sensitivities.',
        ],
      },
      {
        heading: '2. Ingredient Availability',
        body: [
          'Our Custom Pizza Studio syncs directly with live kitchen inventory. If a specialty ingredient sells out, it is automatically marked unavailable until restocked.',
        ],
      },
      {
        heading: '3. Account Responsibilities',
        body: [
          'Customers are responsible for maintaining accurate delivery addresses and contact phone numbers so couriers can complete delivery smoothly.',
        ],
      },
    ],
  },
};

const POLICY_LIST = Object.values(POLICIES);

export function PolicyPage() {
  const { type = 'payment' } = useParams();
  const activeKey = (type in POLICIES ? type : 'payment') as PolicyKey;
  const policy = POLICIES[activeKey];
  const Icon = policy.icon;

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <Link
          to="/"
          className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-orange-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-stone-900 dark:text-white">
              {policy.title}
            </h1>
            <p className="text-sm text-stone-500 dark:text-stone-400">{policy.subtitle}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Policy Navigation Sidebar */}
        <aside className="space-y-1.5 lg:col-span-4">
          {POLICY_LIST.map((item) => {
            const ItemIcon = item.icon;
            const active = item.key === activeKey;
            return (
              <Link
                key={item.key}
                to={`/policies/${item.key}`}
                className={cn(
                  'flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold transition',
                  active
                    ? 'border-orange-600 bg-orange-600 text-white shadow-xs'
                    : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800'
                )}
              >
                <ItemIcon className="h-4 w-4 shrink-0" />
                <span>{item.title}</span>
              </Link>
            );
          })}

          <Card className="mt-4 space-y-3 p-4">
            <p className="text-xs font-bold text-stone-900 dark:text-white">
              Need help with an order?
            </p>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Email <span className="font-semibold text-orange-600">ashikurr255@gmail.com</span>{' '}
              or call 01708588330 daily 10:00 AM – 11:00 PM (Mirpur, Dhaka).
            </p>
            <Link to="/menu" className="block">
              <Button size="sm" className="w-full">
                Browse Signature Menu
              </Button>
            </Link>
          </Card>
        </aside>

        {/* Policy Body */}
        <Card className="space-y-6 p-6 sm:p-8 lg:col-span-8">
          <div className="flex items-center justify-between border-b border-stone-200 pb-4 text-xs text-stone-500 dark:border-stone-800">
            <span>Paradise of Pizza • Official Policy</span>
            <span>Last Updated: {policy.updatedAt}</span>
          </div>

          <div className="space-y-6">
            {policy.sections.map((section) => (
              <section key={section.heading} className="space-y-2">
                <h2 className="font-display text-lg font-bold text-stone-900 dark:text-white">
                  {section.heading}
                </h2>
                {section.body.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-sm leading-relaxed text-stone-600 dark:text-stone-300"
                  >
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
