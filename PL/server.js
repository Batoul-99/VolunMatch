const express = require("express"); //importing express
const path = require("path"); //helps in specifying where views folder is

if (!process.env.SESSION_SECRET) {
    throw new Error("Set SESSION_SECRET in .env before starting VolunMatch.");
}

const app = express(); // creates our express application
const port = 1337; //port our server will run on

const session = require("express-session");

const UserBLL = require("../BLL/UserBLL"); //imports bll's login and signup fucntions

const volunRoutes = require("./routes/volunRoutes");
const orgRoutes = require("./routes/orgRoutes");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname,"Views"));

app.use(express.urlencoded({ extended: true }));// middleware
app.use("/styles", express.static(path.join(__dirname, "Styles")));
app.use("/assets", express.static(path.join(__dirname, "Assets")));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}));


//make messages available to every EJS page
app.use((req, res, next)=>{

res.locals.message = req.session.message || null;
res.locals.messageType = req.session.messageType || "info";

    req.session.message = null;
    req.session.messageType = null;

    next();
});

app.get("/", (req, res)=>{
    res.render("shared/home");
});

app.get("/about", (req, res)=>{
    res.render("shared/about");
});


app.get("/logout", (req, res)=>{
    req.session.destroy(function(err){
        if(err)
            return res.send("Logout Error");

        res.redirect("/");
    });
});

//show login page (render -> takes login.ejs  turns it into html to be shown in browser)
app.get("/login", (req, res)=>{
    res.render("shared/login");
});

///to process submitted login form 
app.post("/login" , (req,res)=>{
    const targetEmail = req.body.email;
    const targetPassword = req.body.password;

    UserBLL.login(targetEmail , targetPassword, function(err, loginResult){
        if(err){
            res.send("Database Error");
        }

        else if(loginResult.success === false){
            req.session.message = loginResult.message;
            req.session.messageType = "error";

            return res.redirect("/login");
        }

        //changed 
        else {
             const user = loginResult.user;

            req.session.regenerate(function(err) { //Creates a fresh session after the user successfully logs in

                if (err) {
                    return res.send("Session Error");
                }

            req.session.userID = user.userID; //saving the logged in id and role
            req.session.role = user.role;

            req.session.save(function(err) { //saving before redirecting the user 

                if (err) {
                    return res.send("Session Error");
                }

                if (user.role === "Volunteer")
                    res.redirect("/volunteer/dashboard");

                else if (user.role === "Organizer")
                    res.redirect("/organizer/dashboard");

                else
                    res.send("Invalid role");
            });
        });
    }

    });

});

//Sign up 

app.get("/signup" , (req,res)=>{
    res.render("shared/signup"); //res.render generates HTML form from ejs template
});


app.post("/signup", (req, res)=>{ //clicking on SIGN up it sends a POST request to /signup

     const fn = req.body.firstName;
     const ln = req.body.lastName;
     const email = req.body.email;
     const password = req.body.password;

     UserBLL.signup(fn , ln, email , password , function(err , signupResult){ //callback to PL
        if(err){
            return res.send("Database Error");
        }

        if(signupResult.success === false){

            req.session.message = signupResult.message;
            req.session.messageType = "error";

            return res.redirect("/signup");
        }

        req.session.message = signupResult.message;
        req.session.messageType = "success";

        res.redirect("/login");
     });

});

app.use(volunRoutes);
app.use(orgRoutes);


app.listen(port, ()=>{
    console.log("VolunMatch server is runnning on port "+ port);
});
