const express = require('express');
const router =express.Router();
const School =require("../models/schools.js");
const wrapAsync =require("../utils/wrapAsync");
const passport =require("passport");
const {saveRedirectUrl} =require("../middleware.js")

/*main route */
router.get("/", (req, res) => {
  res.render("listings/main");
});
/* =======================
   AUTH ROUTES
======================= */
router.get('/login', (req, res) => {
  res.render('schools/login');
});

//authorize user login
router.post(
  "/login", saveRedirectUrl,
  passport.authenticate("local", {
    
    failureFlash: "Invalid email or password",
    failureRedirect: "/login"
  }),
  (req, res) => {
    req.flash("success", "Welcome back!"); 
    let redirectUrl = res.locals.redirectUrl || '/requirements' ;
    res.redirect(redirectUrl);
  }
);


router.get('/signup', (req, res) => {
  res.render('schools/register');
});


//add school to db
router.post('/signup', async (req,res) =>{
    try{
    const { school, password } = req.body;

    // Create school instance WITHOUT password
    const newSchool = new School(school);

    // passport-local-mongoose handles hashing & saving
    const registeredSchool = await School.register(newSchool, password);
    console.log(registeredSchool);
    req.login(registeredSchool, (err)=>{
        if(err){
            next(err);
        }
        req.flash("success", "registeration successful👍");
        res.redirect("/index");
    })
    
    } catch(err){
        req.flash("error", err.message);
        res.redirect('/signup');
    }
});

//logout
router.get('/logout' ,(req, res, next)=>{
    req.logout((err) => {
        if(err) {
            next(err);
        }
        req.flash("success", "you are logged out!");
        res.redirect('/requirements/home');
    })
});
module.exports =router;