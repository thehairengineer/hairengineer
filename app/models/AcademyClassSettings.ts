import mongoose from 'mongoose';

// Force clear the model cache to ensure our schema changes take effect
if (mongoose.models.AcademyClassSettings) {
  delete mongoose.models.AcademyClassSettings;
}

const AcademyClassSettingsSchema = new mongoose.Schema({
  // Braiding Class Settings
  braidingClass: {
    totalFee: {
      type: Number,
      required: true,
      default: 150
    },
    depositAmount: {
      type: Number,
      required: true,
      default: 50
    },
    availableDates: [{
      type: Date
    }],
    classCapacity: {
      type: Number,
      default: 10
    },
    duration: {
      type: String,
      default: "3 weeks"
    },
    timeSlots: {
      type: String,
      default: "Both Morning and Afternoon"
    },
    includes: {
      type: String,
      default: "Practical braiding training and professional braiding techniques."
    }
  },
  
  // Wig Making & Installation Class Settings
  wigClass: {
    fullPackage: {
      totalFee: {
        type: Number,
        required: true,
        default: 2500
      },
      depositAmount: {
        type: Number,
        required: true,
        default: 500
      },
      duration: {
        type: String,
        default: "3 weeks"
      },
      includes: {
        type: String,
        default: "Wig construction, installation, styling and finishing techniques."
      }
    },
    installationOnly: {
      totalFee: {
        type: Number,
        required: true,
        default: 2000
      },
      depositAmount: {
        type: Number,
        required: true,
        default: 400
      },
      duration: {
        type: String,
        default: "2 weeks"
      },
      includes: {
        type: String,
        default: "Wig installation, styling and professional finishing techniques."
      }
    },
    wigMakingOnly: {
      totalFee: {
        type: Number,
        default: 2000
      },
      depositAmount: {
        type: Number,
        default: 400
      },
      duration: {
        type: String,
        default: "2 weeks"
      },
      includes: {
        type: String,
        default: "Wig construction and professional wig-making techniques."
      }
    },
    availableDates: [{
      type: Date
    }],
    classCapacity: {
      type: Number,
      default: 8
    },
    timeSlots: {
      type: String,
      default: "Both Morning and Afternoon"
    }
  },
  
  // General Settings
  location: {
    type: String,
    default: "The Hair Engineer Academy"
  },
  contactInfo: {
    phone: {
      type: String,
      default: ""
    },
    email: {
      type: String,
      default: ""
    }
  },
  
  updatedBy: {
    type: String,
    trim: true
  }
}, {
  timestamps: true,
});

// Add validation to ensure deposit doesn't exceed total fee
AcademyClassSettingsSchema.pre('save', function(next) {
  if (this.braidingClass && this.braidingClass.depositAmount > this.braidingClass.totalFee) {
    return next(new Error('Braiding class deposit amount cannot exceed total fee'));
  }
  if (this.wigClass?.fullPackage && this.wigClass.fullPackage.depositAmount > this.wigClass.fullPackage.totalFee) {
    return next(new Error('Wig class full package deposit amount cannot exceed total fee'));
  }
  if (this.wigClass?.installationOnly && this.wigClass.installationOnly.depositAmount > this.wigClass.installationOnly.totalFee) {
    return next(new Error('Wig class installation only deposit amount cannot exceed total fee'));
  }
  if (this.wigClass?.wigMakingOnly && (this.wigClass.wigMakingOnly.depositAmount ?? 0) > (this.wigClass.wigMakingOnly.totalFee ?? 0)) {
    return next(new Error('Wig making only deposit amount cannot exceed total fee'));
  }
  next();
});

// Add a static method to get the current settings
AcademyClassSettingsSchema.statics.getCurrentSettings = async function() {
  // Always return the first document or create one with defaults if none exists
  const settings = await this.findOne({});
  if (settings) {
    return settings;
  }
  
  return await this.create({});
};

export default mongoose.model('AcademyClassSettings', AcademyClassSettingsSchema);

