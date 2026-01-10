const mongoose =require("mongoose");
const passportLocalMongoose = require("passport-local-mongoose").default;

const Schema =mongoose.Schema;

const SchoolSchema = new Schema(
  {
    principalName: {
      type: String,
      required: true,
      trim: true
    },

    schoolName: {
      type: String,
      required: true,
      trim: true
    },

    schoolEmail: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    contactNumber: {
      type: String,
      required: true,
      trim: true
    },

    schoolAddress: {
      type: String,
      required: true,
      trim: true
    },

    createdAt: {
      type: Date,
      default: Date.now
    }
  }
);

SchoolSchema.plugin(passportLocalMongoose, {
  usernameField: "schoolEmail",
  errorMessages: {
    UserExistsError: "A school with this email already exists."
  }
});

module.exports = mongoose.model("School", SchoolSchema);
