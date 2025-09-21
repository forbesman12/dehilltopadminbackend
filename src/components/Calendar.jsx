import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  IconButton,
  Tooltip
} from '@mui/material';
import { ChevronLeft, ChevronRight, Person, Phone, Email, Close } from '@mui/icons-material';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import apiService from '../services/api';

function Calendar({ open, onClose, isFullPage = false }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [monthlyBookings, setMonthlyBookings] = useState([]);
  const [selectedDateBookings, setSelectedDateBookings] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Format date for API (YYYY-MM)
  const formatMonthForApi = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  };

  // Format date for display
  const formatDateForDisplay = (date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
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

  // Handle date selection
  const handleDateSelect = (selectInfo) => {
    const selectedDate = new Date(selectInfo.start);
    const dateStr = selectedDate.toISOString().split('T')[0];
    
    console.log('Date selected:', dateStr);
    setSelectedDate(selectedDate);

    // Filter bookings for the selected date
    const dayBookings = monthlyBookings.filter(booking => {
      const checkInDate = new Date(booking.checkIn).toISOString().split('T')[0];
      const checkOutDate = new Date(booking.checkOut).toISOString().split('T')[0];
      
      // Check if the selected date falls within the booking period
      return dateStr >= checkInDate && dateStr < checkOutDate;
    });

    console.log('Bookings for selected date:', dayBookings);
    setSelectedDateBookings(dayBookings);
  };

  // Handle month navigation
  const handleMonthChange = (direction) => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(currentMonth.getMonth() + direction);
    setCurrentMonth(newMonth);
    setSelectedDate(null);
    setSelectedDateBookings([]);
  };

  // Prepare calendar events from bookings
  const getCalendarEvents = () => {
    return monthlyBookings.map(booking => ({
      id: booking._id,
      title: `${booking.roomName || 'Room'} - ${booking.name || 'Guest'}`,
      start: booking.checkIn,
      end: booking.checkOut,
      backgroundColor: getEventColor(booking.status, booking.paymentStatus),
      borderColor: getEventColor(booking.status, booking.paymentStatus),
      textColor: '#fff',
      extendedProps: {
        booking
      }
    }));
  };

  // Get color based on booking status
  const getEventColor = (status, paymentStatus) => {
    if (status === 'cancelled') return '#f44336'; // Red
    if (paymentStatus === 'confirmed') return '#4caf50'; // Green
    if (paymentStatus === 'pending') return '#ff9800'; // Orange
    return '#2196f3'; // Blue (default)
  };

  // Get status chip color
  const getStatusChipColor = (status) => {
    switch (status) {
      case 'confirmed': return 'success';
      case 'pending': return 'warning';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  // Load bookings when month changes
  useEffect(() => {
    if (open) {
      fetchMonthlyBookings(currentMonth);
    }
  }, [open, currentMonth]);

  // Reset state when dialog closes
  useEffect(() => {
    if (!open) {
      setSelectedDate(null);
      setSelectedDateBookings([]);
      setError(null);
    }
  }, [open]);

  // If it's full page mode, render content directly without Dialog wrapper
  if (isFullPage) {
    return (
      <div className="calendar-full-page">
        <div className="calendar-content">
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Grid container spacing={2} sx={{ height: '100%' }}>
            {/* Calendar Section - Full Width */}
            <Grid item xs={12} md={selectedDateBookings.length > 0 ? 8 : 12}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ height: '100%', p: 1 }}>
                  {/* Month Navigation */}
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <IconButton onClick={() => handleMonthChange(-1)}>
                      <ChevronLeft />
                    </IconButton>
                    <Typography variant="h6">
                      {currentMonth.toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}
                    </Typography>
                    <IconButton onClick={() => handleMonthChange(1)}>
                      <ChevronRight />
                    </IconButton>
                  </Box>

                  {loading ? (
                    <Box display="flex" justifyContent="center" alignItems="center" height="400px">
                      <CircularProgress />
                    </Box>
                  ) : (
                    <Box sx={{ height: 'calc(100% - 80px)' }}>
                      <FullCalendar
                        plugins={[dayGridPlugin]}
                        initialView="dayGridMonth"
                        date={currentMonth}
                        events={getCalendarEvents()}
                        selectable={true}
                        selectMirror={true}
                        dayMaxEvents={3}
                        weekends={true}
                        select={handleDateSelect}
                        eventClick={(clickInfo) => {
                          const booking = clickInfo.event.extendedProps.booking;
                          console.log('Event clicked:', booking);
                        }}
                        height="100%"
                        headerToolbar={false}
                        dayHeaderFormat={{ weekday: 'short' }}
                      />
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Selected Date Bookings Section */}
            {selectedDateBookings.length > 0 && (
              <Grid item xs={12} md={4}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Bookings for {selectedDate && formatDateForDisplay(selectedDate)}
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    
                    <Box sx={{ maxHeight: '500px', overflowY: 'auto' }}>
                      {selectedDateBookings.map((booking, index) => (
                        <Card 
                          key={booking._id || index} 
                          variant="outlined" 
                          sx={{ mb: 2, p: 1 }}
                        >
                          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                            <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
                              <Typography variant="subtitle1" fontWeight="bold">
                                {booking.roomName || 'Room'}
                              </Typography>
                              <Chip 
                                label={booking.paymentStatus || 'pending'} 
                                color={getStatusChipColor(booking.paymentStatus)}
                                size="small"
                              />
                            </Box>
                            
                            <Box display="flex" alignItems="center" gap={1} mb={1}>
                              <Person fontSize="small" color="action" />
                              <Typography variant="body2">
                                {booking.name} {booking.surname}
                              </Typography>
                            </Box>
                            
                            <Box display="flex" alignItems="center" gap={1} mb={1}>
                              <Email fontSize="small" color="action" />
                              <Typography variant="body2">
                                {booking.email}
                              </Typography>
                            </Box>
                            
                            <Box display="flex" alignItems="center" gap={1} mb={1}>
                              <Phone fontSize="small" color="action" />
                              <Typography variant="body2">
                                {booking.phone || 'N/A'}
                              </Typography>
                            </Box>
                            
                            <Typography variant="body2" color="text.secondary">
                              Check-in: {new Date(booking.checkIn).toLocaleDateString()}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Check-out: {new Date(booking.checkOut).toLocaleDateString()}
                            </Typography>
                            
                            <Typography variant="subtitle2" mt={1} color="primary">
                              Total: ₦{booking.totalAmount?.toLocaleString() || 'N/A'}
                            </Typography>
                          </CardContent>
                        </Card>
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            )}
          </Grid>

          {/* Legend */}
          <Box mt={2}>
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
          </Box>
        </div>
      </div>
    );
  }

  // Modal mode (original)
  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="lg" 
      fullWidth
      PaperProps={{ sx: { height: '90vh' } }}
    >
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h5">Booking Calendar</Typography>
          <IconButton onClick={onClose}>
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Box sx={{ height: '100%' }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Grid container spacing={2} sx={{ height: '100%' }}>
            {/* Calendar Section */}
            <Grid item xs={12} md={selectedDateBookings.length > 0 ? 8 : 12}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ height: '100%', p: 1 }}>
                  {/* Month Navigation */}
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <IconButton onClick={() => handleMonthChange(-1)}>
                      <ChevronLeft />
                    </IconButton>
                    <Typography variant="h6">
                      {currentMonth.toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}
                    </Typography>
                    <IconButton onClick={() => handleMonthChange(1)}>
                      <ChevronRight />
                    </IconButton>
                  </Box>

                  {loading ? (
                    <Box display="flex" justifyContent="center" alignItems="center" height="400px">
                      <CircularProgress />
                    </Box>
                  ) : (
                    <Box sx={{ height: 'calc(100% - 80px)' }}>
                      <FullCalendar
                        plugins={[dayGridPlugin]}
                        initialView="dayGridMonth"
                        date={currentMonth}
                        events={getCalendarEvents()}
                        selectable={true}
                        selectMirror={true}
                        dayMaxEvents={3}
                        weekends={true}
                        select={handleDateSelect}
                        eventClick={(clickInfo) => {
                          const booking = clickInfo.event.extendedProps.booking;
                          console.log('Event clicked:', booking);
                          // You can add more detailed booking view here
                        }}
                        height="100%"
                        headerToolbar={false} // We handle navigation manually
                        dayHeaderFormat={{ weekday: 'short' }}
                      />
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Selected Date Bookings Section */}
            {selectedDateBookings.length > 0 && (
              <Grid item xs={12} md={4}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Bookings for {selectedDate && formatDateForDisplay(selectedDate)}
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    
                    <Box sx={{ maxHeight: '500px', overflowY: 'auto' }}>
                      {selectedDateBookings.map((booking, index) => (
                        <Card 
                          key={booking._id || index} 
                          variant="outlined" 
                          sx={{ mb: 2, p: 1 }}
                        >
                          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                            <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
                              <Typography variant="subtitle1" fontWeight="bold">
                                {booking.roomName || 'Room'}
                              </Typography>
                              <Chip 
                                label={booking.paymentStatus || 'pending'} 
                                color={getStatusChipColor(booking.paymentStatus)}
                                size="small"
                              />
                            </Box>
                            
                            <Box display="flex" alignItems="center" gap={1} mb={1}>
                              <Person fontSize="small" color="action" />
                              <Typography variant="body2">
                                {booking.name} {booking.surname}
                              </Typography>
                            </Box>
                            
                            <Box display="flex" alignItems="center" gap={1} mb={1}>
                              <Email fontSize="small" color="action" />
                              <Typography variant="body2">
                                {booking.email}
                              </Typography>
                            </Box>
                            
                            <Box display="flex" alignItems="center" gap={1} mb={1}>
                              <Phone fontSize="small" color="action" />
                              <Typography variant="body2">
                                {booking.phone || 'N/A'}
                              </Typography>
                            </Box>
                            
                            <Typography variant="body2" color="text.secondary">
                              Check-in: {new Date(booking.checkIn).toLocaleDateString()}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Check-out: {new Date(booking.checkOut).toLocaleDateString()}
                            </Typography>
                            
                            <Typography variant="subtitle2" mt={1} color="primary">
                              Total: ₦{booking.totalAmount?.toLocaleString() || 'N/A'}
                            </Typography>
                          </CardContent>
                        </Card>
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            )}
          </Grid>

          {/* Legend */}
          <Box mt={2}>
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
          </Box>
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} variant="contained">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default Calendar;
