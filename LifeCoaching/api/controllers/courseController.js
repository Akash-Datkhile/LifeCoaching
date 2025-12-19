const Session = require('../models/Session');
const Reflection = require('../models/Reflection');
const User = require('../models/User');

// 1. Get All Sessions (With Drip Feed & Completion Logic)
// Route: GET /api/program/sessions
exports.getSessions = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    let sessions = await Session.find().sort({ dayNumber: 1 });

    // --- AUTO-SEED FAILSAFE ---
   // --- AUTO-SEED FAILSAFE ---
    // If the database is empty (first run), populate it with the provided curriculum.
    if (sessions.length === 0) {
      console.log('⚠️ No sessions found in DB. Auto-seeding your 15-day curriculum...');
      
      const defaultSessions = [
        // --- ONE : ONE SESSIONS ---
        {
          dayNumber: 1,
          title: "Reviling",
          type: "One:One",
          contextPoints: [
            "Reviling what they consider themselves (Blind spot)",
            "Showing them by default context which they made for themselves",
            "Impact of it",
            "Make them face it and make them understand that it is harmless fear"
          ]
        },
        {
          dayNumber: 3,
          title: "Live Simply Unreasonable Life",
          type: "One:One",
          contextPoints: [
            "To live Courageous life",
            "To get present, how past impacting Decisions",
            "To live a Present and reason free or unreasonable Life"
          ]
        },
        {
          dayNumber: 4,
          title: "4 Power tools for Powerful Life",
          type: "One:One",
          contextPoints: [
            "Proving 4 tools to make Life easy",
            "Key of success – Discipline",
            "Registration of Possibility – Shared Vision",
            "Team Work – Family & friend",
            "Keep Possibility alive – Life For"
          ]
        },
        {
          dayNumber: 6,
          title: "Winning and Losing Qualities",
          type: "One:One",
          contextPoints: [
            "Awareness of winning and losing factor",
            "Expansion of Strength"
          ]
        },

        // --- RECORDED SESSIONS ---
        {
          dayNumber: 2,
          title: "Sparkling Noise in My head",
          type: "Recorded",
          mediaUrl: "INSERT_FIREBASE_URL_FOR_DAY_2_HERE", 
          contextPoints: [
            "Realtime Navigation of life",
            "Getting present to clutter of thoughts",
            "Creating space for Focus"
          ]
        },
        {
          dayNumber: 5,
          title: "Reality of Right Now",
          type: "Recorded",
          mediaUrl: "INSERT_FIREBASE_URL_FOR_DAY_5_HERE",
          contextPoints: [
            "Empty the Present",
            "Awareness of unbeatable Past or its impact on everything"
          ]
        },
        {
          dayNumber: 7,
          title: "Healing Relationship Beyond Anger",
          type: "Recorded",
          mediaUrl: "INSERT_FIREBASE_URL_FOR_DAY_7_HERE",
          contextPoints: [
            "Inner Peace in Relations",
            "Healthier Relations"
          ]
        },
        {
          dayNumber: 8,
          title: "Realistic Dreams",
          type: "Recorded",
          mediaUrl: "INSERT_FIREBASE_URL_FOR_DAY_8_HERE",
          contextPoints: [
            "Creating Magical Life",
            "Realtime creation of future in Present"
          ]
        },
        {
          dayNumber: 9,
          title: "Self-Pity",
          type: "Recorded",
          mediaUrl: "INSERT_FIREBASE_URL_FOR_DAY_9_HERE",
          contextPoints: [
            "Real reason for Dependency",
            "Reason of laziness and freedom"
          ]
        },
        {
          dayNumber: 10,
          title: "Sehajta (Simplicity)",
          type: "Recorded",
          mediaUrl: "INSERT_FIREBASE_URL_FOR_DAY_10_HERE",
          contextPoints: [
            "Release the Triggers",
            "Get peace of mind"
          ]
        },
        {
          dayNumber: 11,
          title: "Assumptions of Life",
          type: "Recorded",
          mediaUrl: "INSERT_FIREBASE_URL_FOR_DAY_11_HERE",
          contextPoints: [
            "Freedom from Social agreements",
            "Clarity in life"
          ]
        },
        {
          dayNumber: 12,
          title: "Overthinking",
          type: "Recorded",
          mediaUrl: "INSERT_FIREBASE_URL_FOR_DAY_12_HERE",
          contextPoints: [
            "Don’t take yourself seriously",
            "Confidence vs overconfidence"
          ]
        },
        {
          dayNumber: 13,
          title: "Child Within You",
          type: "Recorded",
          mediaUrl: "INSERT_FIREBASE_URL_FOR_DAY_13_HERE",
          contextPoints: [
            "Connection with childhood",
            "Freedom from the past"
          ]
        },
        {
          dayNumber: 14,
          title: "Santulan – The art of Balance",
          type: "Recorded",
          mediaUrl: "INSERT_FIREBASE_URL_FOR_DAY_14_HERE",
          contextPoints: [
            "Ability to handle Emotions"
          ]
        },
        {
          dayNumber: 15,
          title: "How to maintain Consistency",
          type: "Recorded",
          mediaUrl: "INSERT_FIREBASE_URL_FOR_DAY_15_HERE",
          contextPoints: [
            "Generating happiness",
            "Practicing happiness"
          ]
        }
      ];
      await Session.insertMany(defaultSessions);
      sessions = await Session.find().sort({ dayNumber: 1 });
    }

    const oneDay = 24 * 60 * 60 * 1000;
    const today = new Date();
    const joinedDate = new Date(user.createdAt);
    const diffTime = Math.max(0, today - joinedDate);
    const daysSinceJoined = Math.floor(diffTime / oneDay) + 1;

    // Safety: Ensure completedSessions is an array and convert ObjectIds to Strings for comparison
    const completedList = Array.isArray(user.completedSessions) 
      ? user.completedSessions.map(id => id.toString()) 
      : [];

    const sessionsWithStatus = sessions.map(session => {
      let isUnlocked = false;
      if (session.dayNumber === 1) {
        isUnlocked = true;
      } else if (user.hasPaid) {
        isUnlocked = session.dayNumber <= daysSinceJoined;
      }
      
      const secureSession = session.toObject();
      // Compare as strings to ensure accuracy
      const isCompleted = completedList.includes(session._id.toString());

      if (!isUnlocked) {
        secureSession.mediaUrl = null;
        if (user.hasPaid) {
           secureSession.contextPoints = [`This content unlocks on Day ${session.dayNumber} of your journey.`];
        } else {
           secureSession.contextPoints = ["Locked Content. Please register to access."];
        }
      } 

      return {
        ...secureSession,
        isLocked: !isUnlocked,
        isCompleted: isCompleted
      };
    });

    res.json(sessionsWithStatus);

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// 2. Submit Reflection
exports.submitReflection = async (req, res) => {
  try {
    const { sessionId, takeaways } = req.body;
    const user = await User.findById(req.user.id);
    if (!user.hasPaid) {
      return res.status(403).json({ message: 'Premium feature.' });
    }

    let reflection = await Reflection.findOne({ user: req.user.id, session: sessionId });

    if (reflection) {
      reflection.takeaways = takeaways;
      reflection.createdAt = Date.now();
      await reflection.save();
    } else {
      reflection = new Reflection({
        user: req.user.id,
        session: sessionId,
        takeaways
      });
      await reflection.save();
    }
    res.json({ success: true, message: 'Reflection Saved' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// 3. Mock Payment
exports.processPayment = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    user.hasPaid = true;
    await user.save();
    res.json({ success: true, message: 'Payment Successful. Course Unlocked.' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// 4. Mark Session as Complete (With Data Repair)
// Route: PUT /api/course/sessions/:id/complete
exports.isSessionComplete = async (req, res) => {
  try {
    const sessionId = req.params.id;
    const userId = req.user.id;

    // Try standard atomic update
    try {
        const updatedUser = await User.findByIdAndUpdate(
          userId,
          { $addToSet: { completedSessions: sessionId } }, // Only adds if unique
          { new: true, upsert: false }
        );
        
        if (!updatedUser) return res.status(404).json({ message: "User not found" });

        return res.json({ 
            message: "Session marked as complete", 
            completedSessions: updatedUser.completedSessions 
        });

    } catch (mongoError) {
        // If "Cannot apply $addToSet to non-array field" error occurs (e.g., corrupted data)
        if (mongoError.code === 2 || mongoError.message.includes("non-array") || mongoError.message.includes("Plan executor error")) {
            console.warn(`Data Repair: User ${userId} had invalid 'completedSessions' type. Resetting...`);
            
            const updatedUser = await User.findByIdAndUpdate(
                userId,
                { completedSessions: [sessionId] }, // Force overwrite with new array
                { new: true }
            );
            
            return res.json({ 
                message: "Session marked as complete (Data Repaired)", 
                completedSessions: updatedUser.completedSessions 
            });
        }
        
        throw mongoError; // Rethrow other errors
    }

  } catch (err) {
    console.error("Completion Error:", err.message);
    res.status(500).json({ message: err.message });
  }
};