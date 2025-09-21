/**
 * Calendar Page Component
 * Full-page booking calendar view for admin and staff users
 * Displays monthly bookings with full width layout
 */

import React from 'react';
import LargeCalendar from '../components/LargeCalendar';
import './Calendar.css';

const CalendarPage = () => {
  return (
    <div className="calendar-page">
      <div className="calendar-page-header">
        <h1>Booking Calendar</h1>
        <p>View and manage hotel bookings by date</p>
      </div>
      
      <div className="calendar-page-content">
        <LargeCalendar />
      </div>
    </div>
  );
};

export default CalendarPage;
