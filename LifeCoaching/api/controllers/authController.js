const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');
const User = require('../models/User');
const Token = require('../models/Token');

// Register User (Includes Payment Success Logic)
exports.register = async (req, res) => {
  try {
    const { Name, email, phone, password } = req.body;

    // 1. Validation & Trimming
    if (!email || !password || !Name) {
      return res.status(400).json({ message: 'Please fill in all fields' });
    }
    const normalizedEmail = email.toLowerCase().trim();
    const cleanPassword = password.trim();

    // 2. Check existing user
    let user = await User.findOne({ email: normalizedEmail });
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // 3. Encrypt password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(cleanPassword, salt);

    // 4. Create User
    // IMPORTANT: hasPaid is set to TRUE immediately because registration acts as payment
    user = new User({
      Name: Name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: hashedPassword, 
      hasPaid: true, 
      completedSessions: []
    });

    await user.save();

    // 5. Generate Token
    const payload = { user: { id: user.id } };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '7d' },
      (err, token) => {
        if (err) throw err;
        res.status(201).json({ 
          token, 
          user: { 
            id: user.id, 
            name: user.Name, 
            email: user.email, 
            phone: user.phone,
            hasPaid: user.hasPaid,
            profilePicture: user.profilePicture,
            completedSessions: user.completedSessions
          } 
        });
      }
    );
  } catch (err) {
    console.error('[Register Error]', err.message);
    res.status(500).send('Server Error');
  }
};

// Login User
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validation & Trimming
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }
    const normalizedEmail = email.toLowerCase().trim();
    const cleanPassword = password.trim();

    // 2. Check for user
    let user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(400).json({ message: 'Invalid Credentials' });
    }

    // 3. Check password
    const isMatch = await bcrypt.compare(cleanPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid Credentials' });
    }

    // 4. Return Token
    const payload = { user: { id: user.id } };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '7d' },
      (err, token) => {
        if (err) throw err;
        res.json({ 
          token, 
          user: { 
            id: user.id, 
            name: user.Name, 
            email: user.email, 
            phone: user.phone,
            hasPaid: user.hasPaid, 
            profilePicture: user.profilePicture,
            completedSessions: user.completedSessions
          } 
        });
      }
    );
    console.log("login successful")
  } catch (err) {
    console.error('[Login Error]', err.message);
    res.status(500).send('Server Error');
  }
};

// Update Profile
exports.updateProfile = async (req, res) => {
  try {
    const { password, phone, profilePicture } = req.body;
    
    const userId = req.user.id;
    let user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (phone) user.phone = phone.trim();
    if (profilePicture) user.profilePicture = profilePicture.trim();

    if (password) {
      const cleanPassword = password.trim();
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(cleanPassword, salt);
    }

    await user.save();

    const updatedUser = await User.findById(userId).select('-password');

    res.json({ 
      success: true, 
      user: {
        id: updatedUser.id,
        name: updatedUser.Name,
        phone: updatedUser.phone,
        email: updatedUser.email,
        profilePicture: updatedUser.profilePicture,
        hasPaid: updatedUser.hasPaid
      },
      message: 'Profile updated successfully' 
    });

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// Get Current User
exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// Forgot Password
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await Token.deleteMany({ userId: user._id });

    const resetToken = crypto.randomBytes(32).toString('hex');
    const hash = await bcrypt.hash(resetToken, 10);

    await Token.create({
      userId: user._id,
      token: hash,
      createdAt: Date.now(),
    });

    const link = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}&id=${user._id}`;
    
    await sendEmail({
      email: user.email,
      subject: 'Password Reset Request',
      message: `Click the link to reset your password: ${link}`,
    });

    res.status(200).json({ success: true, message: 'Password reset link sent to email' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
};

// Reset Password
exports.resetPassword = async (req, res) => {
  try {
    const { userId, token, newPassword } = req.body;

    const passwordResetToken = await Token.findOne({ userId });
    if (!passwordResetToken) {
      return res.status(400).json({ message: 'Invalid or expired token' });
    }

    const isValid = await bcrypt.compare(token, passwordResetToken.token);
    if (!isValid) {
      return res.status(400).json({ message: 'Invalid or expired token' });
    }

    const user = await User.findById(userId);
    const salt = await bcrypt.genSalt(10);
    const cleanPassword = newPassword.trim();
    user.password = await bcrypt.hash(cleanPassword, salt);
    await user.save();

    await Token.deleteOne({ _id: passwordResetToken._id });

    res.json({ success: true, message: 'Password reset successful' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
};