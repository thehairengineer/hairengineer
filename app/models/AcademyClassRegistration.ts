import mongoose from 'mongoose';

// Force clear the model cache to ensure our schema changes take effect
if (mongoose.models.AcademyClassRegistration) {
  delete mongoose.models.AcademyClassRegistration;
}

const AcademyClassRegistrationSchema = new mongoose.Schema({
  // Personal Information
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  dateOfBirth: {
    type: Date,
    required: true
  },
  gender: {
    type: String,
    required: true,
    enum: ['Female', 'Male', 'Non-binary/Other', 'Prefer not to say']
  },
  phoneNumber: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  
  // Address Information
  address: {
    street: {
      type: String,
      required: true,
      trim: true
    },
    city: {
      type: String,
      trim: true
    },
    state: {
      type: String,
      trim: true
    },
    zipCode: {
      type: String,
      trim: true
    }
  },
  
  // Class Information
  classDate: {
    type: Date,
    required: true
  },
  skillLevel: {
    type: String,
    required: true,
    enum: ['Beginner', 'Intermediate', 'Advanced']
  },
  timeSlot: {
    type: String,
    required: true,
    enum: ['Morning (9:00 AM - 12:00 PM)', 'Afternoon (1:00 PM - 4:00 PM)']
  },
  classType: {
    type: String,
    required: true,
    enum: ['Braiding Class', 'Wig Making & Installation Class']
  },
  // Which wig package was chosen (only for the wig class)
  wigPackage: {
    type: String,
    enum: ['fullPackage', 'installationOnly', 'wigMakingOnly'],
    required: false
  },
  
  // Emergency Contact
  emergencyContact: {
    name: {
      type: String,
      required: true,
      trim: true
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true
    },
    relationship: {
      type: String,
      required: true,
      enum: ['Parent/Guardian', 'Spouse/Partner', 'Friend', 'Other']
    },
    relationshipOther: {
      type: String,
      required: function(this: any) {
        return this.emergencyContact?.relationship === 'Other';
      }
    }
  },
  
  // Additional Information
  referralSource: {
    type: String,
    required: true,
    enum: ['Social Media', 'Friend/Family', 'Website', 'Flyer/Poster', 'Other']
  },
  referralSourceOther: {
    type: String,
    required: function(this: any) {
      return this.referralSource === 'Other';
    }
  },
  
  // Medical Information
  allergiesMedical: {
    hasConditions: {
      type: Boolean,
      required: true,
      default: false
    },
    details: {
      type: String,
      required: function(this: any) {
        return this.allergiesMedical?.hasConditions === true;
      }
    }
  },
  
  // Experience and Payment
  experience: {
    type: String,
    trim: true
  },
  paymentMethod: {
    type: String,
    required: true,
    enum: ['Credit/Debit Card', 'PayPal', 'Cash', 'MoMo', 'Other']
  },
  paymentMethodOther: {
    type: String,
    required: function(this: any) {
      return this.paymentMethod === 'Other';
    }
  },
  
  // Status and Payment Tracking
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['unpaid', 'partial', 'full'],
    default: 'unpaid'
  },
  totalFee: {
    type: Number,
    required: true,
    default: 0
  },
  depositAmount: {
    type: Number,
    required: true,
    default: 0
  },
  amountPaid: {
    type: Number,
    required: true,
    default: 0
  },
  paymentHistory: [{
    amount: {
      type: Number,
      required: true
    },
    method: {
      type: String,
      required: true,
      enum: ['Credit/Debit Card', 'PayPal', 'Cash', 'MoMo', 'Other']
    },
    note: {
      type: String,
      trim: true
    },
    date: {
      type: Date,
      required: true,
      default: Date.now
    }
  }],
  termsAccepted: {
    type: Boolean,
    required: true,
    default: false
  },
  
  // Additional fields for academy classes
  notes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true,
});

// Add a pre-save middleware to automatically update payment status
AcademyClassRegistrationSchema.pre('save', function(next) {
  if (this.amountPaid === 0) {
    this.paymentStatus = 'unpaid';
  } else if (this.amountPaid < this.totalFee) {
    this.paymentStatus = 'partial';
  } else {
    this.paymentStatus = 'full';
  }
  next();
});

// Add indexes for better query performance
AcademyClassRegistrationSchema.index({ email: 1 });
AcademyClassRegistrationSchema.index({ phoneNumber: 1 });
AcademyClassRegistrationSchema.index({ classDate: 1 });
AcademyClassRegistrationSchema.index({ status: 1 });
AcademyClassRegistrationSchema.index({ createdAt: -1 });

export default mongoose.model('AcademyClassRegistration', AcademyClassRegistrationSchema);
