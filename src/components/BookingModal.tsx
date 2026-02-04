import { useState, useEffect } from 'react';
import { useBooking } from '../context/BookingContext';

const services = [
  { id: 'exterior', name: 'Exterior Wash', price: 25 },
  { id: 'interior', name: 'Interior Detailing', price: 45 },
  { id: 'paint', name: 'Paint Protection', price: 80 },
  { id: 'express', name: 'Express Wash', price: 15 },
  { id: 'full', name: 'Full Detailing', price: 120 },
  { id: 'ceramic', name: 'Ceramic Coating', price: 200 },
];

const plans = [
  { id: 'basic', name: 'Basic Plan', price: 29 },
  { id: 'premium', name: 'Premium Plan', price: 59 },
  { id: 'ultimate', name: 'Ultimate Plan', price: 99 },
  { id: 'none', name: 'One-time Service', price: 0 },
];

const vehicleTypes = ['Sedan', 'SUV', 'Truck', 'Van', 'Motorcycle', 'Sports Car', 'Luxury Vehicle'];

const timeSlots = [
  '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM',
  '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM',
  '04:00 PM', '05:00 PM', '06:00 PM', '07:00 PM',
];

export function BookingModal() {
  const { isBookingModalOpen, closeBookingModal, addBooking, preselectedService, preselectedPlan } = useBooking();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    service: '',
    plan: 'none',
    date: '',
    time: '',
    vehicleType: '',
    vehicleMake: '',
    vehicleModel: '',
    vehiclePlate: '',
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    additionalNotes: '',
  });

  useEffect(() => {
    if (preselectedService) {
      setFormData(prev => ({ ...prev, service: preselectedService }));
    }
    if (preselectedPlan) {
      setFormData(prev => ({ ...prev, plan: preselectedPlan }));
    }
  }, [preselectedService, preselectedPlan]);

  useEffect(() => {
    if (isBookingModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isBookingModalOpen]);

  const handleClose = () => {
    setStep(1);
    setIsSuccess(false);
    setFormData({
      service: '',
      plan: 'none',
      date: '',
      time: '',
      vehicleType: '',
      vehicleMake: '',
      vehicleModel: '',
      vehiclePlate: '',
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      additionalNotes: '',
    });
    closeBookingModal();
  };

  const calculatePrice = () => {
    const selectedService = services.find(s => s.id === formData.service);
    const selectedPlan = plans.find(p => p.id === formData.plan);
    let price = selectedService?.price || 0;
    
    if (selectedPlan && selectedPlan.id !== 'none') {
      price = selectedPlan.price;
    }
    
    // Add extra for luxury vehicles
    if (formData.vehicleType === 'Luxury Vehicle') {
      price += 20;
    }
    if (formData.vehicleType === 'SUV' || formData.vehicleType === 'Truck' || formData.vehicleType === 'Van') {
      price += 10;
    }
    
    return price;
  };

  const validateStep = () => {
    switch (step) {
      case 1:
        return formData.service !== '';
      case 2:
        return formData.date !== '' && formData.time !== '';
      case 3:
        return formData.vehicleType !== '' && formData.vehicleMake !== '' && formData.vehicleModel !== '' && formData.vehiclePlate !== '';
      case 4:
        return formData.customerName !== '' && formData.customerEmail !== '' && formData.customerPhone !== '';
      default:
        return true;
    }
  };

  const handleSubmit = () => {
    setIsSubmitting(true);
    
    // Get full service and plan names for display
    const selectedService = services.find(s => s.id === formData.service);
    const selectedPlan = plans.find(p => p.id === formData.plan);
    
    setTimeout(() => {
      addBooking({
        service: selectedService?.name || formData.service,
        plan: selectedPlan?.id !== 'none' ? selectedPlan?.name || '' : '',
        date: formData.date,
        time: formData.time,
        vehicleType: formData.vehicleType,
        vehicleMake: formData.vehicleMake,
        vehicleModel: formData.vehicleModel,
        vehiclePlate: formData.vehiclePlate,
        customerName: formData.customerName,
        customerEmail: formData.customerEmail,
        customerPhone: formData.customerPhone,
        notes: formData.additionalNotes,
        totalPrice: calculatePrice(),
      });
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 1500);
  };

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  if (!isBookingModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
        onClick={handleClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white p-6">
          <div className="flex items-center justify-between">
            <div className="text-center flex-1">
              <h2 className="text-2xl font-bold">Book Your Service</h2>
              <p className="text-blue-100 mt-1">Step {step} of 5</p>
            </div>
            <button 
              onClick={handleClose}
              className="p-2 hover:bg-white/20 rounded-full transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-4 flex gap-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <div 
                key={s}
                className={`flex-1 h-2 rounded-full transition-all duration-300 ${
                  s <= step ? 'bg-white' : 'bg-white/30'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {isSuccess ? (
            <div className="text-center py-12 animate-slide-up">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</h3>
              <p className="text-gray-600 mb-6">
                Your booking has been successfully confirmed. We've sent a confirmation email to {formData.customerEmail}
              </p>
              <div className="bg-gray-50 rounded-xl p-4 mb-6 text-center">
                <p className="text-sm text-gray-500 mb-1">Booking Reference</p>
                <p className="text-xl font-bold text-blue-600">BK-{Date.now().toString().slice(-8)}</p>
              </div>
              <button
                onClick={handleClose}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold rounded-full hover:shadow-lg transition-all duration-300"
              >
                Done
              </button>
            </div>
          ) : (
            <>
              {/* Step 1: Select Service */}
              {step === 1 && (
                <div className="space-y-4 animate-slide-up">
                  <h3 className="text-lg font-bold text-gray-900 text-center mb-4">Select Your Service</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {services.map((service) => (
                      <button
                        key={service.id}
                        onClick={() => setFormData({ ...formData, service: service.id })}
                        className={`p-4 rounded-xl border-2 transition-all duration-300 text-center ${
                          formData.service === service.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-blue-300'
                        }`}
                      >
                        <p className="font-semibold text-gray-900">{service.name}</p>
                        <p className="text-blue-600 font-bold">${service.price}</p>
                      </button>
                    ))}
                  </div>
                  
                  <div className="mt-6">
                    <h4 className="text-md font-semibold text-gray-900 text-center mb-3">Or Choose a Subscription Plan</h4>
                    <div className="space-y-2">
                      {plans.map((plan) => (
                        <button
                          key={plan.id}
                          onClick={() => setFormData({ ...formData, plan: plan.id })}
                          className={`w-full p-3 rounded-xl border-2 transition-all duration-300 flex items-center justify-between ${
                            formData.plan === plan.id
                              ? 'border-cyan-500 bg-cyan-50'
                              : 'border-gray-200 hover:border-cyan-300'
                          }`}
                        >
                          <span className="font-medium text-gray-900">{plan.name}</span>
                          <span className="text-cyan-600 font-bold">
                            {plan.price > 0 ? `$${plan.price}/mo` : 'Pay per service'}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Select Date & Time */}
              {step === 2 && (
                <div className="space-y-6 animate-slide-up">
                  <h3 className="text-lg font-bold text-gray-900 text-center mb-4">Select Date & Time</h3>
                  
                  <div className="text-center">
                    <label className="block text-gray-700 font-medium mb-2">Select Date</label>
                    <input
                      type="date"
                      min={getMinDate()}
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors text-center"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 font-medium mb-2 text-center">Select Time Slot</label>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {timeSlots.map((time) => (
                        <button
                          key={time}
                          onClick={() => setFormData({ ...formData, time })}
                          className={`p-3 rounded-xl border-2 transition-all duration-300 text-sm font-medium text-center ${
                            formData.time === time
                              ? 'border-blue-500 bg-blue-50 text-blue-700'
                              : 'border-gray-200 hover:border-blue-300'
                          }`}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Vehicle Information */}
              {step === 3 && (
                <div className="space-y-4 animate-slide-up">
                  <h3 className="text-lg font-bold text-gray-900 text-center mb-4">Vehicle Information</h3>
                  
                  <div className="text-center">
                    <label className="block text-gray-700 font-medium mb-2">Vehicle Type</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {vehicleTypes.map((type) => (
                        <button
                          key={type}
                          onClick={() => setFormData({ ...formData, vehicleType: type })}
                          className={`p-2 rounded-xl border-2 transition-all duration-300 text-sm text-center ${
                            formData.vehicleType === type
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-blue-300'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <label className="block text-gray-700 font-medium mb-2">Make</label>
                      <input
                        type="text"
                        placeholder="e.g., Toyota"
                        value={formData.vehicleMake}
                        onChange={(e) => setFormData({ ...formData, vehicleMake: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors text-center"
                      />
                    </div>
                    <div className="text-center">
                      <label className="block text-gray-700 font-medium mb-2">Model</label>
                      <input
                        type="text"
                        placeholder="e.g., Camry"
                        value={formData.vehicleModel}
                        onChange={(e) => setFormData({ ...formData, vehicleModel: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors text-center"
                      />
                    </div>
                  </div>
                  
                  <div className="text-center">
                    <label className="block text-gray-700 font-medium mb-2">License Plate</label>
                    <input
                      type="text"
                      placeholder="e.g., ABC-1234"
                      value={formData.vehiclePlate}
                      onChange={(e) => setFormData({ ...formData, vehiclePlate: e.target.value.toUpperCase() })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors text-center uppercase"
                    />
                  </div>
                </div>
              )}

              {/* Step 4: Customer Information */}
              {step === 4 && (
                <div className="space-y-4 animate-slide-up">
                  <h3 className="text-lg font-bold text-gray-900 text-center mb-4">Your Information</h3>
                  
                  <div className="text-center">
                    <label className="block text-gray-700 font-medium mb-2">Full Name</label>
                    <input
                      type="text"
                      placeholder="John Doe"
                      value={formData.customerName}
                      onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors text-center"
                    />
                  </div>
                  
                  <div className="text-center">
                    <label className="block text-gray-700 font-medium mb-2">Email Address</label>
                    <input
                      type="email"
                      placeholder="john@example.com"
                      value={formData.customerEmail}
                      onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors text-center"
                    />
                  </div>
                  
                  <div className="text-center">
                    <label className="block text-gray-700 font-medium mb-2">Phone Number</label>
                    <input
                      type="tel"
                      placeholder="+1 (555) 000-0000"
                      value={formData.customerPhone}
                      onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors text-center"
                    />
                  </div>
                  
                  <div className="text-center">
                    <label className="block text-gray-700 font-medium mb-2">Additional Notes (Optional)</label>
                    <textarea
                      placeholder="Any special requests or notes..."
                      value={formData.additionalNotes}
                      onChange={(e) => setFormData({ ...formData, additionalNotes: e.target.value })}
                      rows={3}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors resize-none text-center"
                    />
                  </div>
                </div>
              )}

              {/* Step 5: Review & Confirm */}
              {step === 5 && (
                <div className="space-y-4 animate-slide-up">
                  <h3 className="text-lg font-bold text-gray-900 text-center mb-4">Review Your Booking</h3>
                  
                  <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                    <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                      <span className="text-gray-600">Service</span>
                      <span className="font-semibold text-gray-900 text-right">
                        {services.find(s => s.id === formData.service)?.name}
                      </span>
                    </div>
                    <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                      <span className="text-gray-600">Plan</span>
                      <span className="font-semibold text-gray-900 text-right">
                        {plans.find(p => p.id === formData.plan)?.name}
                      </span>
                    </div>
                    <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                      <span className="text-gray-600">Date & Time</span>
                      <span className="font-semibold text-gray-900 text-right">
                        {new Date(formData.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} at {formData.time}
                      </span>
                    </div>
                    <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                      <span className="text-gray-600">Vehicle</span>
                      <span className="font-semibold text-gray-900 text-right">
                        {formData.vehicleMake} {formData.vehicleModel} ({formData.vehiclePlate})
                      </span>
                    </div>
                    <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                      <span className="text-gray-600">Vehicle Type</span>
                      <span className="font-semibold text-gray-900 text-right">{formData.vehicleType}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                      <span className="text-gray-600">Customer</span>
                      <span className="font-semibold text-gray-900 text-right">{formData.customerName}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                      <span className="text-gray-600">Contact</span>
                      <span className="font-semibold text-gray-900 text-right text-sm">{formData.customerEmail}</span>
                    </div>
                    {formData.additionalNotes && (
                      <div className="pt-2">
                        <span className="text-gray-600 block mb-1">Notes:</span>
                        <span className="text-gray-900 text-sm">{formData.additionalNotes}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white rounded-xl p-4 text-center">
                    <p className="text-blue-100 text-sm">Total Price</p>
                    <p className="text-3xl font-bold">${calculatePrice()}</p>
                    {formData.plan !== 'none' && (
                      <p className="text-blue-100 text-sm mt-1">per month (subscription)</p>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {!isSuccess && (
          <div className="p-6 bg-gray-50 border-t flex gap-4">
            {step > 1 && (
              <button
                onClick={() => setStep(step - 1)}
                className="flex-1 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-100 transition-colors"
              >
                Back
              </button>
            )}
            
            {step < 5 ? (
              <button
                onClick={() => setStep(step + 1)}
                disabled={!validateStep()}
                className={`flex-1 py-3 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold rounded-xl transition-all duration-300 ${
                  validateStep() ? 'hover:shadow-lg' : 'opacity-50 cursor-not-allowed'
                }`}
              >
                Continue
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-300 flex items-center justify-center"
              >
                {isSubmitting ? (
                  <svg className="w-6 h-6 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                ) : (
                  'Confirm Booking'
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
