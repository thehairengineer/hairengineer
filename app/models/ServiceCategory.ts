import mongoose from 'mongoose';

if (mongoose.models.ServiceCategory) {
  delete mongoose.models.ServiceCategory;
}

const ServiceCategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    uppercase: true, // Store categories in uppercase for consistency
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  imageUrl: {
    type: String,
    default: ''
  },
  imagePublicId: {
    type: String,
    default: ''
  },
  imagePosition: {
    type: String,
    enum: ['top', 'center', 'bottom'],
    default: 'top'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  order: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

export default mongoose.model('ServiceCategory', ServiceCategorySchema); 