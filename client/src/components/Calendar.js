import React, { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

const CalendarComponent = ({ selectedDate, onDateChange }) => {
  const [deadlineFiles, setDeadlineFiles] = useState([]);

  useEffect(() => {
    const loadDeadlineFiles = async () => {
      try {
        const response = await fetch('/api/files?deadline=true', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const data = await response.json();
        setDeadlineFiles(data.files || []);
      } catch (error) {
        console.error('Failed to load deadline files:', error);
      }
    };

    loadDeadlineFiles();
  }, []);

  const getDeadlineFilesForDate = (date) => {
    const dateStr = date.toDateString();
    return deadlineFiles.filter(file => {
      if (!file.deadline) return false;
      return new Date(file.deadline).toDateString() === dateStr;
    });
  };

  const tileContent = ({ date, view }) => {
    if (view === 'month') {
      const filesForDate = getDeadlineFilesForDate(date);
      if (filesForDate.length > 0) {
        return (
          <div className="calendar-deadline-indicator">
            <i className="fas fa-exclamation-circle text-warning"></i>
            <span className="deadline-count">{filesForDate.length}</span>
          </div>
        );
      }
    }
    return null;
  };

  const tileClassName = ({ date, view }) => {
    if (view === 'month') {
      const filesForDate = getDeadlineFilesForDate(date);
      if (filesForDate.length > 0) {
        return 'has-deadline';
      }
      
      // Highlight today
      const today = new Date();
      if (date.toDateString() === today.toDateString()) {
        return 'today';
      }
    }
    return null;
  };

  return (
    <div className="calendar-container">
      <Calendar
        onChange={onDateChange}
        value={selectedDate}
        tileContent={tileContent}
        tileClassName={tileClassName}
        calendarType="US"
      />
      
      <style jsx>{`
        .calendar-container {
          max-width: 100%;
        }
        
        .calendar-deadline-indicator {
          position: absolute;
          top: 2px;
          right: 2px;
          font-size: 10px;
        }
        
        .deadline-count {
          margin-left: 2px;
          font-weight: bold;
        }
        
        .react-calendar {
          width: 100%;
          border: none;
          font-family: inherit;
        }
        
        .react-calendar__tile--hasActive {
          background: #007bff;
          color: white;
        }
        
        .react-calendar__tile--now {
          background: #e3f2fd;
        }
        
        .react-calendar__tile.has-deadline {
          background: #fff3cd;
          border: 1px solid #ffeaa7;
        }
        
        .react-calendar__tile.today {
          background: #e3f2fd;
          font-weight: bold;
        }
        
        .react-calendar__navigation {
          background: #f8f9fa;
          border-bottom: 1px solid #dee2e6;
        }
        
        .react-calendar__navigation button {
          color: #495057;
          font-weight: 500;
        }
        
        .react-calendar__navigation button:hover {
          background: #e9ecef;
        }
        
        .react-calendar__tile {
          position: relative;
          padding: 8px;
        }
        
        .react-calendar__tile:hover {
          background: #f8f9fa;
        }
        
        .react-calendar__tile--active {
          background: #007bff;
          color: white;
        }
        
        .react-calendar__month-view__weekdays {
          background: #f8f9fa;
          border-bottom: 1px solid #dee2e6;
        }
        
        .react-calendar__month-view__weekdays__weekday {
          color: #495057;
          font-weight: 500;
          padding: 8px;
        }
      `}</style>
    </div>
  );
};

export default CalendarComponent;