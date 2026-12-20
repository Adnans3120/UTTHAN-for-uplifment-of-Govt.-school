const Requirement =require('./models/requirements.js');
const Comment = require('./models/comments.js');
module.exports.isloggedIn=(req, res, next)=>{
    if(!req.isAuthenticated()){
        req.session.redirectUrl =req.originalUrl;
            req.flash("error" ,"you must be a registered user on this portal");
           return  res.redirect('/login');
        }
    next();
}

module.exports.saveRedirectUrl= (req,res, next)=>{
    if(req.session.redirectUrl){
        res.locals.redirectUrl=req.session.redirectUrl;
    }
    next();
}

module.exports.isOwner= async (req,res,next)=>{
    const { id } = req.params;
    let requirement = await Requirement.findById(id);
    if( !requirement.owner._id.equals(res.locals.currUser._id)){
        req.flash("error", "permission restricted");
        return res.redirect(`/requirements/${id}`);
    }
    next();
}

module.exports.isCommentOwner= async (req,res,next)=>{
    const { commentId , id } = req.params;
    let comment = await Comment.findById(commentId);
    if( comment.author._id && !comment.author._id.equals(res.locals.currUser._id)){
        req.flash("error", "permission restricted");
        return res.redirect(`/requirements/${id}`);
    }
    next();
}