const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session');
const { randomBytes } = require('crypto');
const customer_routes = require('./router/auth_users.js');
const genl_routes = require('./router/general.js').general;
const app = express();
const secret = process.env.JWT_SECRET || randomBytes(32).toString('hex');
app.set('jwtSecret', secret);
app.use(express.json());
app.use('/customer', session({secret, resave:false, saveUninitialized:false, cookie:{httpOnly:true,sameSite:'lax'}}));
app.use('/customer/auth', (req,res,next) => {
  try {
    const token = req.session.authorization?.accessToken || req.headers.authorization?.match(/^Bearer (.+)$/i)?.[1];
    req.user = jwt.verify(token, secret);
    next();
  } catch { res.status(401).json({message:'Authentication required'}); }
});
app.use('/customer', customer_routes.authenticated);
app.use('/', genl_routes);
const PORT = process.env.PORT || 5000;
app.listen(PORT,()=>console.log('Server is running on port '+PORT));
