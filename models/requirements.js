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
        default:Date.now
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

const URGENCY_ORDER = ['immediate', 'medium', 'low', 'pending'];

const URGENCY_PRIORITY = URGENCY_ORDER.reduce((acc, level, idx) => {
  acc[level] = idx;
  return acc;
}, {});

const URGENCY_META = {
  immediate: {
    label: 'Immediate',
    badgeClass: 'badge-flame',
    cardClass: 'card-immediate',
    buttonClass: 'btn-danger',
    outlineButtonClass: 'btn-outline-danger',
  },
  medium: {
    label: 'Medium',
    badgeClass: 'bg-warning text-dark',
    cardClass: '',
    buttonClass: 'btn-warning text-dark',
    outlineButtonClass: 'btn-outline-warning text-dark',
  },
  low: {
    label: 'Low',
    badgeClass: 'bg-secondary',
    cardClass: '',
    buttonClass: 'btn-secondary',
    outlineButtonClass: 'btn-outline-secondary',
  },
  pending: {
    label: 'Pending',
    badgeClass: 'bg-info',
    cardClass: '',
    buttonClass: 'btn-info text-dark',
    outlineButtonClass: 'btn-outline-info text-dark',
  },
};

/**
 * Sort requirement documents by urgency priority (immediate first),
 * breaking ties with newest requirements first.
 */
requirementSchema.statics.sortByUrgency = function (requirements) {
  return [...requirements].sort((a, b) => {
    const rankA = URGENCY_PRIORITY[a.status] ?? URGENCY_ORDER.length;
    const rankB = URGENCY_PRIORITY[b.status] ?? URGENCY_ORDER.length;
    if (rankA !== rankB) {
      return rankA - rankB;
    }

    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    if (timeA !== timeB) {
      return timeB - timeA;
    }

    const idTimeA = a._id && typeof a._id.getTimestamp === 'function' ? a._id.getTimestamp().getTime() : 0;
    const idTimeB = b._id && typeof b._id.getTimestamp === 'function' ? b._id.getTimestamp().getTime() : 0;
    return idTimeB - idTimeA;
  });
};

requirementSchema.statics.URGENCY_ORDER = URGENCY_ORDER;
requirementSchema.statics.URGENCY_META = URGENCY_META;

const Requirement=new mongoose.model("Requirement" ,requirementSchema);
module.exports=Requirement;