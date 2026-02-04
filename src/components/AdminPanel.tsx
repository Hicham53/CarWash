import React, { useState, useEffect } from 'react';
import { useAdmin } from '../contexts/AdminContext';

interface Booking {
  id: string;
  service: string;
  plan: string;
  date: string;
  time: string;
  vehicleInfo: {
    type: string;
    make: string;
    model: string;
    plateNumber: string;
  };
  customerInfo: {
    name: string;
    email: string;
    phone: string;
  };
  notes: string;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
}

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ isOpen, onClose }) => {
  const { admin, adminLogout } = useAdmin();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  // Load bookings
  useEffect(() => {
    if (isOpen) {
      loadBookings();
    }
  }, [isOpen]);

  const loadBookings = () => {
    const saved = localStorage.getItem('sparklewash_bookings');
    if (saved) {
      const parsed = JSON.parse(saved);
      setBookings(parsed);
      setFilteredBookings(parsed);
    }
  };

  // Filter bookings
  useEffect(() => {
    let result = [...bookings];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(b =>
        b.customerInfo.name.toLowerCase().includes(term) ||
        b.customerInfo.email.toLowerCase().includes(term) ||
        b.customerInfo.phone.includes(term) ||
        b.vehicleInfo.plateNumber.toLowerCase().includes(term) ||
        b.id.toLowerCase().includes(term)
      );
    }

    if (statusFilter !== 'all') {
      result = result.filter(b => b.status === statusFilter);
    }

    if (dateFilter !== 'all') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      result = result.filter(b => {
        const bookingDate = new Date(b.date);
        bookingDate.setHours(0, 0, 0, 0);
        
        switch (dateFilter) {
          case 'today':
            return bookingDate.getTime() === today.getTime();
          case 'week':
            const weekAgo = new Date(today);
            weekAgo.setDate(weekAgo.getDate() - 7);
            return bookingDate >= weekAgo;
          case 'month':
            const monthAgo = new Date(today);
            monthAgo.setMonth(monthAgo.getMonth() - 1);
            return bookingDate >= monthAgo;
          default:
            return true;
        }
      });
    }

    result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    setFilteredBookings(result);
  }, [bookings, searchTerm, statusFilter, dateFilter]);

  const updateStatus = (id: string, newStatus: Booking['status']) => {
    const updated = bookings.map(b => 
      b.id === id ? { ...b, status: newStatus } : b
    );
    setBookings(updated);
    localStorage.setItem('sparklewash_bookings', JSON.stringify(updated));
    if (selectedBooking?.id === id) {
      setSelectedBooking({ ...selectedBooking, status: newStatus });
    }
  };

  const deleteBooking = (id: string) => {
    const updated = bookings.filter(b => b.id !== id);
    setBookings(updated);
    localStorage.setItem('sparklewash_bookings', JSON.stringify(updated));
    setShowDeleteConfirm(null);
    if (selectedBooking?.id === id) {
      setSelectedBooking(null);
    }
  };

  const addDemoBooking = () => {
    const services = ['Exterior Wash', 'Interior Cleaning', 'Full Detailing', 'Premium Wash', 'Express Wash'];
    const names = ['John Smith', 'Sarah Johnson', 'Mike Williams', 'Emily Brown', 'David Wilson'];
    const statuses: Booking['status'][] = ['pending', 'confirmed', 'completed', 'cancelled'];
    
    const randomDate = new Date();
    randomDate.setDate(randomDate.getDate() + Math.floor(Math.random() * 14) - 7);
    
    const newBooking: Booking = {
      id: `BK${Date.now()}`,
      service: services[Math.floor(Math.random() * services.length)],
      plan: Math.random() > 0.5 ? 'One-Time' : 'Premium Plan',
      date: randomDate.toISOString().split('T')[0],
      time: `${9 + Math.floor(Math.random() * 9)}:00 ${Math.random() > 0.5 ? 'AM' : 'PM'}`,
      vehicleInfo: {
        type: ['Sedan', 'SUV', 'Truck'][Math.floor(Math.random() * 3)],
        make: ['Toyota', 'Honda', 'Ford', 'BMW'][Math.floor(Math.random() * 4)],
        model: ['Camry', 'Civic', 'F-150', 'X5'][Math.floor(Math.random() * 4)],
        plateNumber: `ABC${Math.floor(Math.random() * 9000 + 1000)}`,
      },
      customerInfo: {
        name: names[Math.floor(Math.random() * names.length)],
        email: `customer${Math.floor(Math.random() * 100)}@email.com`,
        phone: `(555) ${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 9000 + 1000)}`,
      },
      notes: '',
      totalPrice: Math.floor(Math.random() * 100 + 30),
      status: statuses[Math.floor(Math.random() * statuses.length)],
      createdAt: new Date().toISOString(),
    };

    const updated = [...bookings, newBooking];
    setBookings(updated);
    localStorage.setItem('sparklewash_bookings', JSON.stringify(updated));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Stats
  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === 'pending').length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    completed: bookings.filter(b => b.status === 'completed').length,
    cancelled: bookings.filter(b => b.status === 'cancelled').length,
    revenue: bookings.filter(b => b.status !== 'cancelled').reduce((sum, b) => sum + b.totalPrice, 0),
  };

  if (!isOpen || !admin) return null;

  return (
    <div className="fixed inset-0 z-50 bg-gray-900 text-white overflow-auto animate-fadeIn">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-center md:text-left">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-pink-500 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold">Admin Dashboard</h1>
                <p className="text-gray-400 text-sm">Logged in as: {admin.username} ({admin.role})</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={addDemoBooking}
                className="px-4 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors text-sm"
              >
                + Add Demo
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 transition-colors text-sm"
              >
                Back to Site
              </button>
              <button
                onClick={() => { adminLogout(); onClose(); }}
                className="px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors text-sm"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          <div className="bg-gray-800 rounded-xl p-4 text-center">
            <p className="text-3xl font-bold text-white">{stats.total}</p>
            <p className="text-gray-400 text-sm">Total</p>
          </div>
          <div className="bg-gray-800 rounded-xl p-4 text-center">
            <p className="text-3xl font-bold text-yellow-400">{stats.pending}</p>
            <p className="text-gray-400 text-sm">Pending</p>
          </div>
          <div className="bg-gray-800 rounded-xl p-4 text-center">
            <p className="text-3xl font-bold text-green-400">{stats.confirmed}</p>
            <p className="text-gray-400 text-sm">Confirmed</p>
          </div>
          <div className="bg-gray-800 rounded-xl p-4 text-center">
            <p className="text-3xl font-bold text-blue-400">{stats.completed}</p>
            <p className="text-gray-400 text-sm">Completed</p>
          </div>
          <div className="bg-gray-800 rounded-xl p-4 text-center">
            <p className="text-3xl font-bold text-red-400">{stats.cancelled}</p>
            <p className="text-gray-400 text-sm">Cancelled</p>
          </div>
          <div className="bg-gray-800 rounded-xl p-4 text-center">
            <p className="text-3xl font-bold text-green-400">${stats.revenue}</p>
            <p className="text-gray-400 text-sm">Revenue</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-gray-800 rounded-xl p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <input
              type="text"
              placeholder="Search by name, email, phone, plate, or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
          </div>
        </div>

        {/* Bookings Table */}
        <div className="bg-gray-800 rounded-xl overflow-hidden">
          {filteredBookings.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <p className="text-gray-400 mb-4">No bookings found</p>
              <button
                onClick={addDemoBooking}
                className="px-6 py-2 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 transition-colors"
              >
                Add Demo Booking
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-700">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">ID</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Customer</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Service</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Date & Time</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Vehicle</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Price</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Status</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {filteredBookings.map((booking) => (
                    <tr 
                      key={booking.id} 
                      className="hover:bg-gray-750 cursor-pointer transition-colors"
                      onClick={() => setSelectedBooking(booking)}
                    >
                      <td className="px-4 py-3 text-sm text-gray-300">{booking.id.slice(-8)}</td>
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-white">{booking.customerInfo.name}</p>
                        <p className="text-xs text-gray-400">{booking.customerInfo.email}</p>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-300">{booking.service}</td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-white">{new Date(booking.date).toLocaleDateString()}</p>
                        <p className="text-xs text-gray-400">{booking.time}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-white">{booking.vehicleInfo.make} {booking.vehicleInfo.model}</p>
                        <p className="text-xs text-gray-400">{booking.vehicleInfo.plateNumber}</p>
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-green-400">${booking.totalPrice}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                          {booking.status}
                        </span>
                      </td>
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-center gap-2">
                          <select
                            value={booking.status}
                            onChange={(e) => updateStatus(booking.id, e.target.value as Booking['status'])}
                            className="px-2 py-1 bg-gray-700 border border-gray-600 rounded text-xs text-white"
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                          <button
                            onClick={() => setShowDeleteConfirm(booking.id)}
                            className="p-1 text-red-400 hover:text-red-300 transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Booking Detail Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70" onClick={() => setSelectedBooking(null)}>
          <div className="bg-gray-800 rounded-xl max-w-lg w-full p-6 animate-slideUp" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold">Booking Details</h3>
              <button onClick={() => setSelectedBooking(null)} className="text-gray-400 hover:text-white">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-gray-700 rounded-lg">
                <span className="text-gray-400">Booking ID</span>
                <span className="font-mono text-sm">{selectedBooking.id}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-700 rounded-lg">
                <span className="text-gray-400">Status</span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedBooking.status)}`}>
                  {selectedBooking.status}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-700 rounded-lg">
                <span className="text-gray-400">Service</span>
                <span>{selectedBooking.service}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-700 rounded-lg">
                <span className="text-gray-400">Plan</span>
                <span>{selectedBooking.plan}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-700 rounded-lg">
                <span className="text-gray-400">Date & Time</span>
                <span>{new Date(selectedBooking.date).toLocaleDateString()} at {selectedBooking.time}</span>
              </div>
              <div className="p-3 bg-gray-700 rounded-lg">
                <p className="text-gray-400 mb-2">Customer</p>
                <p className="font-semibold">{selectedBooking.customerInfo.name}</p>
                <p className="text-sm text-gray-400">{selectedBooking.customerInfo.email}</p>
                <p className="text-sm text-gray-400">{selectedBooking.customerInfo.phone}</p>
              </div>
              <div className="p-3 bg-gray-700 rounded-lg">
                <p className="text-gray-400 mb-2">Vehicle</p>
                <p className="font-semibold">{selectedBooking.vehicleInfo.type} - {selectedBooking.vehicleInfo.make} {selectedBooking.vehicleInfo.model}</p>
                <p className="text-sm text-gray-400">Plate: {selectedBooking.vehicleInfo.plateNumber}</p>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-700 rounded-lg">
                <span className="text-gray-400">Total Price</span>
                <span className="text-2xl font-bold text-green-400">${selectedBooking.totalPrice}</span>
              </div>
              {selectedBooking.notes && (
                <div className="p-3 bg-gray-700 rounded-lg">
                  <p className="text-gray-400 mb-2">Notes</p>
                  <p className="text-sm">{selectedBooking.notes}</p>
                </div>
              )}
            </div>

            <div className="mt-6 flex gap-3">
              <select
                value={selectedBooking.status}
                onChange={(e) => updateStatus(selectedBooking.id, e.target.value as Booking['status'])}
                className="flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <button
                onClick={() => setShowDeleteConfirm(selectedBooking.id)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-black/70">
          <div className="bg-gray-800 rounded-xl p-6 max-w-sm w-full text-center animate-zoom">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold mb-2">Delete Booking?</h3>
            <p className="text-gray-400 mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteBooking(showDeleteConfirm)}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
