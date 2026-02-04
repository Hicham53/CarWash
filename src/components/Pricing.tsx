import { useEffect, useRef, useState } from 'react';
import { useBooking } from '../context/BookingContext';

const plans = [
  {
    id: 'basic',
    name: 'Basic',
    price: 29,
    period: '/month',
    description: 'Perfect for occasional car care',
    features: [
      '2 Exterior Washes/month',
      'Hand Dry & Tire Shine',
      'Window Cleaning',
      'Air Freshener',
      'Basic Interior Vacuum',
    ],
    notIncluded: [
      'Interior Detailing',
      'Wax Protection',
      'Priority Booking',
    ],
    color: 'from-gray-500 to-gray-600',
    popular: false
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 59,
    period: '/month',
    description: 'Most popular for regular drivers',
    features: [
      '4 Full Washes/month',
      'Interior & Exterior Care',
      'Dashboard Polish',
      'Leather Conditioning',
      'Wax Protection',
      'Priority Booking',
      'Free Air Freshener',
    ],
    notIncluded: [
      'Ceramic Coating',
    ],
    color: 'from-blue-500 to-cyan-500',
    popular: true
  },
  {
    id: 'ultimate',
    name: 'Ultimate',
    price: 99,
    period: '/month',
    description: 'Complete care for car enthusiasts',
    features: [
      'Unlimited Washes',
      'Full Interior Detailing',
      'Ceramic Coating (Quarterly)',
      'Paint Protection',
      'Engine Bay Cleaning',
      'VIP Priority Service',
      'Mobile Service Available',
      '24/7 Booking Access',
    ],
    notIncluded: [],
    color: 'from-purple-500 to-pink-500',
    popular: false
  }
];

export function Pricing() {
  const [isVisible, setIsVisible] = useState(false);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const sectionRef = useRef<HTMLDivElement>(null);
  const { openBookingModal } = useBooking();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section id="pricing" ref={sectionRef} className="py-20 bg-gradient-to-b from-slate-900 via-blue-900 to-slate-900 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full filter blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full filter blur-3xl animate-pulse-slow animation-delay-2000"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className={`text-center mb-16 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <span className="inline-block px-4 py-1 bg-blue-500/20 text-blue-300 rounded-full text-sm font-semibold mb-4 border border-blue-400/30">
            Subscription Plans
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
            Choose Your
            <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent"> Perfect Plan</span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg">
            Save money with our subscription plans. Cancel anytime, no hidden fees.
          </p>

          {/* Billing Toggle */}
          <div className="mt-8 flex items-center justify-center gap-4">
            <span className={`text-sm font-medium ${billingCycle === 'monthly' ? 'text-white' : 'text-gray-400'}`}>Monthly</span>
            <button
              onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
              className="relative w-14 h-7 bg-blue-600/30 rounded-full p-1 transition-colors duration-300"
            >
              <div className={`w-5 h-5 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full transition-transform duration-300 ${billingCycle === 'yearly' ? 'translate-x-7' : 'translate-x-0'}`}></div>
            </button>
            <span className={`text-sm font-medium ${billingCycle === 'yearly' ? 'text-white' : 'text-gray-400'}`}>
              Yearly
              <span className="ml-2 text-xs text-green-400 font-bold">Save 20%</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-6">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`relative bg-white/5 backdrop-blur-lg rounded-3xl p-8 border transition-all duration-500 hover:scale-105 ${plan.popular ? 'border-blue-400/50 scale-105 md:scale-110' : 'border-white/10'} ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
              style={{ transitionDelay: `${index * 150}ms` }}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-sm font-bold px-6 py-2 rounded-full shadow-lg shadow-blue-500/30 animate-pulse-slow">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-8">
                <h3 className={`text-2xl font-bold bg-gradient-to-r ${plan.color} bg-clip-text text-transparent mb-2`}>
                  {plan.name}
                </h3>
                <p className="text-gray-400 text-sm">{plan.description}</p>
                <div className="mt-6">
                  <span className="text-5xl font-extrabold text-white">
                    ${billingCycle === 'yearly' ? Math.round(plan.price * 0.8) : plan.price}
                  </span>
                  <span className="text-gray-400">{plan.period}</span>
                </div>
              </div>

              <ul className="space-y-4 mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-center justify-center text-gray-300 text-center">
                    <svg className="w-5 h-5 text-green-400 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {feature}
                  </li>
                ))}
                {plan.notIncluded.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-center justify-center text-gray-500 text-center">
                    <svg className="w-5 h-5 text-gray-600 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    {feature}
                  </li>
                ))}
              </ul>

              <button 
                onClick={() => openBookingModal('', plan.id)}
                className={`w-full py-4 rounded-xl font-bold text-white transition-all duration-300 hover:shadow-lg flex items-center justify-center gap-2 ${plan.popular ? 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:shadow-blue-500/30' : 'bg-white/10 hover:bg-white/20'}`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Get Started
              </button>
            </div>
          ))}
        </div>

        <p className="text-center text-gray-400 mt-12 text-sm">
          All plans include 24/7 customer support and our satisfaction guarantee.
        </p>
      </div>
    </section>
  );
}
