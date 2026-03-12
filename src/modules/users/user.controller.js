const userService = require('./user.service');

const getMe = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.user.id);
    res.json({ status: 'success', data: { user } });
  } catch (err) {
    next(err);
  }
};

const updateMe = async (req, res, next) => {
  try {
    const user = await userService.updateUser(req.user.id, req.body);
    res.json({ status: 'success', data: { user } });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMe, updateMe };
