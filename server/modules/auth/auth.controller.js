/**
 * Authentication controller.
 * Handles register, login, get current user (me).
 * Uses the User model and JSON Web Tokens (JWT).
 * All passwords are hashed using bcryptjs before being stored.
 */
const User = require('./auth.model');
const jwt = require('jsonwebtoken');

// ---------------------------------------------------------------------------
// Helper: generate a short-lived JWT access token
// ---------------------------------------------------------------------------
const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user._id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );
};

// ---------------------------------------------------------------------------
// POST /api/auth/register
// ---------------------------------------------------------------------------
const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validate required fields
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'All fields (username, email, password) are required' });
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    // Create new user (this uses the static createUser which hashes the password)
    const user = await User.createUser(username, email, password);

    // Generate JWT token
    const token = generateAccessToken(user);

    // Return user info (without password) and token
    const userResponse = {
      id: user._id,
      username: user.username,
      email: user.email,
      accessRole: user.accessRole,
    };

    res.status(201).json({ token, user: userResponse });
  } catch (error) {
    console.error('Register error:', error.message);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// ---------------------------------------------------------------------------
// POST /api/auth/login
// ---------------------------------------------------------------------------
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Compare provided password with stored hash
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = generateAccessToken(user);

    // Return user info and token
    const userResponse = {
      id: user._id,
      username: user.username,
      email: user.email,
      accessRole: user.accessRole,
    };

    res.json({ token, user: userResponse });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// ---------------------------------------------------------------------------
// GET /api/auth/me (protected)
// ---------------------------------------------------------------------------
// Note: This route expects req.user to be set by auth middleware.
// The middleware implementation is in auth.middleware.js
const me = async (req, res) => {
  try {
    // req.user is injected by the authentication middleware
    const user = req.user;
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized: no user found' });
    }

    const userResponse = {
      id: user._id,
      username: user.username,
      email: user.email,
      accessRole: user.accessRole,
    };

    res.json(userResponse);
  } catch (error) {
    console.error('Me error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { register, login, me };
