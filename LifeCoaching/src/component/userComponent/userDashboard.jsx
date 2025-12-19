import React, { useState, useEffect } from 'react';
import { LogOut,CheckCircle,Lightbulb, User, Menu, X, Bell, AlertCircle, RefreshCw, ChevronDown, Settings, Lock, Unlock, Clock, PlayCircle, Edit3, Save } from 'lucide-react';
import AudioPlayerModal from './AudioPlayerModal';
import UserNavbar from './userNavbar'
import SessionListItem from './UserSession'

// --- CONFIGURATION ---
import { API_URL } from '../config';


const UserDashboard = () => {
 const [currentUser, setCurrentUser] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // UI State
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('Journey');
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  
  // Reflection State
  const [isReflectionModalOpen, setIsReflectionModalOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);

  // Audio Player State
  const [audioSession, setAudioSession] = useState(null);

  // Use sessionStorage to isolate session per tab
  const clearSession = () => { 
    sessionStorage.removeItem('token'); 
    window.location.href = '/login'; 
  };

  const handleOpenReflection = (session) => {
    setSelectedSession(session);
    setIsReflectionModalOpen(true);
  };

  // Reusable function to commit completion to DB
  const markSessionComplete = async (sessionId) => {
    // 1. Optimistic UI Update (Instant feedback)
    setSessions(prev => prev.map(s => 
      s._id === sessionId ? { ...s, isCompleted: true } : s
    ));

    try {
      const token = sessionStorage.getItem('token');
      // If we are in preview mode without a real token, stop here
      if (!token) return;

      // 2. API Call to update database
      const res = await fetch(`${API_URL}/course/sessions/${sessionId}/complete`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json', 
          'token': token 
        },
        body: JSON.stringify({ isCompleted: true })
      });

      if (!res.ok) {
        throw new Error("Failed to sync with database");
      }

    } catch (err) {
      console.error("Sync failed:", err);
      // 3. Revert state on failure
      setSessions(prev => prev.map(s => 
        s._id === sessionId ? { ...s, isCompleted: false } : s
      ));
      alert("Failed to mark session as completed. Please check your connection.");
    }
  };

  const handleStartSession = (sessionId) => {
    const session = sessions.find(s => s._id === sessionId);
    if (!session) return;

    // Logic: If 'Recorded', show popup. If '1:1' (Live Call) or others, complete immediately.
    if (session.type === 'Recorded') {
      setAudioSession(session); // Open Audio Modal
    } else {
      // Immediate completion for Live Call / Reading / etc.
      markSessionComplete(sessionId); 
    }
  };

  const handleAudioComplete = (sessionId) => {
    markSessionComplete(sessionId);
    setAudioSession(null); // Close modal
  };

  useEffect(() => {
    const loadDashboardData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // --- SWITCH TO SESSION STORAGE ---
        let token = sessionStorage.getItem('token');
        
        // --- SIMULATION (Only if NO token found) ---
        // In real app, redirect to login if !token
        if (!token) {
           console.log("No session token found. Simulating preview...");
           await new Promise(resolve => setTimeout(resolve, 800));
           // To allow preview without real login, we throw here to hit fallback
           throw new Error("Simulated API failure for preview");
        }
        // ------------------------------------------

        if (token === 'undefined' || token === 'null') {
          throw new Error("No valid authentication token found. Please log in.");
        }

        const userRes = await fetch(`${API_URL}/auth/user`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json', 'token': `${token}` },
        });

        if (!userRes.ok) {
           if (userRes.status === 401) { 
             sessionStorage.removeItem('token'); 
             throw new Error("Session expired."); 
           }
           throw new Error("Failed to fetch user data");
        }
        const userData = await userRes.json();
        setCurrentUser(userData);

        const sessionRes = await fetch(`${API_URL}/course/sessions`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json', 'token': `${token}` },
        });

        if (sessionRes.ok) {
          const sessionsData = await sessionRes.json();
          setSessions(sessionsData);
        } else {
          //  setSessions(MOCK_SESSIONS);
        }

      } catch (err) {
        console.warn("API Fetch Failed (Using Fallback Data):", err.message);
        setError(err.message);
        // setCurrentUser(MOCK_USER);
        // setSessions(MOCK_SESSIONS);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <>
        {/* <style>{cssStyles}</style> */}
        <div className="loading-container">
          <div className="animate-spin" style={{ width: 40, height: 40, border: '3px solid #333', borderTopColor: 'white', borderRadius: '50%' }}></div>
        </div>
      </>
    );
  }
  // --- STATS CALCULATION ---
  const completedSessionsCount = sessions.filter(s => s.isCompleted).length;
  const totalDays = 15;
  const daysPassed = currentUser ? Math.floor((new Date() - new Date(currentUser.createdAt)) / (1000 * 60 * 60 * 24)) : 0;
  const daysRemaining = Math.max(0, totalDays - daysPassed);

  return (
   <>
      <UserNavbar user={currentUser} onLogout={clearSession} />
   <div className="dashboard-scope">

     {/* --- MAIN CONTENT --- */}
        <div className="scrollable-area">
            <div className="content-max-width">
              
              {/* TOP GRID: Banner + Flashcard */}
              <div className="dashboard-top-grid">
                <div className="welcome-banner">
                  <h1 className="welcome-title">Welcome back, {currentUser?.Name?.split(' ')[0]}!</h1>
                  <p className="welcome-sub">You are on Day {Math.min(totalDays, daysPassed + 1)} of your {totalDays}-day transformation journey. Keep up the momentum!</p>
                  <div className="banner-stats">
                    <div className="stat-pill"><CheckCircle size={18} color="#fff" /> {completedSessionsCount} Sessions Completed</div>
                    <div className="stat-pill"><Clock size={18} color="#fff" /> {daysRemaining} Days Remaining</div>
                  </div>
                </div>

                <div className="flashcard">
                  <div className="flashcard-header">
                    <Lightbulb size={16} style={{ marginRight: '6px' }} />
                    Daily Insight
                  </div>
                  <p className="flashcard-content">"Growth happens when you start doing the things you aren't qualified to do."</p>
                  <div className="flashcard-footer">— Steven Bartlett</div>
                </div>
              </div>

              

              {/* Linked List Container */}
              <div className="sessions-list">
                <div className="timeline-line"></div>
                
                {sessions.map((session) => (
                  <SessionListItem
                    key={session._id || session.dayNumber}
                    session={session}
                    userCreatedAt={currentUser?.createdAt}
                    onOpenReflection={handleOpenReflection}
                    onStartSession={handleStartSession}
                  />
                ))}
              </div>

            </div>
        </div>

        {/* <ReflectionModal 
          isOpen={isReflectionModalOpen} 
          onClose={() => setIsReflectionModalOpen(false)} 
          session={selectedSession} 
        /> */}

        <AudioPlayerModal 
          isOpen={!!audioSession} 
          onClose={() => setAudioSession(null)} 
          session={audioSession} 
          onComplete={handleAudioComplete}
        />

      </div></>
  )
}

export default UserDashboard