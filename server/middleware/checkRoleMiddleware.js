// server/middleware/checkRoleMiddleware.js
module.exports = function(role) {
  return function (req, res, next) {
    if (req.method === "OPTIONS") {
      next()
    }
    
    try {
      if (req.user.role !== role) {
        return res.status(403).json({ message: "Нет доступа" })
      }
      next()
    } catch (e) {
      res.status(403).json({ message: "Нет доступа" })
    }
  }
}
