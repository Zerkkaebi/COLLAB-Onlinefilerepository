import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { toast } from 'react-toastify';

const Navbar = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());

  const { user, logout } = useAuth();
  const { socket, connected } = useSocket();
  const navigate = useNavigate();
  const location = useLocation();

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Load notifications
  useEffect(() => {
    const loadNotifications = async () => {
      if (user) {
        try {
          const response = await fetch('/api/notifications?limit=10', {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
          });
          const data = await response.json();
          setNotifications(data.notifications || []);
          setUnreadCount(data.unreadCount || 0);
        } catch (error) {
          console.error('Failed to load notifications:', error);
        }
      }
    };

    loadNotifications();
  }, [user]);

  // Socket event listeners
  useEffect(() => {
    if (socket && connected) {
      const handleNotification = (notification) => {
        setNotifications(prev => [notification, ...prev]);
        setUnreadCount(prev => prev + 1);
        toast.info(notification.message);
      };

      socket.on('notification', handleNotification);

      return () => {
        socket.off('notification', handleNotification);
      };
    }
  }, [socket, connected]);

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('Logged out successfully');
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await fetch(`/api/notifications/${notificationId}/read`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      setNotifications(prev =>
        prev.map(notif =>
          notif.id === notificationId ? { ...notif, isRead: true } : notif
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString();
  };

  if (!user) {
    return null;
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary fixed-top">
      <div className="container">
        <Link className="navbar-brand" to="/">
          <i className="fas fa-cloud"></i> Cloud File Repository
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          onClick={() => setDropdownOpen(!dropdownOpen)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className={`collapse navbar-collapse ${dropdownOpen ? 'show' : ''}`}>
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link
                className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
                to="/"
              >
                <i className="fas fa-home"></i> Dashboard
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link ${location.pathname === '/files' ? 'active' : ''}`}
                to="/files"
              >
                <i className="fas fa-folder"></i> My Files
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link ${location.pathname === '/shared' ? 'active' : ''}`}
                to="/shared"
              >
                <i className="fas fa-share"></i> Shared Files
              </Link>
            </li>
            {user.role === 'admin' && (
              <>
                <li className="nav-item dropdown">
                  <a
                    className="nav-link dropdown-toggle"
                    href="#"
                    role="button"
                    data-bs-toggle="dropdown"
                  >
                    <i className="fas fa-cog"></i> Admin
                  </a>
                  <ul className="dropdown-menu">
                    <li>
                      <Link className="dropdown-item" to="/admin">
                        <i className="fas fa-tachometer-alt"></i> Dashboard
                      </Link>
                    </li>
                    <li>
                      <Link className="dropdown-item" to="/admin/users">
                        <i className="fas fa-users"></i> Users
                      </Link>
                    </li>
                    <li>
                      <Link className="dropdown-item" to="/admin/files">
                        <i className="fas fa-files-o"></i> Files
                      </Link>
                    </li>
                    <li>
                      <Link className="dropdown-item" to="/admin/config">
                        <i className="fas fa-cogs"></i> Settings
                      </Link>
                    </li>
                  </ul>
                </li>
              </>
            )}
          </ul>

          <ul className="navbar-nav">
            {/* Real-time Clock */}
            <li className="nav-item">
              <div className="nav-link">
                <i className="fas fa-clock"></i>
                <span className="ms-1">{formatTime(currentTime)}</span>
                <br />
                <small>{formatDate(currentTime)}</small>
              </div>
            </li>

            {/* Connection Status */}
            <li className="nav-item">
              <div className="nav-link">
                <i className={`fas fa-circle ${connected ? 'text-success' : 'text-danger'}`}></i>
                <small className="ms-1">
                  {connected ? 'Connected' : 'Disconnected'}
                </small>
              </div>
            </li>

            {/* Notifications */}
            <li className="nav-item dropdown">
              <a
                className="nav-link dropdown-toggle position-relative"
                href="#"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
              >
                <i className="fas fa-bell"></i>
                {unreadCount > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    {unreadCount}
                  </span>
                )}
              </a>
              {notificationsOpen && (
                <div className="dropdown-menu dropdown-menu-end show" style={{ width: '300px' }}>
                  <h6 className="dropdown-header">Notifications</h6>
                  {notifications.length === 0 ? (
                    <div className="dropdown-item-text text-muted">No notifications</div>
                  ) : (
                    notifications.slice(0, 5).map(notification => (
                      <div
                        key={notification.id}
                        className={`dropdown-item ${!notification.isRead ? 'bg-light' : ''}`}
                        onClick={() => handleMarkAsRead(notification.id)}
                        style={{ cursor: 'pointer' }}
                      >
                        <div className="d-flex justify-content-between">
                          <strong>{notification.title}</strong>
                          {!notification.isRead && (
                            <span className="badge bg-primary">New</span>
                          )}
                        </div>
                        <small className="text-muted">{notification.message}</small>
                        <br />
                        <small className="text-muted">
                          {new Date(notification.createdAt).toLocaleString()}
                        </small>
                      </div>
                    ))
                  )}
                  <div className="dropdown-divider"></div>
                  <Link className="dropdown-item text-center" to="/notifications">
                    View All Notifications
                  </Link>
                </div>
              )}
            </li>

            {/* User Menu */}
            <li className="nav-item dropdown">
              <a
                className="nav-link dropdown-toggle"
                href="#"
                role="button"
                data-bs-toggle="dropdown"
              >
                <i className="fas fa-user"></i> {user.name}
              </a>
              <ul className="dropdown-menu dropdown-menu-end">
                <li>
                  <Link className="dropdown-item" to="/profile">
                    <i className="fas fa-user-circle"></i> Profile
                  </Link>
                </li>
                <li>
                  <Link className="dropdown-item" to="/settings">
                    <i className="fas fa-cog"></i> Settings
                  </Link>
                </li>
                <li><hr className="dropdown-divider" /></li>
                <li>
                  <button className="dropdown-item" onClick={handleLogout}>
                    <i className="fas fa-sign-out-alt"></i> Logout
                  </button>
                </li>
              </ul>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;