/**
 * Auth Controller
 * Handles HTTP requests for authentication endpoints
 */
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const authService = require('../services/authService');

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);

  new ApiResponse(201, result, 'Registration successful').send(res);
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);

  new ApiResponse(200, result, 'Login successful').send(res);
});

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getProfile(req.user._id);

  ApiResponse.ok(user, 'Profile retrieved').send(res);
});

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const user = await authService.updateProfile(req.user._id, req.body);

  ApiResponse.ok(user, 'Profile updated').send(res);
});

// @desc    Change password
// @route   POST /api/auth/change-password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
  const tokens = await authService.changePassword(req.user._id, req.body);

  ApiResponse.ok(tokens, 'Password changed successfully').send(res);
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.user._id);

  ApiResponse.ok(null, 'Logged out successfully').send(res);
});

module.exports = { register, login, getMe, updateProfile, changePassword, logout };
