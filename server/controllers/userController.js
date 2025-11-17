const ApiError = require('../error/apiError');
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { User } = require('../models/models')

const generateJwt = (id, email, role) => {
  return jwt.sign(
    {id, email, role},
    process.env.SECRET_KEY,
    {expiresIn: '24h'}
  )
}

class UserController {
  // //////////////////////////////////////////////
  /*async registration(req, res, next) {
    try {
      const { email, password, role } = req.body
      if (!email || !password) {
        return next(ApiError.badRequest('Некорректный email или пароль'))
      }
      
      const candidate = await User.findOne({ where: { email } })
      if (candidate) {
        return next(ApiError.badRequest('Пользователь с таким email уже существует'))
      }
      
      const hashPassword = await bcrypt.hash(password, 5)
      const user = await User.create({ email, role, password: hashPassword })
      const token = generateJwt(user.id, user.email, user.role)
      return res.json({ token })
    } catch (e) {
      next(ApiError.internal(e.message))
    }
  }*/
 // //////////////////////////////// режим разработка
 
 async registration(req, res, next) {
  try {
    const { email, password, role } = req.body
    if (!email || !password) {
      return next(ApiError.badRequest('Некорректный email или пароль'))
    }
    
    const candidate = await User.findOne({ where: { email } })
    if (candidate) {
      return next(ApiError.badRequest('Пользователь с таким email уже существует'))
    }
    
    const hashPassword = await bcrypt.hash(password, 5)
    
    // Используем переданную роль или по умолчанию 'USER'
    const userRole = role || 'ADMIN'
    
    const user = await User.create({ 
      email, 
      role: userRole, 
      password: hashPassword 
    })
    
    const token = generateJwt(user.id, user.email, user.role)
    return res.json({ token })
  } catch (e) {
    next(ApiError.internal(e.message))
  }
}
// //////////////////////////////////////
  async login(req, res, next) {
    try {
      const { email, password } = req.body
      const user = await User.findOne({ where: { email } })
      if (!user) {
        return next(ApiError.badRequest('Пользователь не найден'))
      }
      
      const comparePassword = bcrypt.compareSync(password, user.password)
      if (!comparePassword) {
        return next(ApiError.badRequest('Неверный пароль'))
      }
      
      const token = generateJwt(user.id, user.email, user.role)
      return res.json({ token })
    } catch (e) {
      next(ApiError.internal(e.message))
    }
  }

  async checkAuth(req, res, next) {
    try {
      const token = generateJwt(req.user.id, req.user.email, req.user.role)
      return res.json({ token })
    } catch (e) {
      next(ApiError.unauthorized('Ошибка авторизации'))
    }
  }
}

module.exports = new UserController()
