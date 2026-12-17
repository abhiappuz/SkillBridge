/**
 * Restricts a protected route to accounts with administrator access.
 */
const requireAdmin = (req, res, next) => {
  if (req.user?.accessRole !== 'admin') {
    return res.status(403).json({ message: 'Administrator access required' });
  }
  return next();
};

module.exports = { requireAdmin };
