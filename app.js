if(process.env.NODE_ENV != "production"){
    require("dotenv").config();
}


const express = require('express');
const app = express();
const port = process.env.PORT || 3000;


const mongoose = require('mongoose');
const path = require("path");
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');

const requirementRoutes = require("./routes/requirement.js");
const schoolRoutes =require("./routes/schools.js");
const commentRoutes = require("./routes/comments.js");
const MONGO_URL = 'mongodb://127.0.0.1:27017/school';
const dbUrl = process.env.ATLASDB_URL;
const session =require("express-session");
const MongoStore = require('connect-mongo').default; 
const flash =require("connect-flash");
const passport =require("passport");
const LocalStrategy =require("passport-local");
const School =require("./models/schools.js");
/* =======================
   DATABASE CONNECTION
======================= */
async function main() {
  await mongoose.connect(dbUrl);
}
main()
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.log(err));

/* =======================
   VIEW ENGINE SETUP
======================= */
app.set('views', path.join(__dirname, 'views'));
app.engine('ejs', ejsMate);
app.set('view engine', 'ejs');


/* =======================
   MIDDLEWARE
======================= */
//express session

const store = new MongoStore({
  mongoUrl: dbUrl,
  crypto: {
    secret: process.env.SECRET,
  },
  touchAfter: 24 * 60 * 60, // 1 day
});

store.on("error", function (err) {
  console.log("ERROR IN MONGO SESSION STORE:", err);
});

app.use(session({
    store,
  secret: process.env.SECRET,
  resave: false,
  saveUninitialized: false,
  cookie :{
    expires :Date.now() + 7*24*60*60 * 1000, //in miliseconds
    maxAge : 7*24*60*60 * 1000,
    httpOnly :true,
    secure: process.env.NODE_ENV === "production"
  }
}));


app.use(flash());

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));

app.use(passport.initialize());
app.use(passport.session());

passport.use(
  new LocalStrategy(
    { usernameField: "schoolEmail" },
    School.authenticate()
  )
);

passport.serializeUser(School.serializeUser());
passport.deserializeUser(School.deserializeUser());
//res locals
app.use((req, res, next)=>{
    res.locals.success =req.flash("success");
    res.locals.error =req.flash("error");
    res.locals.currUser =req.user;
    next();
});

// TEST ROUTE – create a school
// app.get("/demoSchool", async (req, res, next) => {
//   try {
//     const schoolData = new School({
//       principalName: "John Doe",
//       schoolName: "Green Valley Public School",
//       schoolEmail: "greenvalley@test2.com",
//       contactNumber: "9876543210",
//       schoolAddress: "MG Road, Bengaluru"
//     });

//     const registeredSchool = await School.register(
//       schoolData,
//       "testpassword123" // password
//     );
// }
// catch(err){
//     console.log(err);
//     next(err);
// }
// });

//routes
app.use("/requirements", requirementRoutes);
app.use("/requirements/:id/comments", commentRoutes);
app.use("/" , schoolRoutes);
/* =======================
   BASIC ROUTES
======================= */

app.get('/', (req, res) => {
  res.render('listings/main');
});

app.get("/student/videos", (req, res) => {
  res.render("student/videos");
});

/* =======================
   ERROR HANDLING
======================= */

// 404 handler (optional)
// app.all("*", (req, res, next) => {
//   next(new ExpressError(404, "😒 Page not found"));
// });

app.use((err, req, res, next) => {
  let { status = 500, message = "🫠something went wrong" } = err;
  res.status(status).render('listings/error', { status, err });
});

/* =======================
   SERVER
======================= */
app.listen(port, () => {
  console.log(`App listening at ${port}`);
});
