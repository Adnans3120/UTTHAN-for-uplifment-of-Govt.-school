const express = require('express');
const router =express.Router();
const Requirement = require("../models/requirements");
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const {isloggedIn} = require("../authMiddleware.js");
const {requirementJoiSchema} = require('../schema.js');
const {isOwner} = require("../authMiddleware.js");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });
/* =======================
   JOI VALIDATION
======================= */
const validateRequirement = (req, res, next) => {
  let { error } = requirementJoiSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map(el => el.message).join(",");
    throw new ExpressError(400, errMsg);
  }
  next();
};


/* =======================
   REQUIREMENTS ROUTES
======================= */

// render new form (IMPORTANT: before :id)
router.get(
    '/home',(req,res)=>{
        res.render('listings/index');
    }
);
router.get(
    '/new',isloggedIn,
     (req, res) => {
    res.render('listings/addRequirements');
});

// add requirement
router.post(
  '/new',isloggedIn,
  validateRequirement,
  wrapAsync(async (req, res) => {
    let response=await geocodingClient.forwardGeocode({
    query: req.user.schoolAddress,
    limit: 1,
    })
  .send();
  
  
    const requirement = new Requirement(req.body.requirement);
    requirement.owner = req.user._id;
    requirement.location = response.body.features[0].geometry;
    await requirement.save();

    req.flash("success" ,"requirement added successfully👍")
    return res.redirect('/requirements');
  })
);

// show all requirements (prioritized by urgency level)
router.get(
  '/',
  wrapAsync(async (req, res) => {
    const requestedStatus = typeof req.query.status === 'string'
      ? req.query.status.toLowerCase().trim()
      : 'all';
    const activeStatus = Requirement.URGENCY_ORDER.includes(requestedStatus)
      ? requestedStatus
      : 'all';

    const allRequirements = await Requirement.find();
    const statusCounts = Requirement.URGENCY_ORDER.reduce((acc, level) => {
      acc[level] = 0;
      return acc;
    }, { all: allRequirements.length });

    for (const item of allRequirements) {
      if (Object.prototype.hasOwnProperty.call(statusCounts, item.status)) {
        statusCounts[item.status] += 1;
      }
    }

    const filtered = activeStatus === 'all'
      ? allRequirements
      : allRequirements.filter(item => item.status === activeStatus);

    const requirements = Requirement.sortByUrgency(filtered);

    res.render('listings/requirement', {
      requirements,
      activeStatus,
      statusCounts,
      urgencyOrder: Requirement.URGENCY_ORDER,
      urgencyMeta: Requirement.URGENCY_META,
    });
  })
);

// render edit form
router.get(
  '/:id/edit', isloggedIn,isOwner,
  wrapAsync(async (req, res) => {
    const { id } = req.params;
    const requirement = await Requirement.findById(id);
    res.render('listings/edit', { requirement });
  })
);

//show single requirement
router.get(
  '/:id',
  wrapAsync(async (req, res) => {
    const { id } = req.params;
    const requirement = await Requirement.findById(id)
    .populate({
        path :"comments",
        populate: {
            path: "author"
        }
        })
        .populate("owner");
    if(!requirement){
        req.flash("error","This requirement is no longer active.");
        return res.redirect('/requirements');
    }
    if (requirement.status === "fulfilled") {
        req.flash("success", "this requirement has been fulfilled");
        return res.redirect('/requirements');
    }
    
    res.render('listings/req', {
      requirement,
      urgencyMeta: Requirement.URGENCY_META,
    });
  })
);

// update requirement
router.put(
  '/:id', isloggedIn,
  validateRequirement,isOwner,
  wrapAsync(async (req, res) => {
    const { id } = req.params;
 
    await Requirement.findByIdAndUpdate(
      id,
      req.body.requirement,
      {
        runValidators: true,
        new: true
      }
    );
    req.flash("success" ,"requirements updated successfully👍");
    res.redirect(`/requirements/${id}`);
  })
);

// delete requirement
router.delete(
  '/:id', isloggedIn,isOwner,
  wrapAsync(async (req, res) => {
    const { id } = req.params;
    await Requirement.findByIdAndDelete(id);
    req.flash("success" ,"requirement deleted successfully👍")
    res.redirect('/requirements');
  })
);

module.exports = router;