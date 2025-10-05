'use client'

import { X } from 'lucide-react'
import { formatAmount, formatDate } from '@/app/lib/utils'

interface AcademyRegistration {
  _id: string
  firstName: string
  lastName: string
  email: string
  phoneNumber: string
  classType: string
  classDate: string
  skillLevel: string
  timeSlot: string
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

interface AcademyPaymentHistoryModalProps {
  registration: AcademyRegistration | null
  isOpen: boolean
  onClose: () => void
}

export default function AcademyPaymentHistoryModal({ registration, isOpen, onClose }: AcademyPaymentHistoryModalProps) {
  if (!isOpen || !registration) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose}></div>
      <div className="relative bg-black/90 backdrop-blur-lg p-6 rounded-lg shadow-lg w-full max-w-md max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-['Noto_Serif_Display'] text-pink-300">Payment History</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white p-1 rounded-full hover:bg-gray-800/50">
            <X size={20} />
          </button>
        </div>

        {/* Student Info */}
        <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700 mb-4">
          <h3 className="text-pink-400 text-sm uppercase tracking-wider font-medium mb-2">Student Information</h3>
          <div className="space-y-1">
            <p className="text-white font-medium">{registration.firstName} {registration.lastName}</p>
            <p className="text-gray-400 text-sm">{registration.classType}</p>
          </div>
        </div>

        {/* Payment Summary */}
        <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700 mb-6">
          <h3 className="text-pink-400 text-sm uppercase tracking-wider font-medium mb-3">Payment Summary</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-400">Total Fee:</span>
              <span className="text-white font-medium">GHC {formatAmount(registration.totalFee)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Amount Paid:</span>
              <span className="text-green-400 font-medium">GHC {formatAmount(registration.amountPaid)}</span>
            </div>
            <div className="flex justify-between border-t border-gray-600 pt-2">
              <span className="text-gray-400 font-medium">Remaining:</span>
              <span className="text-red-400 font-medium">GHC {formatAmount(registration.totalFee - registration.amountPaid)}</span>
            </div>
          </div>
        </div>

        {/* Payment History */}
        <div>
          <h3 className="text-pink-400 text-sm uppercase tracking-wider font-medium mb-3">Payment History</h3>
          {registration.paymentHistory && registration.paymentHistory.length > 0 ? (
            <div className="space-y-3">
              {registration.paymentHistory.map((payment, index) => (
                <div key={index} className="bg-gray-900/80 p-4 rounded-lg border border-gray-800">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-white font-medium">GHC {formatAmount(payment.amount)}</span>
                      <span className="text-gray-400 text-sm ml-2">({payment.method})</span>
                    </div>
                    <span className="text-gray-400 text-sm">{formatDate(payment.date)}</span>
                  </div>
                  {payment.note && (
                    <p className="text-gray-300 text-sm italic">"{payment.note}"</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-800 text-center">
              <p className="text-gray-400">No payment history available</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
