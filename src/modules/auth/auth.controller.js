const authService = require('./auth.service');

const register = async (req, res, next) => {
  try {
    const { user, tokens } = await authService.register(req.body);
    res.status(201).json({
      status: 'success',
      data: { user, tokens },
    });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { user, tokens } = await authService.login(req.body);
    res.json({
      status: 'success',
      data: { user, tokens },
    });
  } catch (err) {
    next(err);
  }
};

const refresh = async (req, res, next) => {
  try {
    const { tokens } = await authService.refreshAuth(req.body.refreshToken);
    res.json({
      status: 'success',
      data: { tokens },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, refresh };
