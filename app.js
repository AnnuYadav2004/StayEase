const express = require("express");
const app = express();

const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");

const Listing = require("./models/listing");
const Review = require("./models/review");


// DATABASE CONNECTION
mongoose.connect("mongodb://127.0.0.1:27017/wanderlust")
.then(() => console.log("DB Connected"))
.catch(err => console.log(err));


// MIDDLEWARE
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));


// EJS SETUP
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));


// HOME
app.get("/", (req, res) => {
    res.redirect("/listings");
});


// INDEX
app.get("/listings", async (req, res) => {

    const allListings = await Listing.find({});

    res.render("listings/index", { allListings });

});


// NEW FORM
app.get("/listings/new", (req, res) => {

    res.render("listings/new");

});


// CREATE
app.post("/listings", async (req, res) => {

    const newListing = new Listing(req.body.listing);

    await newListing.save();

    res.redirect("/listings");

});


// SHOW
app.get("/listings/:id", async (req, res) => {

    const listing = await Listing
        .findById(req.params.id)
        .populate("reviews");

    res.render("listings/show", { listing });

});


// EDIT FORM (IMPORTANT FIX)
app.get("/listings/:id/edit", async (req, res) => {

    const listing = await Listing.findById(req.params.id);

    res.render("listings/edit", { listing });

});


// UPDATE ROUTE
app.put("/listings/:id", async (req, res) => {

    await Listing.findByIdAndUpdate(req.params.id, req.body.listing);

    res.redirect(`/listings/${req.params.id}`);

});


// DELETE LISTING
app.delete("/listings/:id", async (req, res) => {

    await Listing.findByIdAndDelete(req.params.id);

    res.redirect("/listings");

});


// CREATE REVIEW
app.post("/listings/:id/reviews", async (req, res) => {

    const listing = await Listing.findById(req.params.id);

    const review = new Review(req.body.review);

    await review.save();

    listing.reviews.push(review._id);

    await listing.save();

    res.redirect(`/listings/${req.params.id}`);

});


// DELETE REVIEW
app.delete("/listings/:listingId/reviews/:reviewId", async (req, res) => {

    const { listingId, reviewId } = req.params;

    await Listing.findByIdAndUpdate(listingId, {

        $pull: { reviews: reviewId }

    });

    await Review.findByIdAndDelete(reviewId);

    res.redirect(`/listings/${listingId}`);

});


// SERVER
app.listen(8080, () => {

    console.log("Server running on port 8080");

});

