import mongoose from 'mongoose';

if (mongoose.models.HairStyle) {
  delete mongoose.models.HairStyle;
}

const HairStyleSchema = new mongoose.Schema({
  category: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  value: {
    type: String,
    required: true,
    unique: true,
  },
  price: {
    type: Number,
    required: false,
    default: 0,
  },
  priceVariations: [{
    name: { type: String, required: true },
    price: { type: Number, required: true },
  }],
  variationLabel: {
    type: String,
    default: 'Select Length',
  },
  description: {
    type: String,
    default: '',
  },
  imageUrl: {
    type: String,
    default: '',
  },
  imagePublicId: {
    type: String,
    default: '',
  },
  duration: {
    type: String,
    default: '',
  },
  isTrending: {
    type: Boolean,
    default: false,
  },
  imagePosition: {
    type: String,
    enum: ['top', 'center', 'bottom'],
    default: 'top',
  },
  isActive: {
    type: Boolean,
    default: true,
  }
}, {
  timestamps: true,
});

export default mongoose.model('HairStyle', HairStyleSchema); 