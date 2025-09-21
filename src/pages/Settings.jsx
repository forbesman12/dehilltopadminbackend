import { useContext } from 'react';
import { Container, Typography } from '@mui/material';
import { AuthContext } from '../context/Authcontext';
import Navbar from '../components/Navbar';

function Settings() {
  const { user } = useContext(AuthContext);

  return (
    <>
      <Navbar />
      <Container sx={{ mt: 4 }}>
        <Typography variant="h4" gutterBottom>
          Settings (Admin Only)
        </Typography>
        <Typography>
          Welcome, {user?.name || 'Admin'}. This is an admin-only page for managing hotel settings.
          {/* Add settings form or content here */}
        </Typography>
      </Container>
    </>
  );
}

export default Settings;