import React, { useState, useEffect } from 'react';
import { 
  Home, 
  BookOpen, 
  User, 
  Settings, 
  LogOut, 
  Menu, 
  Bell, 
  Search, 
  Lock, 
  Unlock, 
  PlayCircle, 
  Edit3, 
  Clock, 
  CheckCircle,
  X,
  ChevronRight,
  Check,
  Lightbulb
} from 'lucide-react';
import '../../css/dashboard.css';
const AudioPlayerModal =  ({ isOpen, onClose, session, onComplete }) => {
  if (!isOpen || !session) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white' }}>Now Playing</h3>
            <p style={{ fontSize: '0.875rem', color: '#a3a3a3' }}>{session.title}</p>
          </div>
          <button onClick={onClose} className="close-btn"><X size={24} /></button>
        </div>
        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', padding: '2rem' }}>
          <div style={{ width: '64px', height: '64px', background: '#262626', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
             <PlayCircle size={32} color="white" />
          </div>
          <audio controls style={{ width: '100%' }}>
            <source src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" type="audio/mpeg" />
            Your browser does not support the audio element.
          </audio>
          <p style={{ textAlign: 'center', color: '#737373', fontSize: '0.875rem' }}>
            Listen to the full session to complete this step.
          </p>
        </div>
        <div className="modal-footer">
          <button onClick={onClose} className="btn btn-outline" style={{ border: 'none', color: '#a3a3a3' }}>Close</button>
          <button onClick={() => onComplete(session._id)} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle size={16} /> Mark as Complete
          </button>
        </div>
      </div>
    </div>
  );
}

export default AudioPlayerModal