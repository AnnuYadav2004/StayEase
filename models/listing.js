const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");

const listingSchema = new Schema({

    title: {
        type: String,
        required: true,
    },

    description: String,

    image: {

        url: {
            type: String,

            default: "https://images.pexels.com/photos/1133957/pexels-photo-1133957.jpeg",

            set: (v) =>
                v === ""
                ? "https://images.pexels.com/photos/1133957/pexels-photo-1133957.jpeg"
                : v,
        },

        filename: {
            type: String,
            default: "listingimage",
        }

    },

    price: {
        type: Number,
        default: 0
    },

    country: String,

    location: String,

    reviews: [
        {
            type: Schema.Types.ObjectId,
            ref: "Review"
        }
    ]

});


// POST middleware to delete related reviews
listingSchema.post("findOneAndDelete", async (listing) => {

    if (listing) {

        await Review.deleteMany({
            _id: { $in: listing.reviews }
        });

    }

});

const Listing = mongoose.model("Listing", listingSchema);

module.exports = Listing;
