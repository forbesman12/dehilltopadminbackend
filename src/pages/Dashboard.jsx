import { useState, useEffect, useContext } from 'react';
import { Container, Typography, Grid, Card, CardContent, Box, Alert } from '@mui/material';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import apiService from '../services/api';
import { AuthContext } from '../context/Authcontext';
import LoadingSpinner from '../components/common/LoadingSpinner';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function Dashboard() {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalBookings: 0,
    occupancyRate: 0,
    pendingBookings: 0,
    totalRevenue: 0,
    monthlyBookings: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // For now, we'll use mock data since the stats endpoint might not exist
        // TODO: Implement stats endpoint in backend
        const mockStats = {
          totalBookings: 0,
          occupancyRate: 0,
          pendingBookings: 0,
          totalRevenue: 0,
          monthlyBookings: []
        };
        
        // Try to fetch real bookings data to calculate basic stats
        try {
          const bookingsResponse = await apiService.getAllBookings({ limit: 100 });
          const bookings = bookingsResponse.data || [];
          
          mockStats.totalBookings = bookings.length;
          mockStats.pendingBookings = bookings.filter(b => b.paymentStatus === 'pending').length;
          mockStats.totalRevenue = bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
          mockStats.occupancyRate = bookings.length > 0 ? 75 : 0; // Mock occupancy rate
        } catch (bookingsError) {
          console.warn('Could not fetch bookings for stats:', bookingsError);
        }
        
        setStats(mockStats);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchDashboardData();
  }, []);

  const chartData = {
    labels: stats.monthlyBookings.map((m) => `Month ${m.month}`),
    datasets: [
      {
        label: 'Bookings per Month',
        data: stats.monthlyBookings.map((m) => m.count),
        backgroundColor: '#1976d2',
        borderColor: '#115293',
        borderWidth: 1,
      },
    ],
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
        <LoadingSpinner message="Loading dashboard..." size="large" />
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 3, mb: 3 }}>
      {/* Header Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Welcome back, {user?.firstName || user?.username || 'User'}!
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Here's an overview of your hotel operations
        </Typography>
      </Box>
      
      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}
      {/* Stats Grid */}
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" color="textSecondary" gutterBottom>
                Total Bookings
              </Typography>
              <Typography variant="h4" color="primary">
                {stats.totalBookings}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" color="textSecondary" gutterBottom>
                Occupancy Rate
              </Typography>
              <Typography variant="h4" color="success.main">
                {stats.occupancyRate}%
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" color="textSecondary" gutterBottom>
                Pending Payments
              </Typography>
              <Typography variant="h4" color="warning.main">
                {stats.pendingBookings}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" color="textSecondary" gutterBottom>
                Total Revenue
              </Typography>
              <Typography variant="h4" color="success.main">
                ${stats.totalRevenue.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Chart Section */}
        {stats.monthlyBookings.length > 0 && (
          <Grid item xs={12}>
            <Card elevation={2}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Booking Trends
                </Typography>
                <Box sx={{ height: 300 }}>
                  <Bar 
                    data={chartData} 
                    options={{ 
                      responsive: true,
                      maintainAspectRatio: false,
                      scales: { 
                        y: { beginAtZero: true } 
                      } 
                    }} 
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        )}
        
        {/* Quick Actions Section */}
        <Grid item xs={12}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Quick Actions
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Navigate to different sections to manage your hotel operations
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}

export default Dashboard;