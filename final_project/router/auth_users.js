const express = require('express');
const jwt = require('jsonwebtoken');
const { scryptSync, randomBytes, timingSafeEqual } = require('crypto');
const books = require('./booksdb.js');
const regd_users = express.Router();
const users = [];
const isValid = username => typeof username === 'string' && username.trim().length > 0 && !['__proto__','constructor','prototype'].includes(username);
const authenticatedUser = (username,password) => {
  const user = users.find(u=>u.username===username);
  return !!user && typeof password==='string' && timingSafeEqual(user.hash,scryptSync(password,user.salt,64));
};
const registerUser = (username,password) => {
  const salt = randomBytes(16).toString('hex');
  users.push({username,salt,hash:scryptSync(password,salt,64)});
};
regd_users.post('/login',(req,res)=>{
  const {username,password}=req.body || {};
  if(!authenticatedUser(username,password)) return res.status(401).json({message:'Invalid username or password'});
  const accessToken=jwt.sign({username},req.app.get('jwtSecret'),{expiresIn:'1h'});
  req.session.authorization={accessToken,username};
  res.json({message:'User successfully logged in',accessToken});
});
regd_users.put('/auth/review/:isbn',(req,res)=>{
  const isbn=req.params.isbn;
  if(!Object.hasOwn(books,isbn)) return res.status(404).json({message:'Book not found'});
  const review=req.query.review ?? req.body?.review;
  if(typeof review!=='string'||!review.trim()) return res.status(400).json({message:'Review is required'});
  books[isbn].reviews[req.user.username]=review;
  res.json({message:'Review added or updated successfully',reviews:books[isbn].reviews});
});
regd_users.delete('/auth/review/:isbn',(req,res)=>{
  const isbn=req.params.isbn;
  if(!Object.hasOwn(books,isbn)) return res.status(404).json({message:'Book not found'});
  if(!Object.hasOwn(books[isbn].reviews,req.user.username)) return res.status(404).json({message:'Review not found'});
  delete books[isbn].reviews[req.user.username];
  res.json({message:'Review deleted successfully',reviews:books[isbn].reviews});
});
module.exports={authenticated:regd_users,isValid,users,registerUser,authenticatedUser};
