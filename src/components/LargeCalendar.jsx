import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  IconButton, 
  Card, 
  CardContent, 
  CircularProgress, 
  Alert,
  Chip,
  Tooltip
} from '@mui/material';
import { ChevronLeft, ChevronRight } from '@mui/icons-material';
import apiService from '../services/api';
import './LargeCalendar.css';

const LargeCalendar = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [monthlyBookings, setMonthlyBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);

  // Days of the week
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  // Month names
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Format date for API (YYYY-MM)
  const formatMonthForApi = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  };

  // Get days in month
  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  // Get first day of month (0 = Sunday, 1 = Monday, etc.)
  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  // Get bookings for a specific date
  const getBookingsForDate = (dateNum) => {
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(dateNum).padStart(2, '0')}`;
    
    return monthlyBookings.filter(booking => {
      const checkInDate = new Date(booking.checkIn).toISOString().split('T')[0];
      const checkOutDate = new Date(booking.checkOut).toISOString().split('T')[0];
      
      // Check if the date falls within the booking period
      return dateStr >= checkInDate && dateStr < checkOutDate;
    });
  };

  // Get booking status color
  const getBookingColor = (booking) => {
    if (booking.status === 'cancelled') return '#f44336';
    if (booking.paymentStatus === 'confirmed') return '#4caf50';
    if (booking.paymentStatus === 'pending') return '#ff9800';
    return '#2196f3';
  };

  // Fetch bookings for the current month
  const fetchMonthlyBookings = async (date) => {
    setLoading(true);
    setError(null);
    try {
      const monthStr = formatMonthForApi(date);
      console.log('Fetching bookings for month:', monthStr);
      
      const response = await apiService.getMonthlyBookings(monthStr);
      const bookingsData = response.data || response.bookings || response;
      
      console.log('Monthly bookings received:', bookingsData);
      setMonthlyBookings(Array.isArray(bookingsData) ? bookingsData : []);
    } catch (err) {
      console.error('Failed to fetch monthly bookings:', err);
      setError(err.message || 'Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  // Handle month navigation
  const handlePrevMonth = () => {
    const newMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1);
    setCurrentMonth(newMonth);
    setSelectedDate(null);
  };

  const handleNextMonth = () => {
    const newMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1);
    setCurrentMonth(newMonth);
    setSelectedDate(null);
  };

  // Handle date click
  const handleDateClick = (dateNum) => {
    const clickedDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), dateNum);
    setSelectedDate(clickedDate);
  };

  // Generate calendar grid
  const generateCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentMonth);
    const firstDay = getFirstDayOfMonth(currentMonth);
    const days = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(
        <div key={`empty-${i}`} className="calendar-day empty">
        </div>
      );
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dayBookings = getBookingsForDate(day);
      const isToday = new Date().toDateString() === new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day).toDateString();
      const isSelected = selectedDate && selectedDate.getDate() === day;

      days.push(
        <div
          key={day}
          className={`calendar-day ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''} ${dayBookings.length > 0 ? 'has-bookings' : ''}`}
          onClick={() => handleDateClick(day)}
        >
          <div className="day-number">{day}</div>
          <div className="day-bookings">
            {dayBookings.slice(0, 3).map((booking, index) => (
              <Tooltip
                key={booking._id || index}
                title={
                  <div>
                    <div><strong>{booking.roomName || 'Room'}</strong></div>
                    <div>{booking.name} {booking.surname}</div>
                    <div>Check-in: {new Date(booking.checkIn).toLocaleDateString()}</div>
                    <div>Check-out: {new Date(booking.checkOut).toLocaleDateString()}</div>
                    <div>Status: {booking.paymentStatus}</div>
                  </div>
                }
              >
                <div
                  className="booking-indicator"
                  style={{ backgroundColor: getBookingColor(booking) }}
                >
                  <span className="booking-text">
                    {booking.roomName?.substring(0, 10) || 'Room'}
                  </span>
                </div>
              </Tooltip>
            ))}
            {dayBookings.length > 3 && (
              <div className="more-bookings">
                +{dayBookings.length - 3} more
              </div>
            )}
          </div>
        </div>
      );
    }

    return days;
  };

  // Load bookings when month changes
  useEffect(() => {
    fetchMonthlyBookings(currentMonth);
  }, [currentMonth]);

  return (
    <div className="large-calendar">
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Calendar Header */}
      <div className="calendar-header">
        <IconButton onClick={handlePrevMonth} className="nav-button">
          <ChevronLeft fontSize="large" />
        </IconButton>
        
        <Typography variant="h4" className="month-title">
          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </Typography>
        
        <IconButton onClick={handleNextMonth} className="nav-button">
          <ChevronRight fontSize="large" />
        </IconButton>
      </div>

      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" height="400px">
          <CircularProgress size={60} />
        </Box>
      ) : (
        <>
          {/* Days of Week Header */}
          <div className="calendar-days-header">
            {daysOfWeek.map(day => (
              <div key={day} className="day-header">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="calendar-grid">
            {generateCalendarDays()}
          </div>
        </>
      )}

      {/* Selected Date Details */}
      {selectedDate && (
        <Card className="selected-date-details" sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Bookings for {selectedDate.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </Typography>
            
            {(() => {
              const dayBookings = getBookingsForDate(selectedDate.getDate());
              
              if (dayBookings.length === 0) {
                return (
                  <Typography color="text.secondary">
                    No bookings for this date.
                  </Typography>
                );
              }

              return (
                <div className="booking-details-list">
                  {dayBookings.map((booking, index) => (
                    <Card key={booking._id || index} variant="outlined" sx={{ mb: 2 }}>
                      <CardContent sx={{ p: 2 }}>
                        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
                          <Typography variant="subtitle1" fontWeight="bold">
                            {booking.roomName || 'Room'}
                          </Typography>
                          <Chip 
                            label={booking.paymentStatus || 'pending'} 
                            color={
                              booking.paymentStatus === 'confirmed' ? 'success' : 
                              booking.paymentStatus === 'pending' ? 'warning' : 'default'
                            }
                            size="small"
                          />
                        </Box>
                        
                        <Typography variant="body2" gutterBottom>
                          <strong>Guest:</strong> {booking.name} {booking.surname}
                        </Typography>
                        
                        <Typography variant="body2" gutterBottom>
                          <strong>Email:</strong> {booking.email}
                        </Typography>
                        
                        <Typography variant="body2" gutterBottom>
                          <strong>Phone:</strong> {booking.phone || 'N/A'}
                        </Typography>
                        
                        <Typography variant="body2" gutterBottom>
                          <strong>Check-in:</strong> {new Date(booking.checkIn).toLocaleDateString()}
                        </Typography>
                        
                        <Typography variant="body2" gutterBottom>
                          <strong>Check-out:</strong> {new Date(booking.checkOut).toLocaleDateString()}
                        </Typography>
                        
                        <Typography variant="subtitle2" color="primary" mt={1}>
                          <strong>Total:</strong> ₦{booking.totalAmount?.toLocaleString() || 'N/A'}
                        </Typography>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              );
            })()}
          </CardContent>
        </Card>
      )}

      {/* Legend */}
      <Card sx={{ mt: 2 }}>
        <CardContent>
          <Typography variant="subtitle2" gutterBottom>
            Status Legend:
          </Typography>
          <Box display="flex" gap={2} flexWrap="wrap">
            <Box display="flex" alignItems="center" gap={1}>
              <Box sx={{ width: 16, height: 16, backgroundColor: '#4caf50', borderRadius: 1 }} />
              <Typography variant="body2">Payment Confirmed</Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={1}>
              <Box sx={{ width: 16, height: 16, backgroundColor: '#ff9800', borderRadius: 1 }} />
              <Typography variant="body2">Payment Pending</Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={1}>
              <Box sx={{ width: 16, height: 16, backgroundColor: '#f44336', borderRadius: 1 }} />
              <Typography variant="body2">Cancelled</Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={1}>
              <Box sx={{ width: 16, height: 16, backgroundColor: '#2196f3', borderRadius: 1 }} />
              <Typography variant="body2">Default</Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </div>
  );
};

export default LargeCalendar;
