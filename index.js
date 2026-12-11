const express = require('express');
const cookieSession = require('cookie-session');
const bcrypt = require('bcryptjs');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');

const app = express();
const port = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

app.set('trust proxy', 1);
app.set('view engine', 'ejs');
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:'],
      scriptSrc: ["'self'"]
    }
  }
}));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));
app.use(express.static('public'));
app.use(cookieSession({
  name: 'sssz_admin_session',
  keys: [process.env.SESSION_SECRET || 'development-only-change-this-secret'],
  httpOnly: true,
  sameSite: 'strict',
  secure: isProduction,
  maxAge: 2 * 60 * 60 * 1000
}));

const loginLimiter = rateLimit({
  windowMs: 15 *  60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: 'Bạn đã thử đăng nhập quá nhiều lần. Vui lòng thử lại sau 15 phút.'
});

function requireAdmin(req, res, next) {
  if (req.session && req.session.isAdmin === true) return next();
  return res.redirect('/admin');
}

app.get('/', (req, res) => {
  res.render('store', { title: 'SSSZ Store' });
});

app.get('/admin', (req, res) => {
  if (req.session && req.session.isAdmin === true) return res.redirect('/admin/dashboard');
  res.render('admin-login', { error: null });
});

app.post('/admin/login', loginLimiter, async (req, res) => {
  const username = process.env.ADMIN_USERNAME;
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;
  const { username: enteredUsername, password } = req.body;

  if (!username || !passwordHash || !process.env.SESSION_SECRET) {
    return res.status(503).render('admin-login', {
      error: 'Hệ thống chưa được cấu hình thông tin quản trị. Vui lòng thiết lập biến môi trường.'
    });
  }

  const usernameOk = typeof enteredUsername === 'string' &&
    enteredUsername.length <= 100 &&
    enteredUsername === username;
  const passwordOk = typeof password === 'string' &&
    password.length <= 200 &&
    await bcrypt.compare(password, passwordHash).catch(() => false);

  if (!usernameOk || !passwordOk) {
    return res.status(401).render('admin-login', {
      error: 'Tên đăng nhập hoặc mật khẩu không chính xác.'
    });
  }

  req.session = { isAdmin: true, issuedAt: Date.now() };
  return res.redirect('/admin/dashboard');
});

app.get('/admin/dashboard', requireAdmin, (req, res) => {
  res.render('admin-dashboard');
});

app.post('/admin/logout', requireAdmin, (req, res) => {
  req.session = null;
  res.redirect('/admin');
});

app.listen(port, () => {
  console.log(`SSSZ Store is running on port ${port}`);
});
