const mongoose=require("mongoose");
const Schema=mongoose.Schema;
const requirementSchema=new Schema({
    title:{
        type: String,
        required: true,
    },
    category: {
        type: String,
        required: true,
        enum: {
            values: [
                'books',
                'furniture',
                'laboratory_equipment',
                'sports_equipment',
                'technology',
                'teaching_support',
                'other'
            ],
            message: '{VALUE} is not a valid category'
        }
    },

    quantity:{
        type: Number,
        required: true,
    },
    status: {
    type: String,
    enum: ['pending', 'immediate', 'low', 'medium'],
    required: true,
    default: 'pending'
  },

    description:{
        type: String
    },
    expectedDate:{
        type: Date,
    },
    createdAt :{
        type :Date,
        default:Date.now()
    },

    comments :[
        {
        type: Schema.Types.ObjectId,
        ref:"Comment",
        }
    ],
    owner: {
        type:Schema.Types.ObjectId,
        ref:"School",
    },
    location: {
    type: {
      type: String, // Don't do `{ location: { type: String } }`
      enum: ['Point'], // 'location.type' must be 'Point'
      required: true
    },
    coordinates: {
      type: [Number],
      required: true
    }
  }
});

const Requirement=new mongoose.model("Requirement" ,requirementSchema);
module.exports=Requirement;