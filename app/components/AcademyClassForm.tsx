'use client';

import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { X, XCircle, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

interface AcademyClassFormProps {
  onSuccess?: () => void;
}

interface FormData {
  firstName: string;
  lastName: string;
  dateOfBirth: Date | null;
  gender: string;
  phoneNumber: string;
  email: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  };
  classDate: Date | null;
  skillLevel: string;
  timeSlot: string;
  classType: string;
  wigPackage: WigPackageKey;
  emergencyContact: {
    name: string;
    phoneNumber: string;
    relationship: string;
    relationshipOther: string;
  };
  referralSource: string;
  referralSourceOther: string;
  allergiesMedical: {
    hasConditions: boolean;
    details: string;
  };
  experience: string;
  paymentMethod: string;
  paymentMethodOther: string;
  termsAccepted: boolean;
}

interface Settings {
  braidingClass: {
    totalFee: number;
    depositAmount: number;
    availableDates: string[];
    duration: string;
    timeSlots: string;
  };
  wigClass: {
    fullPackage: WigPackageSettings;
    installationOnly: WigPackageSettings;
    wigMakingOnly?: WigPackageSettings;
    availableDates: string[];
    timeSlots: string;
  };
}

interface WigPackageSettings {
  totalFee: number;
  depositAmount: number;
  duration: string;
  includes?: string;
}

type WigPackageKey = 'fullPackage' | 'installationOnly' | 'wigMakingOnly';

const WIG_PACKAGES: { key: WigPackageKey; label: string }[] = [
  { key: 'fullPackage', label: 'Full Package (Wig Making & Installation)' },
  { key: 'installationOnly', label: 'Installation & Styling Only' },
  { key: 'wigMakingOnly', label: 'Wig Making Only' },
];

export default function AcademyClassForm({ onSuccess }: AcademyClassFormProps) {
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    dateOfBirth: null,
    gender: '',
    phoneNumber: '',
    email: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: ''
    },
    classDate: null,
    skillLevel: '',
    timeSlot: '',
    classType: '',
    wigPackage: 'fullPackage',
    emergencyContact: {
      name: '',
      phoneNumber: '',
      relationship: '',
      relationshipOther: ''
    },
    referralSource: '',
    referralSourceOther: '',
    allergiesMedical: {
      hasConditions: false,
      details: ''
    },
    experience: '',
    paymentMethod: '',
    paymentMethodOther: '',
    termsAccepted: false
  });

  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [loadingSettings, setLoadingSettings] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/academy-class/settings');
      if (response.ok) {
        const data = await response.json();
        setSettings(data);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoadingSettings(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...(prev[parent as keyof FormData] as any),
          [child]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
      }));
    }
  };

  const getAvailableDates = (): Date[] => {
    if (!settings) return [];
    
    const dates = formData.classType === 'Braiding Class' 
      ? settings.braidingClass.availableDates 
      : settings.wigClass.availableDates;
    
    return dates.map(date => new Date(date));
  };

  const getAvailableTimeSlots = (): string[] => {
    if (!settings) return ['Morning (9:00 AM - 12:00 PM)', 'Afternoon (1:00 PM - 4:00 PM)'];
    
    const timeSlots = formData.classType === 'Braiding Class' 
      ? settings.braidingClass.timeSlots 
      : settings.wigClass.timeSlots;
    
    if (timeSlots === 'Both Morning and Afternoon') {
      return ['Morning (9:00 AM - 12:00 PM)', 'Afternoon (1:00 PM - 4:00 PM)'];
    } else if (timeSlots === 'Morning (9:00 AM - 12:00 PM)') {
      return ['Morning (9:00 AM - 12:00 PM)'];
    } else if (timeSlots === 'Afternoon (1:00 PM - 4:00 PM)') {
      return ['Afternoon (1:00 PM - 4:00 PM)'];
    }
    
    return ['Morning (9:00 AM - 12:00 PM)', 'Afternoon (1:00 PM - 4:00 PM)'];
  };

  const getPricing = () => {
    if (!settings) return { totalFee: 0, depositAmount: 0, duration: '' };
    
    if (formData.classType === 'Braiding Class') {
      return {
        totalFee: settings.braidingClass.totalFee,
        depositAmount: settings.braidingClass.depositAmount,
        duration: settings.braidingClass.duration
      };
    } else {
      const pkg = settings.wigClass[formData.wigPackage] ?? settings.wigClass.fullPackage;
      return {
        totalFee: pkg.totalFee,
        depositAmount: pkg.depositAmount,
        duration: pkg.duration
      };
    }
  };

  // Helper functions for date picker styling
  const isDateAvailable = (date: Date) => {
    const availableDates = getAvailableDates();
    return availableDates.some(availableDate => 
      availableDate.toDateString() === date.toDateString()
    );
  };

  const renderDayContents = (day: number, date: Date) => {
    const isAvailable = isDateAvailable(date);
    
    return (
      <div className="relative flex items-center justify-center">
        <span>{day}</span>
        {isAvailable && (
          <div className="absolute -top-0.5 -right-0.5 text-pink-300 text-xs">
            🌸
          </div>
        )}
      </div>
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const pricing = getPricing();
      const submissionData = {
        ...formData,
        totalFee: pricing.totalFee,
        depositAmount: pricing.depositAmount
      };

      const response = await fetch('/api/academy-class', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submissionData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to submit registration');
      }

      setShowSuccess(true);
      setError(''); // Clear any previous errors
      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setShowSuccess(false);
    } finally {
      setLoading(false);
    }
  };

  const closeSuccessModal = () => {
    setShowSuccess(false);
    // Reset form
    setFormData({
      firstName: '',
      lastName: '',
      dateOfBirth: null,
      gender: '',
      phoneNumber: '',
      email: '',
      address: {
        street: '',
        city: '',
        state: '',
        zipCode: ''
      },
      classDate: null,
      skillLevel: '',
      timeSlot: '',
      classType: '',
      wigPackage: 'fullPackage',
      emergencyContact: {
        name: '',
        phoneNumber: '',
        relationship: '',
        relationshipOther: ''
      },
      referralSource: '',
      referralSourceOther: '',
      allergiesMedical: {
        hasConditions: false,
        details: ''
      },
      experience: '',
      paymentMethod: '',
      paymentMethodOther: '',
      termsAccepted: false
    });
    // Close the form after a short delay to allow modal animation
    setTimeout(() => {
      if (onSuccess) {
        onSuccess();
      }
    }, 300);
  };

  if (loadingSettings) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  const pricing = getPricing();

  const formFieldClasses = "w-full px-4 py-2 bg-black/40 border border-gray-700 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-white placeholder-gray-400 font-['Noto_Serif_Display']";
  const labelClasses = "block text-sm font-medium text-gray-300 mb-1 font-['Noto_Serif_Display']";

  return (
    <>
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-8 bg-black/80 backdrop-blur-sm p-8 rounded-lg shadow-lg border border-pink-500/20">
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-500/20 border-2 border-red-500/60 text-red-200 px-6 py-4 rounded-lg shadow-lg"
          >
            <div className="flex items-center">
              <XCircle className="w-5 h-5 mr-3 text-red-400" />
              <div>
                <h4 className="font-semibold text-red-300 mb-1">Registration Failed</h4>
                <p className="text-sm">{error}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Personal Information */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-pink-300 border-b-2 border-pink-500 pb-2 font-['Noto_Serif_Display']">
            Personal Information
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClasses}>
                First Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                required
                className={formFieldClasses}
              />
            </div>

            <div>
              <label className={labelClasses}>
                Last Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                required
                className={formFieldClasses}
              />
            </div>

            <div>
              <label className={labelClasses}>
                Date of Birth <span className="text-red-400">*</span>
              </label>
              <DatePicker
                selected={formData.dateOfBirth}
                onChange={(date) => setFormData(prev => ({ ...prev, dateOfBirth: date }))}
                maxDate={new Date()}
                showYearDropdown
                showMonthDropdown
                scrollableYearDropdown
                yearDropdownItemNumber={100}
                dropdownMode="select"
                dateFormat="MM/dd/yyyy"
                required
                className={formFieldClasses}
                placeholderText="Select date of birth"
                shouldCloseOnSelect
                disabledKeyboardNavigation
                onChangeRaw={(e) => e.preventDefault()}
                onKeyDown={(e) => e.preventDefault()}
                onFocus={(e) => e.target.blur()}
                calendarClassName="react-datepicker"
                dayClassName={(date) => {
                  const isFuture = date > new Date();
                  const isToday = date.toDateString() === new Date().toDateString();
                  
                  if (isFuture) {
                    return "!text-gray-600 !opacity-50 !cursor-not-allowed";
                  } else if (isToday) {
                    return "!text-yellow-400 !bg-yellow-500/20";
                  } else {
                    return "!text-white hover:!bg-pink-600/30";
                  }
                }}
              />
            </div>

            <div>
              <label className={labelClasses}>
                Gender <span className="text-red-400">*</span>
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                required
                className={formFieldClasses}
              >
                <option value="">Select gender</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Non-binary/Other">Non-binary/Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            <div>
              <label className={labelClasses}>
                Phone Number <span className="text-red-400">*</span>
              </label>
              <input
                type="tel"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleInputChange}
                required
                className={formFieldClasses}
              />
            </div>

            <div>
              <label className={labelClasses}>
                Email <span className="text-red-400">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                className={formFieldClasses}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className={labelClasses}>
                Street Address <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                name="address.street"
                value={formData.address.street}
                onChange={handleInputChange}
                required
                className={formFieldClasses}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className={labelClasses}>
                  City
                </label>
                <input
                  type="text"
                  name="address.city"
                  value={formData.address.city}
                  onChange={handleInputChange}
                  className={formFieldClasses}
                />
              </div>

              <div>
                <label className={labelClasses}>
                  State
                </label>
                <input
                  type="text"
                  name="address.state"
                  value={formData.address.state}
                  onChange={handleInputChange}
                  className={formFieldClasses}
                />
              </div>

              <div>
                <label className={labelClasses}>
                  Zip Code
                </label>
                <input
                  type="text"
                  name="address.zipCode"
                  value={formData.address.zipCode}
                  onChange={handleInputChange}
                  className={formFieldClasses}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Class Information */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-pink-300 border-b-2 border-pink-500 pb-2 font-['Noto_Serif_Display']">
            Class Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClasses}>
                Class Type <span className="text-red-400">*</span>
              </label>
              <select
                name="classType"
                value={formData.classType}
                onChange={handleInputChange}
                required
                className={formFieldClasses}
              >
                <option value="">Select class type</option>
                <option value="Braiding Class">Braiding Class</option>
                <option value="Wig Making & Installation Class">Wig Making & Installation Class</option>
              </select>
            </div>

            {formData.classType === 'Wig Making & Installation Class' && (
              <div>
                <label className={labelClasses}>
                  Package <span className="text-red-400">*</span>
                </label>
                <select
                  name="wigPackage"
                  value={formData.wigPackage}
                  onChange={handleInputChange}
                  required
                  className={formFieldClasses}
                >
                  {WIG_PACKAGES.filter(p => p.key === 'fullPackage' || settings?.wigClass?.[p.key]?.totalFee).map(p => (
                    <option key={p.key} value={p.key}>
                      {p.label}{settings?.wigClass?.[p.key]?.totalFee ? ` - GHC ${settings.wigClass[p.key]!.totalFee.toLocaleString()}` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className={labelClasses}>
                Class Date <span className="text-red-400">*</span>
              </label>
              <DatePicker
                selected={formData.classDate}
                onChange={(date) => setFormData(prev => ({ ...prev, classDate: date }))}
                minDate={new Date()}
                filterDate={(date) => {
                  // Only allow dates that are in the available dates list
                  return getAvailableDates().some(availableDate => 
                    availableDate.toDateString() === date.toDateString()
                  );
                }}
                dateFormat="MM/dd/yyyy"
                required
                disabled={!formData.classType}
                className={formFieldClasses}
                placeholderText="Select class date"
                autoComplete="off"
                dayClassName={(date) => {
                  const isAvailable = isDateAvailable(date);
                  const isToday = date.toDateString() === new Date().toDateString();
                  
                  if (isAvailable) {
                    return "!text-white !bg-pink-600/30 !rounded-md !font-bold ring-1 ring-pink-500/60";
                  } else if (isToday) {
                    return "!text-yellow-400 !bg-yellow-500/20";
                  } else {
                    return "!text-gray-600 !opacity-50";
                  }
                }}
                highlightDates={getAvailableDates()}
                showMonthDropdown
                showYearDropdown
                dropdownMode="select"
                shouldCloseOnSelect
                disabledKeyboardNavigation
                onChangeRaw={(e) => e.preventDefault()}
                onKeyDown={(e) => e.preventDefault()}
                onFocus={(e) => e.target.blur()}
                calendarClassName="react-datepicker"
                renderDayContents={renderDayContents}
              />
              <p className="mt-2 text-xs text-gray-400">Highlighted dates with 🌸 are available.</p>
            </div>

            <div>
              <label className={labelClasses}>
                Skill Level <span className="text-red-400">*</span>
              </label>
              <select
                name="skillLevel"
                value={formData.skillLevel}
                onChange={handleInputChange}
                required
                className={formFieldClasses}
              >
                <option value="">Select skill level</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className={labelClasses}>
                Time Slot <span className="text-red-400">*</span>
              </label>
              <select
                name="timeSlot"
                value={formData.timeSlot}
                onChange={handleInputChange}
                required
                disabled={!formData.classType}
                className={formFieldClasses}
              >
                <option value="">Select time slot</option>
                {getAvailableTimeSlots().map((slot) => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Emergency Contact */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-pink-300 border-b-2 border-pink-500 pb-2 font-['Noto_Serif_Display']">
            Emergency Contact
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClasses}>
                Contact Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                name="emergencyContact.name"
                value={formData.emergencyContact.name}
                onChange={handleInputChange}
                required
                className={formFieldClasses}
              />
            </div>

            <div>
              <label className={labelClasses}>
                Contact Phone <span className="text-red-400">*</span>
              </label>
              <input
                type="tel"
                name="emergencyContact.phoneNumber"
                value={formData.emergencyContact.phoneNumber}
                onChange={handleInputChange}
                required
                className={formFieldClasses}
              />
            </div>

            <div>
              <label className={labelClasses}>
                Relationship <span className="text-red-400">*</span>
              </label>
              <select
                name="emergencyContact.relationship"
                value={formData.emergencyContact.relationship}
                onChange={handleInputChange}
                required
                className={formFieldClasses}
              >
                <option value="">Select relationship</option>
                <option value="Parent/Guardian">Parent/Guardian</option>
                <option value="Spouse/Partner">Spouse/Partner</option>
                <option value="Friend">Friend</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {formData.emergencyContact.relationship === 'Other' && (
              <div>
                <label className={labelClasses}>
                  Specify Relationship <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  name="emergencyContact.relationshipOther"
                  value={formData.emergencyContact.relationshipOther}
                  onChange={handleInputChange}
                  required
                  className={formFieldClasses}
                />
              </div>
            )}
          </div>
        </section>

        {/* Additional Information */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-pink-300 border-b-2 border-pink-500 pb-2 font-['Noto_Serif_Display']">
            Additional Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClasses}>
                How did you hear about us? <span className="text-red-400">*</span>
              </label>
              <select
                name="referralSource"
                value={formData.referralSource}
                onChange={handleInputChange}
                required
                className={formFieldClasses}
              >
                <option value="">Select source</option>
                <option value="Social Media">Social Media</option>
                <option value="Friend/Family">Friend/Family</option>
                <option value="Website">Website</option>
                <option value="Flyer/Poster">Flyer/Poster</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {formData.referralSource === 'Other' && (
              <div>
                <label className={labelClasses}>
                  Please Specify <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  name="referralSourceOther"
                  value={formData.referralSourceOther}
                  onChange={handleInputChange}
                  required
                  className={formFieldClasses}
                />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                name="allergiesMedical.hasConditions"
                checked={formData.allergiesMedical.hasConditions}
                onChange={handleInputChange}
                className="w-4 h-4 text-pink-600 border-gray-700 bg-black/40 rounded focus:ring-pink-500"
              />
              <span className="text-sm font-medium text-gray-300 font-['Noto_Serif_Display']">
                I have allergies or medical conditions
              </span>
            </label>

            {formData.allergiesMedical.hasConditions && (
              <div>
                <label className={labelClasses}>
                  Please provide details <span className="text-red-400">*</span>
                </label>
                <textarea
                  name="allergiesMedical.details"
                  value={formData.allergiesMedical.details}
                  onChange={handleInputChange}
                  required
                  rows={3}
                  className={formFieldClasses}
                />
              </div>
            )}
          </div>

          <div>
            <label className={labelClasses}>
              Previous Experience (Optional)
            </label>
            <textarea
              name="experience"
              value={formData.experience}
              onChange={handleInputChange}
              rows={3}
              placeholder="Tell us about your previous experience in hairstyling..."
              className={formFieldClasses}
            />
          </div>
        </section>

        {/* Payment Information */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-pink-300 border-b-2 border-pink-500 pb-2 font-['Noto_Serif_Display']">
            Payment Information
          </h2>

          {formData.classType && (
            <div className="bg-pink-500/20 border border-pink-500/40 p-4 rounded-lg">
              <h3 className="font-semibold text-pink-300 mb-2 font-['Noto_Serif_Display']">Class Pricing</h3>
              <div className="space-y-1 text-sm">
                <p><span className="font-medium text-gray-300">Total Fee:</span> <span className="text-pink-300">GHC {pricing.totalFee}</span></p>
                <p><span className="font-medium text-gray-300">Deposit Required:</span> <span className="text-pink-300">GHC {pricing.depositAmount}</span></p>
                <p><span className="font-medium text-gray-300">Duration:</span> <span className="text-pink-300">{pricing.duration}</span></p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClasses}>
                Payment Method <span className="text-red-400">*</span>
              </label>
              <select
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleInputChange}
                required
                className={formFieldClasses}
              >
                <option value="">Select payment method</option>
                <option value="Credit/Debit Card">Credit/Debit Card</option>
                <option value="MoMo">Mobile Money (MoMo)</option>
                <option value="Cash">Cash</option>
                <option value="PayPal">PayPal</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {formData.paymentMethod === 'Other' && (
              <div>
                <label className={labelClasses}>
                  Specify Payment Method <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  name="paymentMethodOther"
                  value={formData.paymentMethodOther}
                  onChange={handleInputChange}
                  required
                  className={formFieldClasses}
                />
              </div>
            )}
          </div>
        </section>

        {/* Terms and Conditions */}
        <section className="space-y-4">
          <div className="bg-gray-800/40 p-4 rounded-lg border border-gray-700">
            <label className="flex items-start space-x-2">
              <input
                type="checkbox"
                name="termsAccepted"
                checked={formData.termsAccepted}
                onChange={handleInputChange}
                required
                className="w-4 h-4 mt-1 text-pink-600 border-gray-700 bg-black/40 rounded focus:ring-pink-500"
              />
              <span className="text-sm text-gray-300 font-['Noto_Serif_Display']">
                I accept the terms and conditions. I understand that a deposit is required to secure my spot, 
                and I agree to the academy's policies regarding cancellations and refunds. <span className="text-red-400">*</span>
              </span>
            </label>
          </div>
        </section>

        {/* Submit Button */}
        <div className="flex justify-center">
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-3 bg-pink-600 text-white font-semibold rounded-lg hover:bg-pink-700 
                     disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200
                     focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 font-['Noto_Serif_Display']
                     flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Submitting Registration...</span>
              </>
            ) : (
              'Submit Registration'
            )}
          </button>
        </div>
      </form>

      {/* Success Modal */}
      {showSuccess && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50"
        >
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="bg-black/95 backdrop-blur-md rounded-xl p-8 max-w-md w-full relative border-2 border-green-500/40 shadow-2xl"
          >
            <button
              onClick={closeSuccessModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-200 transition-colors duration-200"
            >
              <X size={24} />
            </button>
            
            <div className="text-center">
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-500/20 border-2 border-green-500/40 mb-6"
              >
                <CheckCircle className="h-8 w-8 text-green-400" />
              </motion.div>
              
              <motion.h3 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-xl font-bold text-green-300 mb-3 font-['Noto_Serif_Display']"
              >
                Application Successful! 🎉
              </motion.h3>
              
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="space-y-3 mb-6"
              >
                <p className="text-sm text-gray-300">
                  Thank you for applying to <span className="text-pink-300 font-semibold">The Hair Engineer Academy</span>!
                </p>
                <p className="text-sm text-gray-400">
                  Your application has been received successfully.
                </p>
                <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 mt-4">
                  <p className="text-sm text-green-300 font-medium mb-2">
                    📱 Finalize Your Application
                  </p>
                  <p className="text-xs text-gray-300">
                    Tap the button below to complete your registration via WhatsApp
                  </p>
                </div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="space-y-3"
              >
                <a
                  href="https://wa.me/233556009078?text=Hi%20there!%20I%20just%20completed%20my%20academy%20registration%20and%20want%20to%20finalize%20my%20application%20🌸"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 
                           transition-all duration-200 font-medium font-['Noto_Serif_Display'] shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="text-white">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
                  </svg>
                  Finalize Application
                </a>
                
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  onClick={closeSuccessModal}
                  className="w-full px-6 py-2 bg-gray-600/50 text-gray-300 rounded-lg hover:bg-gray-600/70 
                           transition-all duration-200 font-medium font-['Noto_Serif_Display']"
                >
                  Close
                </motion.button>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </>
  );
}