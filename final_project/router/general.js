const express = require('express');
const axios = require('axios');
const books = require('./booksdb.js');
const {isValid,users,registerUser}=require('./auth_users.js');
const public_users=express.Router();
public_users.post('/register',(req,res)=>{
  const {username,password}=req.body || {};
  if(!isValid(username)||typeof password!=='string'||!password.trim()) return res.status(400).json({message:'Valid username and password required'});
  if(users.some(u=>u.username===username)) return res.status(409).json({message:'User already exists'});
  registerUser(username,password);
  res.status(201).json({message:'User successfully registered'});
});
public_users.get('/',(req,res)=>res.json(books));
public_users.get('/isbn/:isbn',(req,res)=>{
  if(!Object.hasOwn(books,req.params.isbn)) return res.status(404).json({message:'Book not found'});
  res.json(books[req.params.isbn]);
});
const search=(field,value)=>Object.values(books).filter(book=>book[field].toLowerCase()===value.toLowerCase());
public_users.get('/author/:author',(req,res)=>res.json(search('author',req.params.author)));
public_users.get('/title/:title',(req,res)=>res.json(search('title',req.params.title)));
public_users.get('/review/:isbn',(req,res)=>{
  if(!Object.hasOwn(books,req.params.isbn)) return res.status(404).json({message:'Book not found'});
  res.json(books[req.params.isbn].reviews);
});
// Tasks 10-13: asynchronous Axios client functions.
const client=axios.create({baseURL:process.env.BOOKSHOP_URL || 'http://localhost:5000',timeout:10000});
// Retrieve all books using a Promise callback.
const getAllBooks=()=>client.get('/').then(response=>response.data);
// Retrieve a book by ISBN using a Promise.
const getBooksByISBN=isbn=>client.get('/isbn/'+encodeURIComponent(isbn)).then(response=>response.data);
// Search by author using async/await.
async function getBooksByAuthor(author){
  const response=await client.get('/author/'+encodeURIComponent(author));
  return response.data;
}
// Search by title using async/await.
async function getBooksByTitle(title){
  const response=await client.get('/title/'+encodeURIComponent(title));
  return response.data;
}
module.exports={general:public_users,getAllBooks,getBooksByISBN,getBooksByAuthor,getBooksByTitle};
