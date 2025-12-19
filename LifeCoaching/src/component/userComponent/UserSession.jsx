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
import CountdownTimer from '../../utils/CountdownTimer';


const UserSession = ({ session, userCreatedAt, onOpenReflection, onStartSession }) => {
 const unlockDate = userCreatedAt 
    ? new Date(new Date(userCreatedAt).getTime() + (session.dayNumber - 1) * 24 * 60 * 60 * 1000)
    : new Date();
  
  const isLocked = session.isLocked;
  const isCompleted = session.isCompleted;

  let stateClass = "active";
  if (isCompleted) stateClass = "completed";
  if (isLocked) stateClass = "locked";

  return (
    <div className="session-list-item">
      <div className="timeline-marker-col">
        <div className={`day-circle ${stateClass}`}>
          <span>Day</span>
          <span>{session.dayNumber}</span>
        </div>
      </div>

      <div className={`session-content-card ${stateClass}`}>
        <div className="card-top-row">
          <div className="card-top-left">
             <h3 className={`session-title ${isLocked ? 'locked' : ''}`}>{session.title}</h3>
             
             <div className="meta-row">
               <div className="meta-item">
                 {/* Icon Logic: One:One gets User icon, Recorded gets PlayCircle */}
                 {session.type === 'Recorded' ? <PlayCircle size={14} /> : 
                  session.type === 'One:One' ? <User size={14} /> : <BookOpen size={14} />}
                 {session.type}
               </div>
               <span>•</span>
               <div className="meta-item">
                 <Clock size={14} /> 20 mins
               </div>
             </div>
          </div>

          {isCompleted ? (
            <div className="status-badge completed">
              <CheckCircle size={14} style={{ marginRight: '4px' }} />
              Completed
            </div>
          ) : isLocked ? (
             <div className="status-badge locked">
               <Lock size={14} />
             </div>
          ) : (
            <Unlock size={18} color="white" style={{ opacity: 0.5 }} />
          )}
        </div>

        <ul className="context-list">
          {session.contextPoints && session.contextPoints.slice(0, 3).map((point, index) => (
            <li key={index} className={`context-item ${isLocked ? 'locked' : ''}`}>
              <span className={`bullet ${isCompleted ? 'completed' : ''}`}></span>
              {point}
            </li>
          ))}
        </ul>

        <div className={`card-footer ${isLocked ? 'locked' : ''}`}>
          {isLocked ? (
            <div className="countdown-text">
              <Lock size={14} />
              <CountdownTimer targetDate={unlockDate} />
            </div>
          ) : isCompleted ? (
             <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => onOpenReflection(session)} className="btn1 btnoutline">
                  <Edit3 size={16} /> Edit
                </button>
                <button className="btn1 btnoutline" style={{ color: '#000', borderColor: '#000' }}>
                   Review
                </button>
             </div>
          ) : (
            <div style={{ display: 'flex', gap: '10px', width: '100%' }}>
              <button onClick={() => onOpenReflection(session)} className="btn1 btnoutline" style={{ flex: 1 }}>
                <Edit3 size={16} /> Reflect
              </button>
              <button onClick={() => onStartSession(session._id)} className="btn1 btnprimary" style={{ flex: 1 }}>
                Start <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default UserSession