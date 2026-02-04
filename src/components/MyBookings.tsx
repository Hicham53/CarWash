import { useBooking } from '../context/BookingContext';

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  completed: 'bg-blue-100 text-blue-800',
  cancelled: 'bg-red-100 text-red-800',
};

const statusIcons = {
  pending: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  confirmed: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  completed: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  ),
  cancelled: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
};

export function MyBookings() {
  const { isMyBookingsOpen, closeMyBookings, bookings, cancelBooking } = useBooking();

  if (!isMyBookingsOpen) return null;

  const sortedBookings = [...bookings].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
        onClick={closeMyBookings}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white p-6">
          <div className="flex items-center justify-between">
            <div className="text-center flex-1">
              <h2 className="text-2xl font-bold">My Bookings</h2>
              <p className="text-blue-100 mt-1">{bookings.length} booking(s) found</p>
            </div>
            <button 
              onClick={closeMyBookings}
              className="p-2 hover:bg-white/20 rounded-full transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[70vh]">
          {sortedBookings.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No Bookings Yet</h3>
              <p className="text-gray-600 mb-6">You haven't made any bookings yet. Book your first car wash now!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedBookings.map((booking) => (
                <div 
                  key={booking.id}
                  className={`bg-gray-50 rounded-xl p-4 border-l-4 transition-all duration-300 hover:shadow-lg ${
                    booking.status === 'confirmed' ? 'border-green-500' :
                    booking.status === 'pending' ? 'border-yellow-500' :
                    booking.status === 'completed' ? 'border-blue-500' :
                    'border-red-500'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1 text-center md:text-left">
                      <div className="flex flex-col md:flex-row md:items-center gap-2 mb-2 justify-center md:justify-start">
                        <h4 className="font-bold text-gray-900">{booking.service.charAt(0).toUpperCase() + booking.service.slice(1)} Service</h4>
                        <span className={`inline-flex items-center justify-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${statusColors[booking.status]}`}>
                          {statusIcons[booking.status]}
                          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-gray-600">
                        <div className="text-center">
                          <span className="block text-gray-400">Date</span>
                          <span className="font-medium">{new Date(booking.date).toLocaleDateString()}</span>
                        </div>
                        <div className="text-center">
                          <span className="block text-gray-400">Time</span>
                          <span className="font-medium">{booking.time}</span>
                        </div>
                        <div className="text-center">
                          <span className="block text-gray-400">Vehicle</span>
                          <span className="font-medium">{booking.vehicleMake} {booking.vehicleModel}</span>
                        </div>
                        <div className="text-center">
                          <span className="block text-gray-400">Price</span>
                          <span className="font-bold text-blue-600">${booking.totalPrice}</span>
                        </div>
                      </div>
                      
                      <div className="mt-2 text-xs text-gray-400 text-center md:text-left">
                        Booking ID: {booking.id}
                      </div>
                    </div>
                    
                    {booking.status === 'confirmed' && (
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => {
                            if (confirm('Are you sure you want to cancel this booking?')) {
                              cancelBooking(booking.id);
                            }
                          }}
                          className="px-4 py-2 bg-red-100 text-red-600 font-medium rounded-lg hover:bg-red-200 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
