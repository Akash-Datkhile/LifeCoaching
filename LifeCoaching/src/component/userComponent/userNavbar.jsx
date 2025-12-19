import React, { useState, useEffect } from 'react';
import { LogOut, User, Menu, X, Bell, AlertCircle, RefreshCw, ChevronDown, Settings, Lock, Unlock, Clock, PlayCircle, Edit3, Save } from 'lucide-react';
import '../../css/dashboard.css'
const UserNavbar = ({ user, onLogout }) => {
 const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  const getInitials = (Name) => {
    if (!Name) return "U";
    const names = Name.split(' ');
    if (names.length >= 2) return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    return names[0].substring(0, 2).toUpperCase();
  };

  const safeUser = user || { Name: 'Guest', email: '', profilePicture: null };

  return (
    <nav className="user-navbar">
      <div className="nav-content">
        <div className="logo">
           {/* Inverted Logo for Dark Mode */}
           <svg width="100%" height="100%" viewBox="0 0 40 40" fill="none" className="logoImg" xmlns="http://www.w3.org/2000/svg" style={{background: '#000', borderColor: '#333'}}>
            <rect width="40" height="40" rx="8" fill="#000"/>
            <path d="M20 10L10 15L20 20L30 15L20 10Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M10 25L20 30L30 25" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M10 20L20 25L30 20" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.5px' }}>MyLifeCoaching</span>
        </div>

        <div className="nav-links desktop-only">
          <div style={{ fontSize: '0.9rem', color: '#a3a3a3' }}>
            Hi, <span style={{ color: '#fff', fontWeight: 600 }}>{safeUser.Name}</span>
          </div>
          <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#fff' }}><Bell size={20} /></button>
          <div className="profile-dropdown-container">
            <button onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)} className="profile-btn">
              {safeUser.profilePicture ? (
                <img className="avatar-img" src={safeUser.profilePicture} alt={safeUser.Name} />
              ) : (
                <div className="avatar-initials">{getInitials(safeUser.Name)}</div>
              )}
              <ChevronDown size={14} color="#a3a3a3" style={{ transform: isProfileDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>
            {isProfileDropdownOpen && (
              <div className="dropdown-menu">
                <div style={{ padding: '0 12px 8px', borderBottom: '1px solid #333', marginBottom: '8px' }}>
                   <div style={{ fontSize: '0.75rem', color: '#737373', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Signed in as</div>
                   <div style={{ fontWeight: 600, fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', color: '#fff' }}>{safeUser.email}</div>
                </div>
                <button className="dropdown-item"><User size={16} /> Profile</button>
                <button onClick={onLogout} className="dropdown-item danger"><LogOut size={16} /> Logout</button>
              </div>
            )}
          </div>
        </div>

        <div className="mobile-menu-btn" >
          <div className="profile-dropdown-container">
            <button onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)} className="profile-btn">
              {safeUser.profilePicture ? (
                <img className="avatar-img" src={safeUser.profilePicture} alt={safeUser.Name} />
              ) : (
                <div className="avatar-initials">{getInitials(safeUser.Name)}</div>
              )}
              <ChevronDown size={14} color="#a3a3a3" style={{ transform: isProfileDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>
            {isProfileDropdownOpen && (
              <div className="dropdown-menu">
                <div style={{ padding: '0 12px 8px', borderBottom: '1px solid #333', marginBottom: '8px' }}>
                   <div style={{ fontSize: '0.75rem', color: '#737373', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Signed in as</div>
                   <div style={{ fontWeight: 600, fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', color: '#fff' }}>{safeUser.email}</div>
                </div>
                <button className="dropdown-item"><User size={16} /> Profile</button>
                <button onClick={onLogout} className="dropdown-item danger"><LogOut size={16} /> Logout</button>
              </div>
            )}
          </div>
        </div>
      </div>

    </nav>
    )
}

export default UserNavbar