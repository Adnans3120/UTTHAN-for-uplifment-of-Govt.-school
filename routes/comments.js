const express = require('express');
const router = express.Router({ mergeParams: true });
const Requirement = require("../models/requirements");
const Comment = require("../models/comments");
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const {commentJoiSchema} = require('../schema.js');
const {isloggedIn, isCommentOwner} =require ('../authMiddleware.js');
/* =======================
   JOI VALIDATION
======================= */


//validate comment
const validateComment = (req, res, next) => {
  let { error } = commentJoiSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map(el => el.message).join(",");
    throw new ExpressError(400, errMsg);
  }
  next();
};

//delete comment
router.delete(
    '/:commentId', isloggedIn, isCommentOwner,
     async(req,res)=>{
        let {id, commentId}=req.params;
        await Comment.findByIdAndDelete(commentId);
         await Requirement.findByIdAndUpdate(id, {
            $pull: { comments: commentId }
        });
    req.flash("success" ,"comment deleted successfully👍")
    res.redirect(`/requirements/${id}`);
    }
);
// post comment
router.post(
  '/',
    isloggedIn,
  validateComment,
  wrapAsync(async (req, res) => {
    const { id } = req.params;

    const newComment = new Comment(req.body.comment);
    newComment.author =req.user._id;
    console.log(newComment);
    const comment = await newComment.save();

    const requirement = await Requirement.findById(id);
    requirement.comments.push(comment._id);
    await requirement.save();
    req.flash("success" ,"comment added successfully👍")
    res.redirect(`/requirements/${id}`);
  })
);

module.exports =router;