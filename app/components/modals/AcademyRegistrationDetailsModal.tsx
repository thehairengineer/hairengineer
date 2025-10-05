'use client'

import { X } from 'lucide-react'
import { formatAmount, formatDate } from '@/app/lib/utils'

interface AcademyRegistration {
  _id: string
  firstName: string
  lastName: string
  dateOfBirth: string
  gender: string
  phoneNumber: string
  email: string
  address: {
    street: string
    city?: string
    state?: string
    zipCode?: string
  }
  classDate: string
  skillLevel: string
  timeSlot: string
  classType: string
  emergencyContact: {
    name: string
    phoneNumber: string
    relationship: string
    relationshipOther?: string
  }
  referralSource: string
  referralSourceOther?: string
  allergiesMedical: {
    hasConditions: boolean
    details?: string
  }
  experience?: string
  paymentMethod: string
  paymentMethodOther?: string
  status: 'pending' | 'confirmed' | 'cancelled'
  paymentStatus: 'unpaid' | 'partial' | 'full'
  totalFee: number
  depositAmount: number
  amountPaid: number
  paymentHistory: Array<{
    amount: number
    date: string
    method: string
    note?: string
  }>
  createdAt?: string
  updatedAt?: string
}

interface AcademyRegistrationDetailsModalProps {
  registration: AcademyRegistration | null
  isOpen: boolean
  onClose: () => void
}

export default function AcademyRegistrationDetailsModal({ registration, isOpen, onClose }: AcademyRegistrationDetailsModalProps) {
  if (!isOpen || !registration) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="absolute inset-0 bg-black bg-opacity-70 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-black/95 backdrop-blur-lg p-4 sm:p-6 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg sm:text-xl font-['Noto_Serif_Display'] text-pink-300">Registration Details</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white p-1 rounded-full hover:bg-gray-800/50">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6">
          {/* Personal Information */}
          <div className="space-y-3">
            <h3 className="text-pink-400 text-xs sm:text-sm uppercase tracking-wider font-medium">Personal Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-900/50 p-4 rounded-lg border border-gray-800">
              <div>
                <span className="text-gray-400 text-xs block">Full Name</span>
                <span className="text-white font-medium">{registration.firstName} {registration.lastName}</span>
              </div>
              <div>
                <span className="text-gray-400 text-xs block">Date of Birth</span>
                <span className="text-white">{formatDate(registration.dateOfBirth)}</span>
              </div>
              <div>
                <span className="text-gray-400 text-xs block">Gender</span>
                <span className="text-white">{registration.gender}</span>
              </div>
              <div>
                <span className="text-gray-400 text-xs block">Phone</span>
                <span className="text-white">{registration.phoneNumber}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-gray-400 text-xs block">Email</span>
                <span className="text-white">{registration.email}</span>
              </div>
            </div>
          </div>

          {/* Address Information */}
          <div className="space-y-3">
            <h3 className="text-pink-400 text-xs sm:text-sm uppercase tracking-wider font-medium">Address</h3>
            <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-800">
              <div className="space-y-2">
                <div>
                  <span className="text-gray-400 text-xs block">Street Address</span>
                  <span className="text-white">{registration.address.street}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {registration.address.city && (
                    <div>
                      <span className="text-gray-400 text-xs block">City</span>
                      <span className="text-white">{registration.address.city}</span>
                    </div>
                  )}
                  {registration.address.state && (
                    <div>
                      <span className="text-gray-400 text-xs block">Region</span>
                      <span className="text-white">{registration.address.state}</span>
                    </div>
                  )}
                  {registration.address.zipCode && (
                    <div>
                      <span className="text-gray-400 text-xs block">Zip Code(optional)</span>
                      <span className="text-white">{registration.address.zipCode}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Class Information */}
          <div className="space-y-3">
            <h3 className="text-pink-400 text-xs sm:text-sm uppercase tracking-wider font-medium">Class Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-900/50 p-4 rounded-lg border border-gray-800">
              <div>
                <span className="text-gray-400 text-xs block">Class Type</span>
                <span className="text-white font-medium">{registration.classType}</span>
              </div>
              <div>
                <span className="text-gray-400 text-xs block">Class Date</span>
                <span className="text-white">{formatDate(registration.classDate)}</span>
              </div>
              <div>
                <span className="text-gray-400 text-xs block">Time Slot</span>
                <span className="text-white">{registration.timeSlot}</span>
              </div>
              <div>
                <span className="text-gray-400 text-xs block">Skill Level</span>
                <span className="text-white">{registration.skillLevel}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-gray-400 text-xs block">Status</span>
                <span className={`inline-flex px-2 py-1 rounded text-xs font-medium ${
                  registration.status === 'confirmed' 
                    ? 'bg-green-500/20 text-green-300' 
                    : registration.status === 'pending'
                    ? 'bg-yellow-500/20 text-yellow-300'
                    : 'bg-red-500/20 text-red-300'
                }`}>
                  {registration.status.charAt(0).toUpperCase() + registration.status.slice(1)}
                </span>
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="space-y-3">
            <h3 className="text-pink-400 text-xs sm:text-sm uppercase tracking-wider font-medium">Emergency Contact</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-900/50 p-4 rounded-lg border border-gray-800">
              <div>
                <span className="text-gray-400 text-xs block">Contact Name</span>
                <span className="text-white font-medium">{registration.emergencyContact.name}</span>
              </div>
              <div>
                <span className="text-gray-400 text-xs block">Phone Number</span>
                <span className="text-white">{registration.emergencyContact.phoneNumber}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-gray-400 text-xs block">Relationship</span>
                <span className="text-white">
                  {registration.emergencyContact.relationship}
                  {registration.emergencyContact.relationshipOther && ` (${registration.emergencyContact.relationshipOther})`}
                </span>
              </div>
            </div>
          </div>

          {/* Payment Information */}
          <div className="space-y-3">
            <h3 className="text-pink-400 text-xs sm:text-sm uppercase tracking-wider font-medium">Payment Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-900/50 p-4 rounded-lg border border-gray-800">
              <div>
                <span className="text-gray-400 text-xs block">Total Fee</span>
                <span className="text-white font-medium">GHC {formatAmount(registration.totalFee)}</span>
              </div>
              <div>
                <span className="text-gray-400 text-xs block">Deposit Required</span>
                <span className="text-white">GHC {formatAmount(registration.depositAmount)}</span>
              </div>
              <div>
                <span className="text-gray-400 text-xs block">Amount Paid</span>
                <span className="text-green-400 font-medium">GHC {formatAmount(registration.amountPaid)}</span>
              </div>
              <div>
                <span className="text-gray-400 text-xs block">Payment Status</span>
                <span className={`inline-flex px-2 py-1 rounded text-xs font-medium ${
                  registration.paymentStatus === 'full' 
                    ? 'bg-green-500/20 text-green-300' 
                    : registration.paymentStatus === 'partial'
                    ? 'bg-yellow-500/20 text-yellow-300'
                    : 'bg-red-500/20 text-red-300'
                }`}>
                  {registration.paymentStatus.charAt(0).toUpperCase() + registration.paymentStatus.slice(1)}
                </span>
              </div>
              <div>
                <span className="text-gray-400 text-xs block">Payment Method</span>
                <span className="text-white">
                  {registration.paymentMethod}
                  {registration.paymentMethodOther && ` (${registration.paymentMethodOther})`}
                </span>
              </div>
              <div>
                <span className="text-gray-400 text-xs block">Referral Source</span>
                <span className="text-white">
                  {registration.referralSource}
                  {registration.referralSourceOther && ` (${registration.referralSourceOther})`}
                </span>
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="space-y-3">
            <h3 className="text-pink-400 text-xs sm:text-sm uppercase tracking-wider font-medium">Additional Information</h3>
            <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-800 space-y-4">
              {registration.allergiesMedical.hasConditions && (
                <div>
                  <span className="text-gray-400 text-xs block">Medical Conditions/Allergies</span>
                  <span className="text-red-300 text-sm">{registration.allergiesMedical.details}</span>
                </div>
              )}
              {registration.experience && (
                <div>
                  <span className="text-gray-400 text-xs block">Previous Experience</span>
                  <span className="text-white text-sm">{registration.experience}</span>
                </div>
              )}
            </div>
          </div>

          {/* Registration Timestamps */}
          <div className="space-y-3">
            <h3 className="text-pink-400 text-xs sm:text-sm uppercase tracking-wider font-medium">Registration Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-900/50 p-4 rounded-lg border border-gray-800">
              {registration.createdAt && (
                <div>
                  <span className="text-gray-400 text-xs block">Registered On</span>
                  <span className="text-white text-sm">{formatDate(registration.createdAt)}</span>
                </div>
              )}
              {registration.updatedAt && (
                <div>
                  <span className="text-gray-400 text-xs block">Last Updated</span>
                  <span className="text-white text-sm">{formatDate(registration.updatedAt)}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
