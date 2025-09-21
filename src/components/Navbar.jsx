import { useContext, useState } from 'react';
import { AppBar, Toolbar, Typography, Button, Box, IconButton, Tooltip } from '@mui/material';
import { CalendarMonth } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/Authcontext';
import Calendar from './Calendar';

function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [calendarOpen, setCalendarOpen] = useState(false);

  const handleCalendarOpen = () => {
    setCalendarOpen(true);
  };

  const handleCalendarClose = () => {
    setCalendarOpen(false);
  };

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Hotel Admin Panel
          </Typography>
          {user && (
            <Box>
              <Button color="inherit" onClick={() => navigate('/dashboard')}>
                Dashboard
              </Button>
              <Button color="inherit" onClick={() => navigate('/bookings')}>
                Bookings
              </Button>
              <Tooltip title="View Booking Calendar">
                <IconButton 
                  color="inherit" 
                  onClick={handleCalendarOpen}
                  sx={{ ml: 1 }}
                >
                  <CalendarMonth />
                </IconButton>
              </Tooltip>
              {user.role === 'admin' && (
                <Button color="inherit" onClick={() => navigate('/settings')}>
                  Settings
                </Button>
              )}
              <Button color="inherit" onClick={() => { logout(); navigate('/login'); }}>
                Logout
              </Button>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      {/* Calendar Dialog */}
      <Calendar 
        open={calendarOpen} 
        onClose={handleCalendarClose} 
      />
    </>
  );
}

export default Navbar;