const jwt = require('jsonwebtoken');
const User = require('../users/user.model');
const config = require('../../config');
const ApiError = require('../../utils/ApiError');

const generateTokens = (user) => {
  const payload = { sub: user._id, email: user.email };

  const accessToken = jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.accessExpiry,
  });

  const refreshToken = jwt.sign({ ...payload, type: 'refresh' }, config.jwt.secret, {
    expiresIn: config.jwt.refreshExpiry,
  });

  return { accessToken, refreshToken };
};

const register = async ({ name, email, password }) => {
  const existing = await User.findOne({ email });
  if (existing) {
    throw ApiError.conflict('Email already registered');
  }

  const user = await User.create({ name, email, password });
  const tokens = generateTokens(user);

  return { user, tokens };
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const tokens = generateTokens(user);
  return { user, tokens };
};

const refreshAuth = async (refreshToken) => {
  try {
    const decoded = jwt.verify(refreshToken, config.jwt.secret);
    if (decoded.type !== 'refresh') {
      throw ApiError.unauthorized('Invalid refresh token');
    }

    const user = await User.findById(decoded.sub);
    if (!user) {
      throw ApiError.unauthorized('User not found');
    }

    const tokens = generateTokens(user);
    return { tokens };
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw ApiError.unauthorized('Invalid refresh token');
  }
};

module.exports = { register, login, refreshAuth };
