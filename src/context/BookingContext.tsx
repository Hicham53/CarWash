import { createContext, useContext, useState, ReactNode } from 'react';

export interface Booking {
  id: string;
  service: string;
  plan: string;
  date: string;
  time: string;
  vehicleType: string;
  vehicleMake: string;
  vehicleModel: string;
  vehiclePlate: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notes: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
  totalPrice: number;
}

interface BookingContextType {
  isBookingModalOpen: boolean;
  openBookingModal: (preselectedService?: string, preselectedPlan?: string) => void;
  closeBookingModal: () => void;
  bookings: Booking[];
  addBooking: (booking: Omit<Booking, 'id' | 'status' | 'createdAt'>) => void;
  cancelBooking: (id: string) => void;
  updateBookingStatus: (id: string, status: Booking['status']) => void;
  deleteBooking: (id: string) => void;
  refreshBookings: () => void;
  addDemoBooking: () => void;
  preselectedService: string;
  preselectedPlan: string;
  isMyBookingsOpen: boolean;
  openMyBookings: () => void;
  closeMyBookings: () => void;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isMyBookingsOpen, setIsMyBookingsOpen] = useState(false);
  const [preselectedService, setPreselectedService] = useState('');
  const [preselectedPlan, setPreselectedPlan] = useState('');
  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem('sparklewash_bookings');
    return saved ? JSON.parse(saved) : [];
  });

  const openBookingModal = (service: string = '', plan: string = '') => {
    setPreselectedService(service);
    setPreselectedPlan(plan);
    setIsBookingModalOpen(true);
  };

  const closeBookingModal = () => {
    setIsBookingModalOpen(false);
    setPreselectedService('');
    setPreselectedPlan('');
  };

  const openMyBookings = () => setIsMyBookingsOpen(true);
  const closeMyBookings = () => setIsMyBookingsOpen(false);

  const refreshBookings = () => {
    const saved = localStorage.getItem('sparklewash_bookings');
    if (saved) {
      setBookings(JSON.parse(saved));
    }
  };

  const addDemoBooking = () => {
    const demoNames = ['John Smith', 'Sarah Johnson', 'Mike Williams', 'Emily Brown', 'David Wilson'];
    const demoServices = ['Exterior Wash', 'Full Detailing', 'Interior Detailing', 'Ceramic Coating', 'Paint Protection'];
    const demoPlans = ['', 'Basic Plan', 'Premium Plan', 'Ultimate Plan'];
    const demoVehicles = ['Sedan', 'SUV', 'Truck', 'Luxury Vehicle', 'Sports Car'];
    const demoMakes = ['Toyota', 'Honda', 'BMW', 'Mercedes', 'Tesla', 'Ford'];
    const demoModels = ['Camry', 'Civic', 'Model 3', 'X5', 'F-150', 'Accord'];
    const demoStatuses: ('pending' | 'confirmed' | 'completed' | 'cancelled')[] = ['pending', 'confirmed', 'completed', 'cancelled'];
    
    const randomDate = new Date();
    randomDate.setDate(randomDate.getDate() + Math.floor(Math.random() * 14));
    
    const randomName = demoNames[Math.floor(Math.random() * demoNames.length)];
    const randomEmail = randomName.toLowerCase().replace(' ', '.') + '@email.com';
    
    const newBooking: Booking = {
      id: `BK-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      service: demoServices[Math.floor(Math.random() * demoServices.length)],
      plan: demoPlans[Math.floor(Math.random() * demoPlans.length)],
      date: randomDate.toISOString().split('T')[0],
      time: `${9 + Math.floor(Math.random() * 9)}:00 ${Math.random() > 0.5 ? 'AM' : 'PM'}`,
      vehicleType: demoVehicles[Math.floor(Math.random() * demoVehicles.length)],
      vehicleMake: demoMakes[Math.floor(Math.random() * demoMakes.length)],
      vehicleModel: demoModels[Math.floor(Math.random() * demoModels.length)],
      vehiclePlate: `${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: randomName,
      customerEmail: randomEmail,
      customerPhone: `+1 (${Math.floor(200 + Math.random() * 800)}) ${Math.floor(100 + Math.random() * 900)}-${Math.floor(1000 + Math.random() * 9000)}`,
      notes: Math.random() > 0.5 ? 'Please be extra careful with the paint' : '',
      status: demoStatuses[Math.floor(Math.random() * demoStatuses.length)],
      createdAt: new Date().toISOString(),
      totalPrice: Math.floor(25 + Math.random() * 175),
    };
    
    const updatedBookings = [...bookings, newBooking];
    setBookings(updatedBookings);
    localStorage.setItem('sparklewash_bookings', JSON.stringify(updatedBookings));
  };

  const addBooking = (bookingData: Omit<Booking, 'id' | 'status' | 'createdAt'>) => {
    const newBooking: Booking = {
      ...bookingData,
      id: `BK-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };
    const updatedBookings = [...bookings, newBooking];
    setBookings(updatedBookings);
    localStorage.setItem('sparklewash_bookings', JSON.stringify(updatedBookings));
  };

  const cancelBooking = (id: string) => {
    const updatedBookings = bookings.map(b => 
      b.id === id ? { ...b, status: 'cancelled' as const } : b
    );
    setBookings(updatedBookings);
    localStorage.setItem('sparklewash_bookings', JSON.stringify(updatedBookings));
  };

  const updateBookingStatus = (id: string, status: Booking['status']) => {
    const updatedBookings = bookings.map(b => 
      b.id === id ? { ...b, status } : b
    );
    setBookings(updatedBookings);
    localStorage.setItem('sparklewash_bookings', JSON.stringify(updatedBookings));
  };

  const deleteBooking = (id: string) => {
    const updatedBookings = bookings.filter(b => b.id !== id);
    setBookings(updatedBookings);
    localStorage.setItem('sparklewash_bookings', JSON.stringify(updatedBookings));
  };

  return (
    <BookingContext.Provider value={{
      isBookingModalOpen,
      openBookingModal,
      closeBookingModal,
      bookings,
      addBooking,
      cancelBooking,
      updateBookingStatus,
      deleteBooking,
      refreshBookings,
      addDemoBooking,
      preselectedService,
      preselectedPlan,
      isMyBookingsOpen,
      openMyBookings,
      closeMyBookings,
    }}>
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const context = useContext(BookingContext);
  if (context === undefined) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return context;
}
