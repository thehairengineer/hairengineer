'use client'

import { useState, useEffect } from 'react'
import { X, Check } from 'lucide-react'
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

interface AcademyPaymentModalProps {
  registration: AcademyRegistration | null
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: {
    amount: number
    paymentMethod: string
    note?: string
    totalAmount?: number
    resetPayment?: boolean
  }) => void
}

export default function AcademyPaymentModal({ registration, isOpen, onClose, onSubmit }: AcademyPaymentModalProps) {
  const [amount, setAmount] = useState<string>('0')
  const [paymentMethod, setPaymentMethod] = useState<string>('Cash')
  const [note, setNote] = useState<string>('')
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (registration) {
      setAmount(registration.amountPaid.toString())
      setPaymentMethod('Cash')
      setNote('')
      setShowResetConfirm(false)
    }
  }, [registration])

  if (!isOpen || !registration) return null

  const remainingAmount = registration.totalFee - registration.amountPaid
  const isFullPayment = parseFloat(amount) >= remainingAmount

  const handleSubmit = async () => {
    if (parseFloat(amount) <= 0) {
      alert('Please enter a valid amount')
      return
    }

    setLoading(true)
    try {
      await onSubmit({
        amount: parseFloat(amount),
        paymentMethod,
        note: note.trim() || undefined
      })
      onClose()
    } catch (error) {
      console.error('Error updating payment:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleResetPayment = async () => {
    setLoading(true)
    try {
      await onSubmit({
        amount: 0,
        paymentMethod: 'reset',
        note: 'Payment reset',
        resetPayment: true
      })
      onClose()
    } catch (error) {
      console.error('Error resetting payment:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black bg-opacity-70 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-black/95 backdrop-blur-lg p-6 rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-['Noto_Serif_Display'] text-pink-300">Update Payment</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white p-1 rounded-full hover:bg-gray-800/50">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6">
          {/* Student Information */}
          <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700">
            <h3 className="text-pink-400 text-sm uppercase tracking-wider font-medium mb-3">Student Information</h3>
            <div className="space-y-2">
              <div>
                <span className="text-gray-400 text-xs block">Name</span>
                <span className="text-white font-medium">{registration.firstName} {registration.lastName}</span>
              </div>
              <div>
                <span className="text-gray-400 text-xs block">Class</span>
                <span className="text-white">{registration.classType}</span>
              </div>
              <div>
                <span className="text-gray-400 text-xs block">Date</span>
                <span className="text-white">{formatDate(registration.classDate)}</span>
              </div>
            </div>
          </div>

          {/* Payment Summary */}
          <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700">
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
                <span className="text-red-400 font-medium">GHC {formatAmount(remainingAmount)}</span>
              </div>
            </div>
          </div>

          {/* Payment Form */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Payment Amount (GHC)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className="w-full px-3 py-2 bg-black/40 border border-gray-700 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-white"
                min="0"
                max={remainingAmount}
                step="0.01"
              />
              {isFullPayment && remainingAmount > 0 && (
                <p className="text-xs text-green-400 mt-1">
                  This will complete the full payment!
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2 bg-black/40 border border-gray-700 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-white"
              >
                <option value="Cash">Cash</option>
                <option value="MoMo">MoMo</option>
                <option value="Credit/Debit Card">Credit/Debit Card</option>
                <option value="PayPal">PayPal</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Note (Optional)</label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add a note about this payment..."
                rows={3}
                className="w-full px-3 py-2 bg-black/40 border border-gray-700 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-white placeholder-gray-400"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <button
              onClick={handleSubmit}
              disabled={loading || parseFloat(amount) <= 0}
              className="flex-1 px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </>
              ) : (
                <>
                  <Check size={16} className="mr-2" />
                  Update Payment
                </>
              )}
            </button>
          </div>

          {/* Reset Payment Button */}
          <div className="border-t border-gray-700 pt-4">
            <button
              onClick={() => setShowResetConfirm(true)}
              className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200"
            >
              Reset Payment
            </button>
          </div>
        </div>

        {/* Reset Confirmation Modal */}
        {showResetConfirm && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-black/95 border border-red-500/40 rounded-lg p-6 max-w-sm w-full">
              <h3 className="text-lg font-medium text-red-300 mb-2">Confirm Reset</h3>
              <p className="text-gray-300 text-sm mb-4">
                Are you sure you want to reset all payments for this registration? This action cannot be undone.
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleResetPayment}
                  disabled={loading}
                  className="flex-1 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400 transition-colors duration-200"
                >
                  {loading ? 'Resetting...' : 'Reset'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
