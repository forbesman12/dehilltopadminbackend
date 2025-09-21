import { useState, useEffect, useContext } from 'react';
import { Container, Typography, Table, TableBody, TableCell, TableHead, TableRow, Button, TextField, Dialog, DialogTitle, DialogContent, DialogActions,Chip,CircularProgress,
  Alert,Box,Paper,TableContainer,Tooltip,IconButton,Grid,FormControl,InputLabel,Select,MenuItem,Pagination,TableSortLabel,InputAdornment,Divider,Stack
} from '@mui/material';
import { Refresh, Visibility, Edit, Delete, Search, FilterList, Cancel,Warning,Save,Close, Add} from '@mui/icons-material';
import apiService from '../services/api';
import { AuthContext } from '../context/Authcontext';
import LoadingSpinner from '../components/common/LoadingSpinner';

function Bookings() {
  const { user } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  
  /**
   * Smart helper function to get the correct booking ID for API calls
   * Priority: bookingReference > bookingId > _id
   * @param {Object} booking - Booking object
   * @returns {string} - The appropriate ID for API calls
   */
  const getBookingApiId = (booking) => {
    if (booking.bookingReference) {
      console.log('Using bookingReference:', booking.bookingReference);
      return booking.bookingReference;
    }
    if (booking.bookingId) {
      console.log('Using bookingId:', booking.bookingId);
      return booking.bookingId;
    }
    console.log('Falling back to _id:', booking._id);
    return booking._id;
  };
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  
  // Pagination state
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalBookings, setTotalBookings] = useState(0);
  
  // Filtering state
  const [filters, setFilters] = useState({
    status: '', // booking status filter
    paymentStatus: '', // payment status filter
    search: '' // search query
  });
  
  // Sorting state
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  
  // Dialog states
  const [openPaymentDialog, setOpenPaymentDialog] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openCancelDialog, setOpenCancelDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  
  // Edit form states
  const [editFormData, setEditFormData] = useState({
    roomName: '',
    name: '',
    surname: '',
    email: '',
    phone: '',
    address: '',
    checkIn: '',
    checkOut: '',
    totalAmount: '',
    specialRequest: ''
  });
  
  // New booking form states
  const [newBookingData, setNewBookingData] = useState({
    // Guest Information
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    
    // Room Information
    roomNumber: '',
    roomType: 'single',
    pricePerNight: '',
    
    // Stay Information
    checkInDate: '',
    checkOutDate: '',
    numberOfGuests: 1,
    
    // Payment Information
    totalAmount: '',
    paymentStatus: 'pending',
    
    // Additional Information
    specialRequests: ''
  });
  
  // Form validation and submission states
  const [isCreatingBooking, setIsCreatingBooking] = useState(false);

  /**
   * Fetch all bookings from the API with pagination, filtering, and sorting
   */
  const fetchBookings = async (resetPage = false) => {
    try {
      setError(null);
      
      // Build query parameters
      const params = {
        page: resetPage ? 1 : page,
        limit: pageSize,
        sortBy,
        sortOrder
      };
      
      // Add filters if they exist
      if (filters.status) {
        params.status = filters.status;
      }
      if (filters.paymentStatus) {
        params.paymentStatus = filters.paymentStatus;
      }
      if (filters.search.trim()) {
        params.search = filters.search.trim();
      }
      
      const response = await apiService.getAllBookings(params);
      
      // Handle different response formats
      const bookingsData = response.data || response.bookings || response;
      const paginationData = response.pagination || {};
      
      // Ensure consistent ID field mapping for all bookings
      const normalizedBookings = Array.isArray(bookingsData) ? bookingsData.map(booking => ({
        ...booking,
        // Ensure we have both _id and bookingId/bookingReference
        _id: booking._id,
        bookingId: booking.bookingId || booking.bookingReference || booking._id?.toString().slice(-8),
        bookingReference: booking.bookingReference || booking.bookingId
      })) : [];
      
      console.log('Normalized bookings with consistent ID fields:', normalizedBookings);
      setBookings(normalizedBookings);
      setTotalPages(paginationData.pages || 1);
      setTotalBookings(paginationData.total || bookingsData.length);
      
      // Reset page if we're resetting
      if (resetPage) {
        setPage(1);
      }
      
    } catch (err) {
      console.error('Failed to fetch bookings:', err);
      setError(err.message || 'Failed to fetch bookings');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  /**
   * Refresh bookings data
   */
  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchBookings();
  };
  
  /**
   * Handle page change
   */
  const handlePageChange = (event, newPage) => {
    setPage(newPage);
  };
  
  /**
   * Handle page size change
   */
  const handlePageSizeChange = (event) => {
    setPageSize(event.target.value);
    setPage(1); // Reset to first page
  };
  
  /**
   * Handle filter changes
   */
  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };
  
  /**
   * Handle sort changes
   */
  const handleSortChange = (field) => {
    if (sortBy === field) {
      // Toggle sort order if same field
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      // Set new field with default desc order
      setSortBy(field);
      setSortOrder('desc');
    }
  };
  
  /**
   * Clear all filters
   */
  const handleClearFilters = () => {
    setFilters({
      status: '',
      paymentStatus: '',
      search: ''
    });
    setSortBy('createdAt');
    setSortOrder('desc');
    setPage(1);
  };

  // Fetch bookings when page, filters, or sorting changes
  useEffect(() => {
    fetchBookings();
  }, [page, pageSize, sortBy, sortOrder]);
  
  // Debounced search effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (filters.search !== '') {
        fetchBookings(true); // Reset to page 1 when searching
      }
    }, 500); // 500ms debounce
    
    return () => clearTimeout(timeoutId);
  }, [filters.search]);
  
  // Fetch bookings when status filters change
  useEffect(() => {
    fetchBookings(true); // Reset to page 1 when filtering
  }, [filters.status, filters.paymentStatus]);

  /**
   * Get status chip color based on booking status
   */
  const getStatusColor = (status) => {
    const statusColors = {
      'confirmed': 'success',
      'pending': 'warning', 
      'cancelled': 'error',
      'completed': 'info',
      'checked-in': 'primary',
      'checked-out': 'secondary'
    };
    return statusColors[status] || 'default';
  };

  /**
   * Get payment status chip color
   */
  const getPaymentStatusColor = (status) => {
    const statusColors = {
      'paid': 'success',
      'pending': 'warning',
      'confirmed': 'success',
      'failed': 'error',
      'refunded': 'secondary'
    };
    return statusColors[status] || 'default';
  };

  /**
   * Open payment confirmation dialog - fetch full booking details
   */
  const handleOpenPaymentDialog = async (booking) => {
    try {
      setError(null);
      console.log('Opening payment dialog for booking:', booking);
      
      // If we already have a formatted booking with reference, use it
      if (booking.bookingReference && booking.guestName) {
        setSelectedBooking(booking);
        setOpenPaymentDialog(true);
        return;
      }
      
      // Otherwise fetch full booking details by ID using smart resolution
      const bookingApiId = getBookingApiId(booking);
      console.log('Fetching booking details with ID:', bookingApiId);
      
      const fullBookingData = await apiService.getBookingById(bookingApiId);
      const fullBooking = fullBookingData.data || fullBookingData;
      
      if (!fullBooking) {
        throw new Error('No booking data received from server');
      }
      
      // Create a properly formatted booking object
      const formattedBooking = {
        ...fullBooking,
        guestName: fullBooking.name ? `${fullBooking.name} ${fullBooking.surname}` : 'Unknown Guest',
        customerName: fullBooking.name ? `${fullBooking.name} ${fullBooking.surname}` : 'Unknown Guest',
        totalAmount: fullBooking.totalAmount || 0,
        bookingReference: fullBooking.bookingReference,
        paymentStatus: fullBooking.status === 'Confirmed' ? 'confirmed' : 'pending'
      };
      
      console.log('Formatted booking for payment dialog:', formattedBooking);
      setSelectedBooking(formattedBooking);
      setOpenPaymentDialog(true);
    } catch (err) {
      console.error('Failed to fetch booking details for payment dialog:', err);
      
      // Provide specific error messages based on error type
      let errorMessage = 'Failed to load booking details';
      if (err.status === 404) {
        errorMessage = 'Booking not found. The booking ID might be invalid.';
      } else if (err.status === 403) {
        errorMessage = 'You do not have permission to view this booking.';
      } else if (err.status === 500) {
        errorMessage = 'Server error. Please try again later.';
      } else if (err.message) {
        errorMessage = `Failed to load booking: ${err.message}`;
      }
      
      setError(errorMessage);
    }
  };

  /**
   * Open booking details dialog - fetch full booking details
   */
  const handleOpenViewDialog = async (booking) => {
    try {
      setLoading(true);
      setError(null);
      console.log('Opening view dialog for booking:', booking);
      
      // Fetch full booking details by ID using smart resolution
      const bookingApiId = getBookingApiId(booking);
      console.log('Fetching booking details for view with ID:', bookingApiId);
      
      const fullBookingData = await apiService.getBookingById(bookingApiId);
      const fullBooking = fullBookingData.data || fullBookingData;
      
      if (!fullBooking) {
        throw new Error('No booking data received from server');
      }
      
      // Create a properly formatted booking object
      const formattedBooking = {
        ...fullBooking,
        // Ensure consistent field names
        guestName: fullBooking.name ? `${fullBooking.name} ${fullBooking.surname}` : 'Unknown Guest',
        customerName: fullBooking.name ? `${fullBooking.name} ${fullBooking.surname}` : 'Unknown Guest',
        guestEmail: fullBooking.email || 'No email',
        guestPhone: fullBooking.phone || 'No phone',
        roomName: fullBooking.roomName || 'Unknown Room',
        checkInDate: fullBooking.checkIn || fullBooking.checkInDate,
        checkOutDate: fullBooking.checkOut || fullBooking.checkOutDate,
        totalAmount: fullBooking.totalAmount || 0,
        paymentStatus: fullBooking.status === 'Confirmed' ? 'confirmed' : 'pending',
        bookingStatus: fullBooking.status || 'confirmed',
        bookingReference: fullBooking.bookingReference,
        specialRequests: fullBooking.specialRequest || '',
        numberOfGuests: 1,
        numberOfNights: fullBooking.checkIn && fullBooking.checkOut ? 
          Math.ceil((new Date(fullBooking.checkOut) - new Date(fullBooking.checkIn)) / (1000 * 60 * 60 * 24)) : 1
      };
      
      console.log('Formatted booking for view dialog:', formattedBooking);
      setSelectedBooking(formattedBooking);
      setOpenViewDialog(true);
    } catch (err) {
      console.error('Failed to fetch booking details for view dialog:', err);
      
      // Provide specific error messages
      let errorMessage = 'Failed to load booking details';
      if (err.status === 404) {
        errorMessage = 'Booking not found. The booking might have been deleted or the ID is invalid.';
      } else if (err.status === 403) {
        errorMessage = 'Access denied. You do not have permission to view this booking.';
      } else if (err.status >= 500) {
        errorMessage = 'Server error occurred while loading booking details. Please try again.';
      } else if (err.message) {
        errorMessage = `Error loading booking: ${err.message}`;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Close all dialogs and reset state
   */
  const handleCloseDialogs = () => {
    setOpenPaymentDialog(false);
    setOpenViewDialog(false);
    setOpenEditDialog(false);
    setOpenCancelDialog(false);
    setOpenDeleteDialog(false);
    setOpenCreateDialog(false);
    setPaymentReference('');
    setPaymentNotes('');
    setCancelReason('');
    setSelectedBooking(null);
    setEditFormData({
      roomName: '',
      name: '',
      surname: '',
      email: '',
      phone: '',
      address: '',
      checkIn: '',
      checkOut: '',
      totalAmount: '',
      specialRequest: ''
    });
    setNewBookingData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      roomNumber: '',
      roomType: 'single',
      pricePerNight: '',
      checkInDate: '',
      checkOutDate: '',
      numberOfGuests: 1,
      totalAmount: '',
      paymentStatus: 'pending',
      specialRequests: ''
    });
    setIsCreatingBooking(false);
  };

  /**
   * Confirm payment for a booking
   */
  const handleConfirmPayment = async () => {
    try {
      if (!paymentReference.trim()) {
        setError('Please enter a payment reference.');
        return;
      }
      
      console.log('Confirming payment for booking:', selectedBooking);
      
      // Use smart ID resolution for payment confirmation
      const bookingApiId = getBookingApiId(selectedBooking);
      console.log('Using booking ID for payment confirmation:', bookingApiId);

      await apiService.confirmPayment(
        bookingApiId,
        paymentReference.trim(),
        paymentNotes.trim()
      );
      
      console.log('Payment confirmation successful');
      
      // Update local state with more robust matching
      setBookings(bookings.map((booking) => {
        const bookingMatches = 
          booking.bookingId === selectedBooking.bookingId ||
          booking._id === selectedBooking._id ||
          booking.bookingReference === selectedBooking.bookingReference;
          
        return bookingMatches
          ? { ...booking, paymentStatus: 'confirmed' }
          : booking;
      }));
      
      setError(null);
      alert('Payment confirmed successfully! Guest will be notified via email.');
      handleCloseDialogs();
      
    } catch (err) {
      console.error('Payment confirmation error:', err);
      
      // Provide specific error messages for payment confirmation
      let errorMessage = 'Failed to confirm payment';
      if (err.status === 404) {
        errorMessage = 'Booking not found. Unable to confirm payment.';
      } else if (err.status === 400) {
        errorMessage = err.message || 'Invalid payment details. Please check the booking reference.';
      } else if (err.status === 403) {
        errorMessage = 'You do not have permission to confirm payments.';
      } else if (err.status >= 500) {
        errorMessage = 'Server error during payment confirmation. Please try again.';
      } else if (err.message) {
        errorMessage = `Payment confirmation failed: ${err.message}`;
      }
      
      setError(errorMessage);
    }
  };

  /**
   * Open edit dialog and populate form with booking data
   */
  const handleOpenEditDialog = async (booking) => {
    try {
      setError(null);
      const bookingApiId = getBookingApiId(booking);
      const fullBookingData = await apiService.getBookingById(bookingApiId);
      const fullBooking = fullBookingData.data || fullBookingData;
      
      if (!fullBooking) {
        throw new Error('No booking data received from server');
      }
      
      setSelectedBooking(fullBooking);
      setEditFormData({
        roomName: fullBooking.roomName || '',
        name: fullBooking.name || '',
        surname: fullBooking.surname || '',
        email: fullBooking.email || '',
        phone: fullBooking.phone || '',
        address: fullBooking.address || '',
        checkIn: fullBooking.checkIn ? fullBooking.checkIn.split('T')[0] : '',
        checkOut: fullBooking.checkOut ? fullBooking.checkOut.split('T')[0] : '',
        totalAmount: fullBooking.totalAmount || '',
        specialRequest: fullBooking.specialRequest || ''
      });
      setOpenEditDialog(true);
    } catch (err) {
      console.error('Failed to load booking for editing:', err);
      setError(`Failed to load booking details: ${err.message}`);
    }
  };

  /**
   * Handle booking edit form submission
   */
  const handleEditBooking = async () => {
    try {
      if (!editFormData.name.trim() || !editFormData.email.trim()) {
        setError('Name and email are required.');
        return;
      }
      
      const bookingApiId = getBookingApiId(selectedBooking);
      const updateData = {
        roomName: editFormData.roomName.trim(),
        name: editFormData.name.trim(),
        surname: editFormData.surname.trim(),
        email: editFormData.email.trim(),
        phone: editFormData.phone.trim(),
        address: editFormData.address.trim(),
        checkIn: editFormData.checkIn,
        checkOut: editFormData.checkOut,
        totalAmount: parseFloat(editFormData.totalAmount) || 0,
        specialRequest: editFormData.specialRequest.trim()
      };
      
      await apiService.updateBooking(bookingApiId, updateData);
      
      // Update local state
      setBookings(bookings.map(booking => {
        const bookingMatches = 
          booking.bookingId === selectedBooking.bookingId ||
          booking._id === selectedBooking._id ||
          booking.bookingReference === selectedBooking.bookingReference;
          
        return bookingMatches
          ? { ...booking, ...updateData, guestName: `${updateData.name} ${updateData.surname}` }
          : booking;
      }));
      
      setError(null);
      alert('Booking updated successfully!');
      handleCloseDialogs();
      
    } catch (err) {
      console.error('Update booking error:', err);
      setError(`Failed to update booking: ${err.message || 'Unknown error'}`);
    }
  };

  /**
   * Open cancel booking dialog
   */
  const handleOpenCancelDialog = (booking) => {
    setSelectedBooking(booking);
    setOpenCancelDialog(true);
  };

  /**
   * Handle booking cancellation
   */
  const handleCancelBooking = async () => {
    try {
      if (!cancelReason.trim()) {
        setError('Please provide a reason for cancellation.');
        return;
      }
      
      const bookingApiId = getBookingApiId(selectedBooking);
      await apiService.cancelBooking(bookingApiId, cancelReason.trim());
      
      // Update local state
      setBookings(bookings.map(booking => {
        const bookingMatches = 
          booking.bookingId === selectedBooking.bookingId ||
          booking._id === selectedBooking._id ||
          booking.bookingReference === selectedBooking.bookingReference;
          
        return bookingMatches
          ? { ...booking, status: 'cancelled', bookingStatus: 'cancelled' }
          : booking;
      }));
      
      setError(null);
      alert('Booking cancelled successfully! Guest will be notified via email.');
      handleCloseDialogs();
      
    } catch (err) {
      console.error('Cancel booking error:', err);
      setError(`Failed to cancel booking: ${err.message || 'Unknown error'}`);
    }
  };

  /**
   * Open delete booking dialog
   */
  const handleOpenDeleteDialog = (booking) => {
    setSelectedBooking(booking);
    setOpenDeleteDialog(true);
  };

  /**
   * Handle booking deletion
   */
  const handleDeleteBooking = async () => {
    try {
      const bookingApiId = getBookingApiId(selectedBooking);
      await apiService.deleteBooking(bookingApiId);
      
      // Remove from local state
      setBookings(bookings.filter(booking => {
        const bookingMatches = 
          booking.bookingId === selectedBooking.bookingId ||
          booking._id === selectedBooking._id ||
          booking.bookingReference === selectedBooking.bookingReference;
          
        return !bookingMatches;
      }));
      
      setError(null);
      alert('Booking deleted successfully!');
      handleCloseDialogs();
      
    } catch (err) {
      console.error('Delete booking error:', err);
      setError(`Failed to delete booking: ${err.message || 'Unknown error'}`);
    }
  };

  /**
   * Auto-calculate total amount based on dates and price per night
   */
  const calculateTotalAmount = (checkIn, checkOut, pricePerNight) => {
    if (!checkIn || !checkOut || !pricePerNight) return '';
    
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    
    if (checkOutDate <= checkInDate) return '';
    
    const timeDiff = checkOutDate.getTime() - checkInDate.getTime();
    const numberOfNights = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    return (numberOfNights * parseFloat(pricePerNight)).toFixed(2);
  };

  /**
   * Handle new booking form field changes
   */
  const handleNewBookingChange = (field, value) => {
    setNewBookingData(prev => {
      const updated = { ...prev, [field]: value };
      
      // Auto-calculate total amount when dates or price change
      if (['checkInDate', 'checkOutDate', 'pricePerNight'].includes(field)) {
        const totalAmount = calculateTotalAmount(
          updated.checkInDate, 
          updated.checkOutDate, 
          updated.pricePerNight
        );
        if (totalAmount) {
          updated.totalAmount = totalAmount;
        }
      }
      
      return updated;
    });
  };

  /**
   * Validate new booking form
   */
  const validateBookingForm = () => {
    const errors = [];
    
    // Required fields validation
    if (!newBookingData.firstName.trim()) errors.push('First name is required');
    if (!newBookingData.lastName.trim()) errors.push('Last name is required');
    if (!newBookingData.email.trim()) errors.push('Email is required');
    if (!newBookingData.phone.trim()) errors.push('Phone number is required');
    if (!newBookingData.roomNumber.trim()) errors.push('Room number is required');
    if (!newBookingData.pricePerNight) errors.push('Price per night is required');
    if (!newBookingData.checkInDate) errors.push('Check-in date is required');
    if (!newBookingData.checkOutDate) errors.push('Check-out date is required');
    if (!newBookingData.totalAmount) errors.push('Total amount is required');
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (newBookingData.email && !emailRegex.test(newBookingData.email)) {
      errors.push('Please enter a valid email address');
    }
    
    // Date validation
    if (newBookingData.checkInDate && newBookingData.checkOutDate) {
      const checkIn = new Date(newBookingData.checkInDate);
      const checkOut = new Date(newBookingData.checkOutDate);
      
      if (checkOut <= checkIn) {
        errors.push('Check-out date must be after check-in date');
      }
      
      // Check if check-in date is in the past
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (checkIn < today) {
        errors.push('Check-in date cannot be in the past');
      }
    }
    
    // Number validation
    if (newBookingData.pricePerNight && parseFloat(newBookingData.pricePerNight) <= 0) {
      errors.push('Price per night must be greater than 0');
    }
    
    if (newBookingData.numberOfGuests && (parseInt(newBookingData.numberOfGuests) < 1 || parseInt(newBookingData.numberOfGuests) > 10)) {
      errors.push('Number of guests must be between 1 and 10');
    }
    
    return errors;
  };

  /**
   * Handle new booking creation
   */
  const handleCreateBooking = async () => {
    try {
      setError(null);
      
      // Validate form
      const validationErrors = validateBookingForm();
      if (validationErrors.length > 0) {
        setError(validationErrors.join(', '));
        return;
      }
      
      setIsCreatingBooking(true);
      
      // Format booking data according to backend API schema
      const bookingData = {
        guestInfo: {
          firstName: newBookingData.firstName.trim(),
          lastName: newBookingData.lastName.trim(),
          email: newBookingData.email.trim().toLowerCase(),
          phone: newBookingData.phone.trim()
        },
        roomInfo: {
          roomNumber: newBookingData.roomNumber.trim(),
          roomType: newBookingData.roomType,
          pricePerNight: parseFloat(newBookingData.pricePerNight)
        },
        stayInfo: {
          checkInDate: newBookingData.checkInDate,
          checkOutDate: newBookingData.checkOutDate,
          numberOfGuests: parseInt(newBookingData.numberOfGuests)
        },
        payment: {
          totalAmount: parseFloat(newBookingData.totalAmount),
          paymentStatus: newBookingData.paymentStatus
        },
        specialRequests: newBookingData.specialRequests.trim()
      };
      
      console.log('Creating booking with data:', bookingData);
      
      // Create the booking
      const response = await apiService.createBooking(bookingData);
      const createdBooking = response.data || response;
      
      console.log('Booking created successfully:', createdBooking);
      
      // Add the new booking to local state (at the beginning for newest first)
      setBookings(prevBookings => [createdBooking, ...prevBookings]);
      
      // Update total count
      setTotalBookings(prev => prev + 1);
      
      // Show success message and close dialog
      alert('Booking created successfully! The guest will receive a confirmation email.');
      handleCloseDialogs();
      
      // Optionally refresh the bookings list to ensure consistency
      await fetchBookings();
      
    } catch (err) {
      console.error('Create booking error:', err);
      
      // Handle specific error cases
      let errorMessage = 'Failed to create booking';
      
      if (err.status === 409) {
        // Room availability conflict
        const conflictDetails = err.data?.details;
        if (conflictDetails) {
          errorMessage = `Room ${conflictDetails.requestedRoom} is already booked for these dates. Conflicting bookings found.`;
        } else {
          errorMessage = 'Room is not available for the selected dates. Please choose different dates or room.';
        }
      } else if (err.status === 400) {
        errorMessage = err.message || 'Invalid booking data. Please check all fields.';
      } else if (err.status === 403) {
        errorMessage = 'You do not have permission to create bookings.';
      } else if (err.status >= 500) {
        errorMessage = 'Server error occurred. Please try again later.';
      } else if (err.message) {
        errorMessage = `Booking creation failed: ${err.message}`;
      }
      
      setError(errorMessage);
    } finally {
      setIsCreatingBooking(false);
    }
  };

  // Show loading spinner while fetching data
  if (loading) {
    return (
      <Container sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '60vh' 
      }}>
        <LoadingSpinner message="Loading bookings..." size="large" />
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 3, mb: 3 }}>
      {/* Header Section */}
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        mb: 3 
      }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Booking Management
          <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
            {totalBookings} total bookings
          </Typography>
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setOpenCreateDialog(true)}
            color="primary"
            disabled={loading}
          >
            Create New Booking
          </Button>
          <Button
            variant="outlined"
            startIcon={refreshing ? <CircularProgress size={20} /> : <Refresh />}
            onClick={handleRefresh}
            disabled={refreshing || loading}
          >
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
        </Box>
      </Box>
      
      {/* Filters and Search Section */}
      <Paper elevation={1} sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          {/* Search */}
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder="Search by guest name or booking ID..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
              size="small"
            />
          </Grid>
          
          {/* Booking Status Filter */}
          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Booking Status</InputLabel>
              <Select
                value={filters.status}
                label="Booking Status"
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="confirmed">Confirmed</MenuItem>
                <MenuItem value="cancelled">Cancelled</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="no-show">No-show</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          {/* Payment Status Filter */}
          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Payment Status</InputLabel>
              <Select
                value={filters.paymentStatus}
                label="Payment Status"
                onChange={(e) => handleFilterChange('paymentStatus', e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="confirmed">Confirmed</MenuItem>
                <MenuItem value="failed">Failed</MenuItem>
                <MenuItem value="refunded">Refunded</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          {/* Sort By */}
          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Sort By</InputLabel>
              <Select
                value={`${sortBy}-${sortOrder}`}
                label="Sort By"
                onChange={(e) => {
                  const [field, order] = e.target.value.split('-');
                  setSortBy(field);
                  setSortOrder(order);
                }}
              >
                <MenuItem value="createdAt-desc">Newest First</MenuItem>
                <MenuItem value="createdAt-asc">Oldest First</MenuItem>
                <MenuItem value="checkInDate-asc">Check-in (Earliest)</MenuItem>
                <MenuItem value="checkInDate-desc">Check-in (Latest)</MenuItem>
                <MenuItem value="totalAmount-desc">Amount (High to Low)</MenuItem>
                <MenuItem value="totalAmount-asc">Amount (Low to High)</MenuItem>
                <MenuItem value="guestName-asc">Guest Name (A-Z)</MenuItem>
                <MenuItem value="guestName-desc">Guest Name (Z-A)</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          {/* Clear Filters */}
          <Grid item xs={12} md={2}>
            <Stack direction="row" spacing={1}>
              <Button
                variant="outlined"
                size="small"
                onClick={handleClearFilters}
                startIcon={<FilterList />}
                fullWidth
              >
                Clear Filters
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {/* Error Alert */}
      {error && (
        <Alert 
          severity="error" 
          sx={{ mb: 2 }}
          onClose={() => setError(null)}
        >
          {error}
        </Alert>
      )}

      {/* Bookings Table */}
      <Paper elevation={2}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><strong>Booking ID</strong></TableCell>
                <TableCell>
                  <TableSortLabel
                    active={sortBy === 'guestName'}
                    direction={sortBy === 'guestName' ? sortOrder : 'asc'}
                    onClick={() => handleSortChange('guestName')}
                  >
                    <strong>Guest Details</strong>
                  </TableSortLabel>
                </TableCell>
                <TableCell><strong>Room</strong></TableCell>
                <TableCell>
                  <TableSortLabel
                    active={sortBy === 'checkInDate'}
                    direction={sortBy === 'checkInDate' ? sortOrder : 'asc'}
                    onClick={() => handleSortChange('checkInDate')}
                  >
                    <strong>Dates</strong>
                  </TableSortLabel>
                </TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell><strong>Payment</strong></TableCell>
                <TableCell>
                  <TableSortLabel
                    active={sortBy === 'totalAmount'}
                    direction={sortBy === 'totalAmount' ? sortOrder : 'asc'}
                    onClick={() => handleSortChange('totalAmount')}
                  >
                    <strong>Amount</strong>
                  </TableSortLabel>
                </TableCell>
                <TableCell align="center"><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {bookings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                    <Typography variant="body1" color="textSecondary">
                      No bookings found
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                bookings.map((booking) => {
                  const bookingId = booking.bookingId || booking._id;
                  return (
                    <TableRow key={bookingId} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium">
                          {bookingId?.toString().slice(-8) || 'N/A'}
                        </Typography>
                      </TableCell>
                      
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {booking.guestName || booking.customerName || 'N/A'}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {booking.guestEmail || booking.email || ''}
                          </Typography>
                        </Box>
                      </TableCell>
                      
                      <TableCell>
                        <Typography variant="body2">
                          {booking.roomName || booking.roomType || 'N/A'}
                        </Typography>
                      </TableCell>
                      
                      <TableCell>
                        <Box>
                          <Typography variant="body2">
                            <strong>In:</strong> {new Date(booking.checkInDate || booking.checkIn).toLocaleDateString()}
                          </Typography>
                          <Typography variant="body2">
                            <strong>Out:</strong> {new Date(booking.checkOutDate || booking.checkOut).toLocaleDateString()}
                          </Typography>
                        </Box>
                      </TableCell>
                      
                      <TableCell>
                        <Chip 
                          label={booking.status || booking.bookingStatus || 'Unknown'}
                          color={getStatusColor(booking.status || booking.bookingStatus)}
                          size="small"
                        />
                      </TableCell>
                      
                      <TableCell>
                        <Chip 
                          label={booking.paymentStatus || 'Unknown'}
                          color={getPaymentStatusColor(booking.paymentStatus)}
                          size="small"
                        />
                      </TableCell>
                      
                      

                      <TableCell>
                        <Typography variant="body2" fontWeight="medium">
                          ₦{booking.totalAmount || booking.amount || '0'}
                        </Typography>
                      </TableCell>
                      
                      <TableCell align="center">
                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', justifyContent: 'center' }}>
                          {/* View Details */}
                          <Tooltip title="View Details">
                            <IconButton 
                              size="small" 
                              onClick={() => handleOpenViewDialog(booking)}
                              color="primary"
                            >
                              <Visibility fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          
                          {/* Edit Booking - Admin only */}
                          {user?.role === 'admin' && booking.status !== 'cancelled' && (
                            <Tooltip title="Edit Booking">
                              <IconButton 
                                size="small" 
                                onClick={() => handleOpenEditDialog(booking)}
                                color="info"
                              >
                                <Edit fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          
                          {/* Confirm Payment - Only for pending payments */}
                          {booking.paymentStatus === 'pending' && (user?.role === 'admin' || user?.role === 'staff') && (
                            <Tooltip title="Confirm Payment">
                              <Button
                                variant="contained"
                                size="small"
                                color="success"
                                onClick={() => handleOpenPaymentDialog(booking)}
                                sx={{ minWidth: 'auto', px: 1 }}
                              >
                                Pay
                              </Button>
                            </Tooltip>
                          )}
                          
                          {/* Cancel Booking - Admin and Staff */}
                          {(user?.role === 'admin' || user?.role === 'staff') && booking.status !== 'cancelled' && (
                            <Tooltip title="Cancel Booking">
                              <IconButton 
                                size="small" 
                                onClick={() => handleOpenCancelDialog(booking)}
                                color="warning"
                              >
                                <Cancel fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          
                          {/* Delete Booking - Admin only */}
                          {user?.role === 'admin' && (
                            <Tooltip title="Delete Booking">
                              <IconButton 
                                size="small" 
                                onClick={() => handleOpenDeleteDialog(booking)}
                                color="error"
                              >
                                <Delete fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
        
        {/* Pagination Section */}
        {bookings.length > 0 && (
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            p: 2, 
            borderTop: 1, 
            borderColor: 'divider'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Typography variant="body2" color="textSecondary">
                Showing {((page - 1) * pageSize) + 1}-{Math.min(page * pageSize, totalBookings)} of {totalBookings}
              </Typography>
              
              <FormControl size="small" sx={{ minWidth: 100 }}>
                <InputLabel>Per page</InputLabel>
                <Select
                  value={pageSize}
                  label="Per page"
                  onChange={handlePageSizeChange}
                >
                  <MenuItem value={5}>5</MenuItem>
                  <MenuItem value={10}>10</MenuItem>
                  <MenuItem value={25}>25</MenuItem>
                  <MenuItem value={50}>50</MenuItem>
                </Select>
              </FormControl>
            </Box>
            
            {totalPages > 1 && (
              <Pagination
                count={totalPages}
                page={page}
                onChange={handlePageChange}
                color="primary"
                shape="rounded"
                showFirstButton
                showLastButton
              />
            )}
          </Box>
        )}
      </Paper>

      {/* Payment Confirmation Dialog */}
      <Dialog 
        open={openPaymentDialog} 
        onClose={handleCloseDialogs}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Confirm Payment - {selectedBooking?.bookingId?.toString().slice(-8) || 'N/A'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Guest: {selectedBooking?.guestName || selectedBooking?.customerName}
            </Typography>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Amount: ₦{selectedBooking?.totalAmount || selectedBooking?.amount || '0'}
            </Typography>
            {selectedBooking?.bookingReference && (
              <Typography variant="body2" color="primary" sx={{ fontWeight: 'medium', mt: 1 }}>
                Expected Reference: {selectedBooking.bookingReference}
              </Typography>
            )}
          </Box>
          
          <TextField
            label="Booking Reference (Must Match Exactly)"
            value={paymentReference}
            onChange={(e) => setPaymentReference(e.target.value)}
            fullWidth
            margin="normal"
            required
            error={paymentReference && selectedBooking?.bookingReference && paymentReference !== selectedBooking.bookingReference}
            helperText={
              selectedBooking?.bookingReference 
                ? `Enter exactly: ${selectedBooking.bookingReference}` 
                : "Enter the booking reference from the email"
            }
          />
          
          <TextField
            label="Notes (Optional)"
            value={paymentNotes}
            onChange={(e) => setPaymentNotes(e.target.value)}
            fullWidth
            margin="normal"
            multiline
            rows={3}
            helperText="Add any additional notes about this payment confirmation"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialogs}>Cancel</Button>
          <Button 
            onClick={handleConfirmPayment} 
            variant="contained" 
            color="success"
            disabled={!paymentReference.trim()}
          >
            Confirm Payment
          </Button>
        </DialogActions>
      </Dialog>

      {/* Booking Details View Dialog */}
      <Dialog 
        open={openViewDialog} 
        onClose={handleCloseDialogs}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Booking Details - {selectedBooking?.bookingId?.toString().slice(-8) || 'N/A'}
        </DialogTitle>
        <DialogContent>
          {selectedBooking && (
            <Box sx={{ mt: 1 }}>
              <Typography variant="h6" gutterBottom>Guest Information</Typography>
              <Box sx={{ mb: 3, pl: 2 }}>
                <Typography><strong>Name:</strong> {selectedBooking.guestName || selectedBooking.customerName || 'N/A'}</Typography>
                <Typography><strong>Email:</strong> {selectedBooking.guestEmail || selectedBooking.email || 'N/A'}</Typography>
                <Typography><strong>Phone:</strong> {selectedBooking.guestPhone || selectedBooking.phone || 'N/A'}</Typography>
              </Box>
              
              <Typography variant="h6" gutterBottom>Booking Information</Typography>
              <Box sx={{ mb: 3, pl: 2 }}>
                <Typography><strong>Room:</strong> {selectedBooking.roomName || selectedBooking.roomType || 'N/A'}</Typography>
                <Typography><strong>Check-in:</strong> {new Date(selectedBooking.checkInDate || selectedBooking.checkIn).toLocaleDateString()}</Typography>
                <Typography><strong>Check-out:</strong> {new Date(selectedBooking.checkOutDate || selectedBooking.checkOut).toLocaleDateString()}</Typography>
                <Typography><strong>Guests:</strong> {selectedBooking.numberOfGuests || selectedBooking.guests || 'N/A'}</Typography>
                <Typography><strong>Nights:</strong> {selectedBooking.numberOfNights || 'N/A'}</Typography>
              </Box>
              
              <Typography variant="h6" gutterBottom>Payment Information</Typography>
              <Box sx={{ mb: 3, pl: 2 }}>
                <Typography><strong>Total Amount:</strong> ₦{selectedBooking.totalAmount || selectedBooking.amount || '0'}</Typography>
                <Typography><strong>Payment Status:</strong> 
                  <Chip 
                    label={selectedBooking.paymentStatus || 'Unknown'}
                    color={getPaymentStatusColor(selectedBooking.paymentStatus)}
                    size="small"
                    sx={{ ml: 1 }}
                  />
                </Typography>
                <Typography><strong>Booking Status:</strong> 
                  <Chip 
                    label={selectedBooking.status || selectedBooking.bookingStatus || 'Unknown'}
                    color={getStatusColor(selectedBooking.status || selectedBooking.bookingStatus)}
                    size="small"
                    sx={{ ml: 1 }}
                  />
                </Typography>
              </Box>
              
              {selectedBooking.specialRequests && (
                <>
                  <Typography variant="h6" gutterBottom>Special Requests</Typography>
                  <Box sx={{ mb: 3, pl: 2 }}>
                    <Typography>{selectedBooking.specialRequests}</Typography>
                  </Box>
                </>
              )}
              
              <Typography variant="h6" gutterBottom>Booking Timeline</Typography>
              <Box sx={{ pl: 2 }}>
                <Typography><strong>Created:</strong> {new Date(selectedBooking.createdAt || selectedBooking.bookingDate).toLocaleString()}</Typography>
                {selectedBooking.updatedAt && (
                  <Typography><strong>Last Updated:</strong> {new Date(selectedBooking.updatedAt).toLocaleString()}</Typography>
                )}
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialogs}>Close</Button>
          {selectedBooking?.paymentStatus === 'pending' && (user?.role === 'admin' || user?.role === 'staff') && (
            <Button 
              variant="contained"
              color="success"
              onClick={() => {
                setOpenViewDialog(false);
                handleOpenPaymentDialog(selectedBooking);
              }}
            >
              Confirm Payment
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Edit Booking Dialog */}
      <Dialog 
        open={openEditDialog} 
        onClose={handleCloseDialogs}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Edit Booking - {selectedBooking?.bookingId?.toString().slice(-8) || 'N/A'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Room Name"
                  value={editFormData.roomName}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, roomName: e.target.value }))}
                  fullWidth
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Total Amount (₦)"
                  type="number"
                  value={editFormData.totalAmount}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, totalAmount: e.target.value }))}
                  fullWidth
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="First Name"
                  value={editFormData.name}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, name: e.target.value }))}
                  fullWidth
                  margin="normal"
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Last Name"
                  value={editFormData.surname}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, surname: e.target.value }))}
                  fullWidth
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Email"
                  type="email"
                  value={editFormData.email}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, email: e.target.value }))}
                  fullWidth
                  margin="normal"
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Phone"
                  value={editFormData.phone}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, phone: e.target.value }))}
                  fullWidth
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Address"
                  value={editFormData.address}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, address: e.target.value }))}
                  fullWidth
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Check-in Date"
                  type="date"
                  value={editFormData.checkIn}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, checkIn: e.target.value }))}
                  fullWidth
                  margin="normal"
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Check-out Date"
                  type="date"
                  value={editFormData.checkOut}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, checkOut: e.target.value }))}
                  fullWidth
                  margin="normal"
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Special Requests"
                  value={editFormData.specialRequest}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, specialRequest: e.target.value }))}
                  fullWidth
                  margin="normal"
                  multiline
                  rows={3}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialogs} startIcon={<Close />}>Cancel</Button>
          <Button 
            onClick={handleEditBooking} 
            variant="contained" 
            color="primary"
            startIcon={<Save />}
            disabled={!editFormData.name.trim() || !editFormData.email.trim()}
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* Cancel Booking Dialog */}
      <Dialog 
        open={openCancelDialog} 
        onClose={handleCloseDialogs}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Warning color="warning" />
          Cancel Booking
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mb: 2 }}>
            <Typography variant="body1" gutterBottom>
              Are you sure you want to cancel this booking?
            </Typography>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              <strong>Guest:</strong> {selectedBooking?.guestName || selectedBooking?.customerName || 'N/A'}
            </Typography>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              <strong>Booking ID:</strong> {selectedBooking?.bookingId?.toString().slice(-8) || 'N/A'}
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
              <strong>Amount:</strong> ₦{selectedBooking?.totalAmount || selectedBooking?.amount || '0'}
            </Typography>
          </Box>
          
          <TextField
            label="Cancellation Reason (Required)"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            fullWidth
            margin="normal"
            multiline
            rows={3}
            required
            helperText="Please provide a reason for cancelling this booking. The guest will be notified via email."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialogs}>Keep Booking</Button>
          <Button 
            onClick={handleCancelBooking} 
            variant="contained" 
            color="warning"
            startIcon={<Cancel />}
            disabled={!cancelReason.trim()}
          >
            Cancel Booking
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Booking Dialog */}
      <Dialog 
        open={openDeleteDialog} 
        onClose={handleCloseDialogs}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'error.main' }}>
          <Delete color="error" />
          Permanently Delete Booking
        </DialogTitle>
        <DialogContent>
          <Alert severity="error" sx={{ mb: 2 }}>
            <strong>Warning:</strong> This action cannot be undone!
          </Alert>
          
          <Box sx={{ mb: 2 }}>
            <Typography variant="body1" gutterBottom>
              Are you sure you want to permanently delete this booking?
            </Typography>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              <strong>Guest:</strong> {selectedBooking?.guestName || selectedBooking?.customerName || 'N/A'}
            </Typography>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              <strong>Booking ID:</strong> {selectedBooking?.bookingId?.toString().slice(-8) || 'N/A'}
            </Typography>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              <strong>Amount:</strong> ₦{selectedBooking?.totalAmount || selectedBooking?.amount || '0'}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              <strong>Status:</strong> {selectedBooking?.status || selectedBooking?.bookingStatus || 'Unknown'}
            </Typography>
          </Box>
          
          <Typography variant="body2" color="error" sx={{ fontWeight: 'medium' }}>
            • The booking will be completely removed from the system
          </Typography>
          <Typography variant="body2" color="error" sx={{ fontWeight: 'medium' }}>
            • The guest will be notified via email
          </Typography>
          <Typography variant="body2" color="error" sx={{ fontWeight: 'medium' }}>
            • This action cannot be reversed
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialogs} color="primary">Cancel</Button>
          <Button 
            onClick={handleDeleteBooking} 
            variant="contained" 
            color="error"
            startIcon={<Delete />}
          >
            Delete Permanently
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create New Booking Dialog */}
      <Dialog 
        open={openCreateDialog} 
        onClose={handleCloseDialogs}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Add color="primary" />
          Create New Booking
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            {/* Guest Information Section */}
            <Typography variant="h6" gutterBottom sx={{ mb: 2, color: 'primary.main' }}>
              Guest Information
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  label="First Name"
                  value={newBookingData.firstName}
                  onChange={(e) => handleNewBookingChange('firstName', e.target.value)}
                  fullWidth
                  required
                  error={!newBookingData.firstName.trim() && error}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Last Name"
                  value={newBookingData.lastName}
                  onChange={(e) => handleNewBookingChange('lastName', e.target.value)}
                  fullWidth
                  required
                  error={!newBookingData.lastName.trim() && error}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Email Address"
                  type="email"
                  value={newBookingData.email}
                  onChange={(e) => handleNewBookingChange('email', e.target.value)}
                  fullWidth
                  required
                  error={!newBookingData.email.trim() && error}
                  helperText="Guest will receive confirmation email"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Phone Number"
                  value={newBookingData.phone}
                  onChange={(e) => handleNewBookingChange('phone', e.target.value)}
                  fullWidth
                  required
                  error={!newBookingData.phone.trim() && error}
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />

            {/* Room Information Section */}
            <Typography variant="h6" gutterBottom sx={{ mb: 2, color: 'primary.main' }}>
              Room Information
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} md={4}>
                <TextField
                  label="Room Number"
                  value={newBookingData.roomNumber}
                  onChange={(e) => handleNewBookingChange('roomNumber', e.target.value)}
                  fullWidth
                  required
                  error={!newBookingData.roomNumber.trim() && error}
                  helperText="e.g., 101, 205, Suite A"
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <FormControl fullWidth required>
                  <InputLabel>Room Type</InputLabel>
                  <Select
                    value={newBookingData.roomType}
                    label="Room Type"
                    onChange={(e) => handleNewBookingChange('roomType', e.target.value)}
                  >
                    <MenuItem value="single">Single Room</MenuItem>
                    <MenuItem value="double">Double Room</MenuItem>
                    <MenuItem value="suite">Suite</MenuItem>
                    <MenuItem value="deluxe">Deluxe Room</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  label="Price Per Night (₦)"
                  type="number"
                  value={newBookingData.pricePerNight}
                  onChange={(e) => handleNewBookingChange('pricePerNight', e.target.value)}
                  fullWidth
                  required
                  error={!newBookingData.pricePerNight && error}
                  inputProps={{ min: 0, step: "0.01" }}
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />

            {/* Stay Information Section */}
            <Typography variant="h6" gutterBottom sx={{ mb: 2, color: 'primary.main' }}>
              Stay Information
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} md={4}>
                <TextField
                  label="Check-in Date"
                  type="date"
                  value={newBookingData.checkInDate}
                  onChange={(e) => handleNewBookingChange('checkInDate', e.target.value)}
                  fullWidth
                  required
                  error={!newBookingData.checkInDate && error}
                  InputLabelProps={{ shrink: true }}
                  inputProps={{
                    min: new Date().toISOString().split('T')[0] // Prevent past dates
                  }}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  label="Check-out Date"
                  type="date"
                  value={newBookingData.checkOutDate}
                  onChange={(e) => handleNewBookingChange('checkOutDate', e.target.value)}
                  fullWidth
                  required
                  error={!newBookingData.checkOutDate && error}
                  InputLabelProps={{ shrink: true }}
                  inputProps={{
                    min: newBookingData.checkInDate || new Date().toISOString().split('T')[0]
                  }}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <FormControl fullWidth required>
                  <InputLabel>Number of Guests</InputLabel>
                  <Select
                    value={newBookingData.numberOfGuests}
                    label="Number of Guests"
                    onChange={(e) => handleNewBookingChange('numberOfGuests', e.target.value)}
                  >
                    {[1,2,3,4,5,6,7,8,9,10].map(num => (
                      <MenuItem key={num} value={num}>{num} Guest{num > 1 ? 's' : ''}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />

            {/* Payment Information Section */}
            <Typography variant="h6" gutterBottom sx={{ mb: 2, color: 'primary.main' }}>
              Payment Information
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Total Amount (₦)"
                  type="number"
                  value={newBookingData.totalAmount}
                  onChange={(e) => handleNewBookingChange('totalAmount', e.target.value)}
                  fullWidth
                  required
                  error={!newBookingData.totalAmount && error}
                  inputProps={{ min: 0, step: "0.01" }}
                  helperText="Auto-calculated based on dates and price per night"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Payment Status</InputLabel>
                  <Select
                    value={newBookingData.paymentStatus}
                    label="Payment Status"
                    onChange={(e) => handleNewBookingChange('paymentStatus', e.target.value)}
                  >
                    <MenuItem value="pending">Pending Payment</MenuItem>
                    <MenuItem value="confirmed">Payment Confirmed</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />

            {/* Additional Information Section */}
            <Typography variant="h6" gutterBottom sx={{ mb: 2, color: 'primary.main' }}>
              Additional Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  label="Special Requests (Optional)"
                  value={newBookingData.specialRequests}
                  onChange={(e) => handleNewBookingChange('specialRequests', e.target.value)}
                  fullWidth
                  multiline
                  rows={3}
                  placeholder="Any special requests from the guest (e.g., late check-in, extra towels, etc.)"
                  inputProps={{ maxLength: 500 }}
                  helperText={`${newBookingData.specialRequests.length}/500 characters`}
                />
              </Grid>
            </Grid>

            {/* Display calculated information */}
            {newBookingData.checkInDate && newBookingData.checkOutDate && newBookingData.pricePerNight && (
              <Box sx={{ mt: 3, p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Booking Summary:
                </Typography>
                <Typography variant="body2">
                  • Duration: {Math.ceil((new Date(newBookingData.checkOutDate) - new Date(newBookingData.checkInDate)) / (1000 * 3600 * 24))} night(s)
                </Typography>
                <Typography variant="body2">
                  • Rate: ₦{parseFloat(newBookingData.pricePerNight).toLocaleString()} per night
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                  • Total: ₦{parseFloat(newBookingData.totalAmount || 0).toLocaleString()}
                </Typography>
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button 
            onClick={handleCloseDialogs} 
            startIcon={<Close />}
            disabled={isCreatingBooking}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleCreateBooking} 
            variant="contained" 
            color="primary"
            startIcon={isCreatingBooking ? <CircularProgress size={20} /> : <Add />}
            disabled={isCreatingBooking || !newBookingData.firstName.trim() || !newBookingData.lastName.trim() || !newBookingData.email.trim()}
          >
            {isCreatingBooking ? 'Creating Booking...' : 'Create Booking'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default Bookings;
