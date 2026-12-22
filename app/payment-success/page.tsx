'use client'

import { useEffect, useState, Suspense, useRef } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle, XCircle } from 'lucide-react'

// Simple loading spinner component
const LoadingSpinner = () => (
  <div className="flex justify-center items-center py-8">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
  </div>
)

// Define PaymentDetails interface
interface PaymentDetails {
  reference?: string;
  email?: string;
  amount?: number;
  status?: string;
  [key: string]: any; // For other properties that might be present
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams()
  const reference = searchParams.get('reference')
  const [paymentVerified, setPaymentVerified] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const [paymentDetails, setPaymentDetails] = useState<PaymentDetails>({})
  // True only when this page was opened as a popup from the booking form
  const [isPopup, setIsPopup] = useState(false)
  useEffect(() => { setIsPopup(!!window.opener) }, [])
  
  // Create refs to track verification status and prevent duplicate API calls
  const verificationAttemptedRef = useRef(false)
  const isRetryingRef = useRef(false)

  // Function to send window message to parent when verification completes
  const sendVerificationMessage = (success: boolean, reference: string) => {
    try {
      // Send message to parent window (if in iframe or opened from another window)
      if (window.opener) {
        window.opener.postMessage(
          { 
            type: 'PAYMENT_SUCCESS',
            success,
            reference
          }, 
          '*'
        )
        console.log('Sent message to opener window')
      } else {
        console.log('No opener window found')
      }
    } catch (e) {
      console.error('Error sending message to parent window:', e)
    }
  }

  // Function to verify payment
  const verifyPayment = async (reference: string) => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/verify-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ reference })
      })

      if (!response.ok) {
        throw new Error(`Payment verification failed: ${response.statusText}`)
      }

      const data = await response.json()
      console.log('Verification response:', data)

      if (data.success) {
        setPaymentVerified(true)
        setPaymentDetails(data.data || {})
        
        // Send message to parent window
        sendVerificationMessage(true, reference)
        
        // Auto close after 10 seconds (if opened as popup)
        setTimeout(() => {
          if (window.opener) {
            window.close()
          }
        }, 10000)
      } else if (data.data && data.data.status === 'pending') {
        // Payment still pending
        setError('Payment is still being processed. Please wait...')
        
        // Retry after a delay if within retry limit
        if (retryCount < 3) {
          // Set retrying flag before scheduling the retry
          isRetryingRef.current = true
          
          setTimeout(() => {
            setRetryCount(prev => prev + 1)
          }, 3000)
        } else {
          setError('Payment verification timed out. If you completed payment, your booking will be confirmed shortly.')
          setIsLoading(false)
        }
      } else {
        setError(data.message || 'Payment verification failed')
        setIsLoading(false)
      }
    } catch (error) {
      console.error('Error verifying payment:', error)
      setError((error as Error).message || 'Failed to verify payment')
      setIsLoading(false)
    }
  }

  // Verify payment when reference changes or on retry
  useEffect(() => {
    // Prevent verification if no reference exists
    if (!reference) {
      setError('No payment reference provided')
      setIsLoading(false)
      return;
    }
    
    // Initial load: Check if this is the first verification attempt
    if (!verificationAttemptedRef.current) {
      // Mark as attempted to prevent duplicate calls on re-renders
      verificationAttemptedRef.current = true;
      verifyPayment(reference);
    } 
    // Handle retries: Only verify again if retryCount changed and we're actually retrying
    else if (isRetryingRef.current) {
      // Reset the retrying flag since we're handling this retry now
      isRetryingRef.current = false;
      verifyPayment(reference);
    }
    
    // Cleanup function
    return () => {
      // No cleanup needed, but included for completeness
    };
    
    // Only depend on reference and retryCount, verifyPayment is stable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reference, retryCount]);

  if (isLoading && !paymentVerified) {
    return (
      <div className="min-h-screen py-10 px-4 flex items-center justify-center bg-black">
        <div className="max-w-md w-full p-6 bg-black/60 rounded-lg shadow-xl border border-pink-500/20">
          <h1 className="text-2xl font-medium text-center mb-6 font-['Noto_Serif_Display'] text-white">Verifying Payment</h1>
          <LoadingSpinner />
          <p className="text-center text-pink-300/80">Please wait while we confirm your payment...</p>
          {error && <p className="text-amber-400 text-center mt-4">{error}</p>}
        </div>
      </div>
    )
  }

  if (error && !paymentVerified) {
    return (
      <div className="min-h-screen py-10 px-4 flex items-center justify-center bg-black">
        <div className="max-w-md w-full p-6 bg-black/60 rounded-lg shadow-xl border border-pink-500/20">
          <div className="text-center mb-6">
            <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h1 className="text-2xl font-medium font-['Noto_Serif_Display'] text-white">Payment Verification Failed</h1>
          </div>
          <p className="text-center text-red-400 mb-6">{error}</p>
          <div className="flex justify-center">
            <a 
              href="/"
              className="px-4 py-2 bg-black/60 border border-pink-500/30 hover:bg-pink-500/20 text-white rounded-md transition-colors"
            >
              Return to Homepage
            </a>
          </div>
        </div>
      </div>
    )
  }

  // Payment verified successfully
  return (
    <div className="min-h-screen py-10 px-4 flex items-center justify-center bg-black">
      <div className="max-w-md w-full p-6 bg-black/60 rounded-lg shadow-xl border border-pink-500/20">
        <div className="text-center mb-6">
          <CheckCircle className="h-16 w-16 text-pink-500 mx-auto mb-4" />
          <h1 className="text-2xl font-medium font-['Noto_Serif_Display'] text-white">Payment Successful!</h1>
        </div>
        
        <div className="bg-pink-500/10 p-4 rounded-md mb-6 border border-pink-500/20">
          <p className="text-pink-300/90 text-center text-sm mb-4">
            Your payment has been confirmed and your appointment is now booked.
          </p>
          
          <div className="text-sm border-t border-pink-500/20 pt-4 mt-4 text-white">
            <p>Reference: <span className="text-pink-300/90">{reference}</span></p>
            {paymentDetails && paymentDetails.amount && (
              <p>Amount: ${paymentDetails.amount}</p>
            )}
            {isPopup && (
              <p className="mt-2 text-xs italic text-pink-300/70">This window will close automatically in a few seconds.</p>
            )}
          </div>
        </div>
        
        {/* WhatsApp Button Section */}
        <div className="bg-pink-500/10 border border-pink-500/30 rounded-lg p-4 mb-6">
          <div className="text-center mb-3">
            <h3 className="font-['Noto_Serif_Display'] text-lg font-bold text-pink-300 mb-2">
              🌸 Thank You for Choosing Us!
            </h3>
            <p className="text-sm text-pink-300/80">
              Ready to share your inspiration? Tap below to send us your reference photos and style preferences!
            </p>
          </div>
          
          <a
            href="https://wa.me/233556009078?text=Hi%20there!%20🌸%20Thank%20you%20for%20confirming%20my%20appointment!%20I%27d%20love%20to%20share%20my%20inspiration%20photos%20and%20discuss%20my%20style%20preferences.%20Here%27s%20my%20booking%20reference:%20"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full px-6 py-3 bg-pink-500 hover:bg-pink-600 text-white rounded-lg transition-all duration-200 font-medium font-['Noto_Serif_Display'] shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="text-white">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
            </svg>
            Send Inspiration Photos
          </a>
        </div>
        
        <div className="flex justify-center">
          <a 
            href="/"
            className="px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-md transition-colors"
          >
            Return to Homepage
          </a>
        </div>
      </div>
    </div>
  )
}

// Export the main component with Suspense boundary
export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-black"><LoadingSpinner /></div>}>
      <PaymentSuccessContent />
    </Suspense>
  )
} 