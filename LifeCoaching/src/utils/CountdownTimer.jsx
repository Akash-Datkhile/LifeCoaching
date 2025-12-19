import React, { useState, useEffect } from 'react';
import {  Clock} from 'lucide-react';
import '../css/dashboard.css';

const CountdownTimer =({ targetDate }) => {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = new Date(targetDate) - new Date();
      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        return `${days}d ${hours}h`;
      }
      return "Soon";
    };
    setTimeLeft(calculateTimeLeft());
  }, [targetDate]);

  return <span style={{ fontFamily: 'monospace', fontSize: '0.9rem' }}>{timeLeft}</span>;
};

export default CountdownTimer