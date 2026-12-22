'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { X, Star, ChevronDown, Calendar, Clock, User, Phone, Scissors, CheckCircle } from 'lucide-react'
import { format } from 'date-fns'

interface AppointmentFormData {
  name: string
  snapchat: string
  whatsapp: string
  service: string
  date: Date | null
  serviceCategory: string
  phone: string
  preferredLength: string
  hairColor: string
  paystackReference?: string // For Paystack payment reference
  time?: string // Add time property to fix error
}

interface AvailableDate {
  _id: string
  date: string
  timeSlots?: string[]
}

// Fallback slots when admin hasn't set any for a date: 8 AM to 6 PM, hourly
const DEFAULT_TIME_SLOTS: string[] = (() => {
  const slots: string[] = []
  for (let h = 8; h <= 18; h++) {
    const hour = h > 12 ? h - 12 : h
    const ampm = h < 12 ? 'AM' : 'PM'
    slots.push(`${hour.toString().padStart(2, '0')}:00 ${ampm}`)
  }
  return slots
})()

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

interface ServiceCategory {
  _id: string
  name: string
  description: string
  isActive: boolean
  order: number
}

interface HairStyle {
  _id: string
  category: string
  name: string
  value: string
  isActive: boolean
  description?: string // Add description property
  price?: number // Add price property
}

interface ServiceOption {
  value: string
  label: string
  price?: number
}

interface CategoryOption {
  value: string
  label: string
}

interface GroupedHairStyles {
  [categoryId: string]: ServiceOption[]
}

interface SuccessModalProps {
  isOpen: boolean
  onClose: () => void
  paymentRequired: boolean
  appointmentStatus: string
}

// Add Paystack interface
interface PaystackConfig {
  reference: string
  email: string
  amount: number // amount in kobo (smallest currency unit)
  publicKey: string
  firstname: string
  phone: string
  label: string
  metadata: any
  onSuccess: (reference: string) => void
  onClose: () => void
}

declare global {
  interface Window {
    PaystackPop: {
      setup: (config: PaystackConfig) => {
        openIframe: () => void
      }
    }
  }
}

interface PaymentConfirmationProps {
  formData: AppointmentFormData;
  selectedService: HairStyle | null;
  onConfirm: () => void;
  onCancel: () => void;
}

function PaymentConfirmation({ formData, selectedService, onConfirm, onCancel }: PaymentConfirmationProps) {
  if (!selectedService) return null;
  
  const formattedDate = formData.date ? format(formData.date, 'EEEE, MMMM d, yyyy') : 'Not selected';
  
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-70">
      <div className="bg-gradient-to-b from-gray-900 to-black p-6 rounded-lg border border-gray-700 shadow-xl max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-medium text-white font-['Noto_Serif_Display']">Payment Confirmation</h3>
          <button 
            onClick={onCancel} 
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="space-y-4 mb-6">
          <div className="bg-gray-800 bg-opacity-50 p-4 rounded-md">
            <h4 className="text-gray-300 font-medium mb-2">Appointment Summary</h4>
            <div className="space-y-2 text-sm">
              <div className="flex items-start">
                <Calendar className="text-gray-400 mr-2 h-4 w-4 mt-0.5" />
                <div>
                  <p className="text-white">{formattedDate}</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <Clock className="text-gray-400 mr-2 h-4 w-4 mt-0.5" />
                <div>
                  <p className="text-white">{formData.time || 'Not selected'}</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <User className="text-gray-400 mr-2 h-4 w-4 mt-0.5" />
                <div>
                  <p className="text-white">{formData.name}</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <Phone className="text-gray-400 mr-2 h-4 w-4 mt-0.5" />
                <div>
                  <p className="text-white">{formData.phone}</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <Scissors className="text-gray-400 mr-2 h-4 w-4 mt-0.5" />
                <div>
                  <p className="text-white">{selectedService.name}</p>
                  <p className="text-gray-400 text-xs">{selectedService.description}</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-800 bg-opacity-50 p-4 rounded-md">
            <h4 className="text-gray-300 font-medium mb-2">Payment Details</h4>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-400">Service Fee:</span>
              <span className="text-white">GHS{selectedService.price?.toLocaleString()}</span>
            </div>
            <div className="flex justify-between font-medium">
              <span className="text-gray-300">Total Amount:</span>
              <span className="text-white">${selectedService.price?.toLocaleString()}</span>
            </div>
          </div>
          
          <div className="text-xs text-gray-400">
            <p>By proceeding with payment, you agree to our terms and cancellation policy.</p>
          </div>
        </div>
        
        <div className="space-y-3">
          <button
            onClick={onConfirm}
            className="w-full py-3 px-4 rounded-md text-white font-medium bg-green-600 hover:bg-green-700 transition flex items-center justify-center"
          >
            <CheckCircle className="mr-2 h-4 w-4" />
            Proceed to Payment
          </button>
          <button
            onClick={onCancel}
            className="w-full py-2 px-4 rounded-md text-gray-300 font-medium border border-gray-700 hover:bg-gray-800 transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

function SuccessModal({ isOpen, onClose, paymentRequired, appointmentStatus }: SuccessModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-70">
      <div className="bg-gradient-to-b from-gray-900 to-black p-8 rounded-lg border border-gray-700 shadow-xl max-w-md w-full mx-4 transform transition-all duration-300 ease-in-out scale-100">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
            <svg className="h-8 w-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-xl font-medium text-white mb-2 font-['Noto_Serif_Display']">
            {paymentRequired ? 'Payment Successful!' : 'Appointment Booked!'}
          </h3>
          <div className="mt-2">
            {paymentRequired ? (
              <>
                <p className="text-gray-300 mb-4">
                  Your appointment has been booked and payment has been received. We'll be in touch via WhatsApp with further details.
                </p>
                <p className="text-gray-400 text-sm mb-6">
                  Make sure to save this confirmation. You'll receive a confirmation message shortly.
                </p>
              </>
            ) : (
              <>
                <p className="text-gray-300 mb-4">
                  Your appointment has been successfully booked. 
                  {appointmentStatus === 'confirmed' 
                    ? ' Your slot is confirmed!'
                    : ' We will review and confirm your appointment soon.'}
                </p>
                <p className="text-gray-400 text-sm mb-6">
                  We'll be in touch via WhatsApp with further details. No payment was required for this booking.
                </p>
              </>
            )}
          </div>
          {/* WhatsApp Button Section */}
          <div className="bg-gradient-to-r from-green-500/20 to-green-600/20 border border-green-500/40 rounded-lg p-4 mb-4">
            <div className="text-center mb-3">
              <h4 className="font-['Noto_Serif_Display'] text-base font-bold text-green-300 mb-2">
                🌸 Thank You for Choosing Us!
              </h4>
              <p className="text-xs text-gray-300">
                Ready to share your inspiration? Send us your reference photos and style preferences!
              </p>
            </div>
            
            <a
              href="https://wa.me/233556009078?text=Hi%20there!%20🌸%20Thank%20you%20for%20confirming%20my%20appointment!%20I%27d%20love%20to%20share%20my%20inspiration%20photos%20and%20discuss%20my%20style%20preferences.%20Here%27s%20my%20booking%20details:%20"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full px-4 py-2 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-md hover:from-green-700 hover:to-green-800 
                       transition-all duration-200 font-medium text-sm font-['Noto_Serif_Display'] shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-white">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
              </svg>
              Send Inspiration Photos
            </a>
          </div>
          
          <div className="mt-5">
            <button
              type="button"
              className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gradient-to-r from-gray-700 to-gray-900 hover:from-gray-600 hover:to-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
              onClick={onClose}
            >
              Return to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function AppointmentForm() {
  const [formData, setFormData] = useState<AppointmentFormData>({
    name: '',
    snapchat: '',
    whatsapp: '',
    service: '',
    date: null,
    serviceCategory: '',
    phone: '',
    preferredLength: '',
    hairColor: 'black'
  })
  const [availableDates, setAvailableDates] = useState<Date[]>([])
  const [dateRecords, setDateRecords] = useState<AvailableDate[]>([])
  const [bookedSlots, setBookedSlots] = useState<string[]>([])
  const [loadingSlots, setLoadingSlots] = useState(false)
  const availableDatesSet = useMemo(() => {
    return new Set(availableDates.map(date => date.getTime()))
  }, [availableDates])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [phoneError, setPhoneError] = useState<string | null>(null)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [serviceCategories, setServiceCategories] = useState<CategoryOption[]>([])
  const [hairStylesByCategory, setHairStylesByCategory] = useState<GroupedHairStyles>({})
  const [noSlotsAvailable, setNoSlotsAvailable] = useState(false)
  const [isProcessingPayment, setIsProcessingPayment] = useState(false)
  const [servicePrice, setServicePrice] = useState(2) // Default service price in GHS
  const [systemSettings, setSystemSettings] = useState({
    paymentRequired: true,
    paymentTimeoutMinutes: 10,
    defaultAppointmentStatus: 'pending',
    defaultPrice: 2
  })
  const [appointmentStatus, setAppointmentStatus] = useState('pending')

  const isDateAvailable = useCallback((date: Date) => {
    return availableDatesSet.has(date.getTime())
  }, [availableDatesSet])

  const renderDayContents = useCallback((day: number, date: Date) => {
    const isAvailable = isDateAvailable(date)
    
    return (
      <div className="relative flex items-center justify-center">
        <span>{day}</span>
        {isAvailable && (
          <div className="absolute -top-0.5 -right-0.5 text-pink-300 text-xs">
            🌸
          </div>
        )}
      </div>
    )
  }, [isDateAvailable])

  useEffect(() => {
    let mounted = true

    const fetchData = async () => {
      try {
        const [categoriesResponse, stylesResponse, datesResponse, settingsResponse] = await Promise.all([
          fetch('/api/service-categories'),
          fetch('/api/hair-styles'),
          fetch('/api/available-dates'),
          fetch('/api/system-settings')
        ])

        if (!mounted) return

        if (settingsResponse.ok) {
          const settingsData = await settingsResponse.json();
          setSystemSettings({
            paymentRequired: settingsData.paymentRequired ?? true,
            paymentTimeoutMinutes: settingsData.paymentTimeoutMinutes ?? 10,
            defaultAppointmentStatus: settingsData.defaultAppointmentStatus ?? 'pending',
            defaultPrice: settingsData.defaultPrice ?? 2
          });
          // Update the default service price based on system settings
          setServicePrice(settingsData.defaultPrice ?? 2);
        }

        if (categoriesResponse.ok && stylesResponse.ok) {
          const categoriesData: ServiceCategory[] = await categoriesResponse.json()
          const stylesData: HairStyle[] = await stylesResponse.json()
          
          console.log('Categories data:', categoriesData)
          console.log('Hair styles data:', stylesData)
          
          // Format categories for dropdown
          const formattedCategories = categoriesData
            .filter(category => category.isActive)
            .sort((a, b) => a.order - b.order)
            .map(category => ({
              value: category.name, // Use category name as value since hair styles reference it by name
              label: category.name
            }))
          
          setServiceCategories(formattedCategories)
          
          // Group hair styles by category name (not by ID)
          const groupedStyles: GroupedHairStyles = {}
          
          stylesData.forEach(style => {
            if (style.isActive) {
              if (!groupedStyles[style.category]) {
                groupedStyles[style.category] = []
              }
              
              groupedStyles[style.category].push({
                value: style.value,
                label: style.name,
                price: style.price
              })
            }
          })
          
          console.log('Grouped styles:', groupedStyles)
          setHairStylesByCategory(groupedStyles)
        }

        if (datesResponse.ok) {
          const datesData = await datesResponse.json()
          const dates = datesData.map((item: AvailableDate) => new Date(item.date))
          setAvailableDates(dates)
          setDateRecords(datesData)
          
          // Check if there are any available slots
          setNoSlotsAvailable(dates.length === 0)
        }
        
        setLoading(false)
      } catch (error) {
        console.error('Error fetching data:', error)
        setLoading(false)
        setError('Failed to load appointment data. Please refresh the page or try again later.')
      }
    }

    fetchData()

    return () => {
      mounted = false
    }
  }, [])

  // Fetch already-booked time slots whenever the selected date changes
  useEffect(() => {
    const selected = formData.date
    if (!selected) {
      setBookedSlots([])
      return
    }
    let active = true
    const y = selected.getFullYear()
    const m = (selected.getMonth() + 1).toString().padStart(2, '0')
    const d = selected.getDate().toString().padStart(2, '0')
    setLoadingSlots(true)
    fetch(`/api/booked-slots?date=${y}-${m}-${d}`)
      .then(res => (res.ok ? res.json() : { bookedSlots: [] }))
      .then(data => { if (active) setBookedSlots(data.bookedSlots ?? []) })
      .catch(() => { if (active) setBookedSlots([]) })
      .finally(() => { if (active) setLoadingSlots(false) })
    return () => { active = false }
  }, [formData.date])

  const timeSlotsForSelectedDate = useMemo(() => {
    if (!formData.date) return []
    const record = dateRecords.find(r => isSameDay(new Date(r.date), formData.date as Date))
    return record?.timeSlots?.length ? record.timeSlots : DEFAULT_TIME_SLOTS
  }, [formData.date, dateRecords])

  const validatePhoneNumber = (phone: string) => {
    return phone.length >= 10
  }

  // Function to initialize Paystack payment
  const initializePayment = useCallback((paymentWindow: Window | null) => {
    if (!formData.name || !formData.phone || !formData.whatsapp || 
        !formData.service || !formData.date || !formData.time || !formData.preferredLength) {
      setError('Please fill in all required fields')
      return
    }
    
    if (!validatePhoneNumber(formData.phone)) {
      setPhoneError('Please enter a valid phone number')
      return
    }
    
    // paymentWindow is null when the browser blocked the popup (common on mobile Safari/Chrome
    // and in-app browsers). In that case we redirect this tab to Paystack instead.
    setIsProcessingPayment(true)
    
    // Find the selected hair style to get details
    const selectedCategory = formData.serviceCategory;
    const styles = hairStylesByCategory[selectedCategory] || [];
    const selectedStyleValue = formData.service;
    const selectedStyle = styles.find(style => style.value === selectedStyleValue);
    
    // Charge the fixed admin-set booking deposit; the style price is the appointment total
    const priceToCharge = systemSettings.defaultPrice;
    const serviceTotal = (selectedStyle?.price !== undefined && selectedStyle?.price !== null && selectedStyle.price > 0)
      ? selectedStyle.price
      : priceToCharge;
    
    console.log('Selected service:', selectedStyle);
    console.log('Price to charge:', priceToCharge);
    
    // Use our server-side endpoint to initialize payment
    fetch('/api/initialize-payment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: `${formData.phone}@bookings.hair-engineer.com`, // Use a generated email if client doesn't provide one
        amount: priceToCharge,
        name: formData.name,
        phone: formData.phone,
        serviceId: selectedStyleValue, // Sending the value, not the MongoDB ID
        metadata: {
          service: formData.service,
          serviceCategory: formData.serviceCategory,
          date: formData.date?.toISOString(),
          time: formData.time,
          preferredLength: formData.preferredLength,
          snapchat: formData.snapchat,
          whatsapp: formData.whatsapp,
          hairColor: formData.hairColor || 'black',
          currency: 'GHS',
          price: priceToCharge,
          totalAmount: serviceTotal
        }
      })
    })
    .then(response => {
      if (!response.ok) {
        return response.json().then(errorData => {
          throw new Error(`Failed to initialize payment: ${errorData.error || errorData.details || 'Unknown error'}`);
        });
      }
      return response.json();
    })
    .then(data => {
      console.log('Payment initialization successful:', data);
      
      // Store the reference for later
      setFormData(prev => ({...prev, paystackReference: data.data.reference}));
      
      // No popup: go to Paystack in this tab. Paystack returns to /payment-success,
      // which verifies the payment itself, so no polling is needed here.
      if (!paymentWindow) {
        window.location.href = data.data.authorization_url;
        return;
      }

      // Redirect the already opened window to Paystack URL
      paymentWindow.location.href = data.data.authorization_url;
      
      // Calculate timeout based on system settings
      const timeoutMs = systemSettings.paymentTimeoutMinutes * 60 * 1000;
      
      // Show processing status
      setError(null);
      
      // Check payment status after a short delay to give user time to complete payment
      const checkInterval = setInterval(() => {
        fetch('/api/verify-payment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            reference: data.data.reference
          })
        })
        .then(response => {
          // First check if the response is OK
          if (!response.ok) {
            // Log the status code and statusText
            console.error(`Payment verification HTTP error: ${response.status} - ${response.statusText}`);
            return response.json().then(errData => {
              throw new Error(`Payment verification failed: ${errData.error || errData.details || response.statusText}`);
            });
          }
          return response.json();
        })
        .then(verifyData => {
          console.log('Payment verification check:', verifyData);
          
          if (verifyData.success) {
            // Payment successful
            clearInterval(checkInterval);
            setIsProcessingPayment(false);
            
            // Set appointment status for the success modal
            setAppointmentStatus('confirmed');
            
            // Show success modal
            setSubmitStatus('success');
            setShowSuccessModal(true);
            
            // Clear form data for a new booking
            setFormData({
              name: '',
              snapchat: '',
              whatsapp: '',
              service: '',
              date: null,
              serviceCategory: '',
              phone: '',
              preferredLength: '',
              hairColor: 'black'
            });
          } else if (verifyData.data && verifyData.data.status === 'pending') {
            // Payment still pending, continue waiting
            console.log('Payment still pending, checking again soon...');
            // Don't show error for pending payments, just log it
          } else if (verifyData.error === 'Appointment not found') {
            console.error('Appointment not found with reference:', data.data.reference);
            // This is unexpected, handle as an error
            clearInterval(checkInterval);
            setIsProcessingPayment(false);
            setError(`Payment verification issue: System couldn't find your booking. Please contact support with reference: ${data.data.reference}`);
          } else {
            // Only show error if payment actually failed (not pending)
            if (verifyData.data && verifyData.data.status === 'failed') {
              console.error('Payment failed:', verifyData);
              clearInterval(checkInterval);
              setIsProcessingPayment(false);
              setError('Payment was not successful. Please try again or contact support.');
            } else {
              // Still processing, don't show error
              console.log('Payment verification in progress:', verifyData);
            }
          }
        })
        .catch(error => {
          console.error('Error checking payment status:', error);
          setError(error instanceof Error ? error.message : 'Error checking payment status');
        });
      }, 5000); // Check every 5 seconds
      
      // Set a timeout to stop checking after the configured time
      setTimeout(() => {
        clearInterval(checkInterval);
        
        if (isProcessingPayment) {
          setIsProcessingPayment(false);
          setError(`Payment verification timed out. If you have completed the payment, your booking will be confirmed shortly. Reference: ${data.data.reference}`);
        }
      }, timeoutMs);
    })
    .catch(error => {
      console.error('Payment initialization error:', error);
      setIsProcessingPayment(false);
      setError(error instanceof Error ? error.message : 'Failed to initialize payment. Please try again.');
      
      // Close the popup window if there was an error
      if (paymentWindow) {
        paymentWindow.close();
      }
    });
  }, [formData, hairStylesByCategory, systemSettings.defaultPrice, systemSettings.paymentTimeoutMinutes, validatePhoneNumber, isProcessingPayment]);
  
  // Function to submit the form after successful payment
  const submitFormWithPayment = async (reference: string, paymentNote: string = '') => {
    setSubmitStatus('loading')
    
    try {
      // Find the selected hair style to get details
      const selectedCategory = formData.serviceCategory;
      const styles = hairStylesByCategory[selectedCategory] || [];
      const selectedStyleValue = formData.service;
      const selectedStyle = styles.find(style => style.value === selectedStyleValue);
      
      // Get the actual price from the selected service
      const actualPrice = (selectedStyle?.price !== undefined && selectedStyle?.price !== null)
        ? selectedStyle.price
        : servicePrice;
      
      // Create payment history entry
      const paymentHistoryEntry = {
        amount: actualPrice,
        date: new Date().toISOString(),
        method: 'Paystack',
        reference: reference,
        note: paymentNote || 'Online payment via Paystack'
      };
      
      // Prepare data for submission with payment reference and defaults
      const submissionData = {
        ...formData,
        paystackReference: reference,
        hairColor: formData.hairColor || 'black',
        totalAmount: actualPrice,
        amountPaid: actualPrice, // Mark as fully paid
        paymentStatus: 'full',
        status: 'confirmed', // Set status to confirmed when payment is successful
        paymentHistory: [paymentHistoryEntry] // Add payment history
      }
      
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(submissionData)
      })

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create appointment');
      }

      // Clear the form on successful submission
      setFormData({
        name: '',
        snapchat: '',
        whatsapp: '',
        service: '',
        date: null,
        serviceCategory: '',
        phone: '',
        preferredLength: '',
        hairColor: 'black'
      })
      
      // Update appointment status for modal
      setAppointmentStatus('confirmed')
      
      setSubmitStatus('success')
      setShowSuccessModal(true)
    } catch (error) {
      console.error('Error creating appointment:', error)
      setSubmitStatus('error')
      setError(error instanceof Error ? error.message : 'Failed to create your appointment. Please try again.')
    }
  }

  // Function to handle form submission
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name || !formData.phone || !formData.whatsapp || 
        !formData.service || !formData.date || !formData.time || !formData.preferredLength) {
      setError('Please fill in all required fields')
      return
    }

    if (!validatePhoneNumber(formData.phone)) {
      setPhoneError('Please enter a valid phone number')
      return
    }
    
    // Check if payment is required
    if (systemSettings.paymentRequired) {
      // Open a blank popup window immediately from the user click event
      // This must be done synchronously before any async code
      const paymentWindow = window.open('', '_blank')

      // If the popup was blocked, initializePayment redirects this tab instead
      if (paymentWindow) {
        // Set loading indicator in the popup
        paymentWindow.document.write('<html><head><title>Processing Payment...</title></head><body style="background-color: #000; color: #fff; font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh;"><div style="text-align: center;"><h3>Processing your payment...</h3><p>Please wait while we redirect you to the payment page.</p></div></body></html>')
      }
      
      // Start the payment process, passing the already opened window
      initializePayment(paymentWindow)
    } else {
      // If payment is not required, submit the form directly with confirmed status
      submitFormWithoutPayment()
    }
  }, [formData, systemSettings.paymentRequired, validatePhoneNumber, initializePayment])

  // New function to submit the form without payment
  const submitFormWithoutPayment = async () => {
    setSubmitStatus('loading')
    
    try {
      // Find the selected hair style to get details
      const selectedCategory = formData.serviceCategory;
      const styles = hairStylesByCategory[selectedCategory] || [];
      const selectedStyleValue = formData.service;
      const selectedStyle = styles.find(style => style.value === selectedStyleValue);
      
      // Get the actual price from the selected service
      const actualPrice = (selectedStyle?.price !== undefined && selectedStyle?.price !== null)
        ? selectedStyle.price
        : servicePrice;
      
      // Prepare data for submission without payment
      const submissionData = {
        ...formData,
        hairColor: formData.hairColor || 'black',
        totalAmount: actualPrice,
        amountPaid: 0, // No payment made
        paymentStatus: 'unpaid',
        // Use the default status from system settings, default to 'confirmed' if not payment required
        status: systemSettings.defaultAppointmentStatus || 'confirmed'
      }
      
      // Update appointment status for modal
      setAppointmentStatus(systemSettings.defaultAppointmentStatus || 'confirmed')

      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(submissionData)
      })

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create appointment');
      }

      // Clear the form on successful submission
      setFormData({
        name: '',
        snapchat: '',
        whatsapp: '',
        service: '',
        date: null,
        serviceCategory: '',
        phone: '',
        preferredLength: '',
        hairColor: 'black'
      })
      
      setSubmitStatus('success')
      setShowSuccessModal(true)
    } catch (error) {
      console.error('Error creating appointment:', error)
      setSubmitStatus('error')
      setError(error instanceof Error ? error.message : 'Failed to create your appointment. Please try again.')
    }
  }

  // Filter function for available dates
  const filterAvailableDates = useCallback((date: Date) => {
    return availableDates.some(
      availableDate => 
        availableDate.getDate() === date.getDate() && 
        availableDate.getMonth() === date.getMonth() && 
        availableDate.getFullYear() === date.getFullYear()
    );
  }, [availableDates]);

  // Add a function to update the service price when service is selected
  const updateServicePrice = useCallback((selectedServiceValue: string, selectedCategory: string) => {
    // First check if we have the styles for this category
    if (!hairStylesByCategory[selectedCategory]) {
      setServicePrice(systemSettings.defaultPrice);
      return;
    }
    
    // Find the full hair style object to get the price
    const stylesInCategory = hairStylesByCategory[selectedCategory];
    const selectedStyle = stylesInCategory.find(style => style.value === selectedServiceValue);
    
    if (selectedStyle && selectedStyle.price !== undefined && selectedStyle.price !== null) {
      setServicePrice(selectedStyle.price);
    } else {
      // Fall back to default price from system settings if not found or price not set
      setServicePrice(systemSettings.defaultPrice);
    }
  }, [hairStylesByCategory, systemSettings.defaultPrice]);

  // Function to handle input changes
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement> | Date | null, fieldName?: string) => {
    if (e === null || e instanceof Date) {
      // Handle date object directly
      setFormData(prev => ({ ...prev, date: e, time: '' }));
    } else {
      // Handle regular input change
      const { name, value } = e.target;
      setFormData(prev => ({ ...prev, [name]: value }));
      
    if (name === 'serviceCategory') {
        console.log('Service category changed to:', value);
        console.log('Available hair styles for this category:', hairStylesByCategory[value]);
        setFormData(prev => ({ ...prev, service: '' }));
        setServicePrice(systemSettings.defaultPrice); // Reset to default price from settings when category changes
      }
      
      if (name === 'service') {
        // Update price based on selected service
        const category = formData.serviceCategory;
        updateServicePrice(value, category);
      }
      
      if (name === 'phone') {
        setPhoneError(null);
      }
    }
  }, [hairStylesByCategory, formData.serviceCategory, updateServicePrice, systemSettings.defaultPrice]);

  // Add script tag for Paystack in the component
  useEffect(() => {
    const script = document.createElement('script')
    script.src = 'https://js.paystack.co/v1/inline.js'
    script.async = true
    document.body.appendChild(script)
    
    return () => {
      document.body.removeChild(script)
    }
  }, [])

  // Add event listener for postMessage from payment success page
  useEffect(() => {
    // Function to handle messages from other windows/tabs
    const handleMessage = (event: MessageEvent) => {
      // Validate message origin for security (in production, restrict to your domain)
      // if (event.origin !== window.location.origin) return;
      
      const data = event.data;
      
      // Check if this is a payment success message
      if (data && data.type === 'PAYMENT_SUCCESS' && data.reference) {
        console.log('Received payment success message:', data);
        
        // Update UI to show success
        setIsProcessingPayment(false);
        setAppointmentStatus('confirmed');
        setSubmitStatus('success');
        setShowSuccessModal(true);
        
        // Clear form data
        setFormData({
          name: '',
          snapchat: '',
          whatsapp: '',
          service: '',
          date: null,
          serviceCategory: '',
          phone: '',
          preferredLength: '',
          hairColor: 'black'
        });
      }
    };
    
    // Add event listener
    window.addEventListener('message', handleMessage);
    
    // Remove event listener on cleanup
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  if (loading) {
    return (
      <div className="py-10 px-5 text-center">
        <h2 className="font-['Noto_Serif_Display'] text-3xl mb-6">Loading Appointment Form...</h2>
        <p className="text-gray-400">Please wait while we load the available services and dates.</p>
      </div>
    )
  }

  return (
    <div className="py-10 px-5" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>
      <h2 className="font-['Noto_Serif_Display'] text-3xl mb-6 text-center">Appointment Details</h2>
      
      {/* Policies Notice */}
      <div className="w-full bg-gradient-to-r from-pink-500/20 to-purple-500/20 border border-pink-500/40 rounded-lg p-4 mb-6 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-2 h-2 bg-pink-400 rounded-full animate-pulse"></div>
          <h3 className="font-['Noto_Serif_Display'] text-lg font-bold text-pink-300 uppercase tracking-wide">
            ⚠️ Please Read Our Policies
          </h3>
          <div className="w-2 h-2 bg-pink-400 rounded-full animate-pulse"></div>
        </div>
        <p className="text-sm text-gray-300 leading-relaxed">
          Before booking, please review our booking policies above to understand our payment requirements, 
          cancellation policies, and service expectations. This ensures a smooth experience for everyone.
        </p>
      </div>
      
      {/* Add scroll indicator for new users */}
      <div className="w-full flex flex-col items-center justify-center mb-6 animate-bounce-slow">
        <p className="text-gray-400 text-sm mb-2">Scroll down to book your appointment</p>
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          width="24" 
          height="24" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="2" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          className="text-gray-400"
        >
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <polyline points="19 12 12 19 5 12"></polyline>
        </svg>
      </div>
      
      {noSlotsAvailable ? (
        <div className="text-center py-8 bg-gradient-to-b from-black to-gray-900 rounded-md border border-gray-800">
          <h3 className="text-lg font-medium mb-2">No Available Slots</h3>
          <p className="text-gray-400 text-sm mb-4">
            There are currently no available appointment slots. Please check back later or contact us directly.
          </p>
          <div className="flex justify-center space-x-4">
            <a 
              href="tel:+233556009078" 
              className="px-4 py-2 bg-gradient-to-r from-gray-800 to-gray-900 border border-gray-700 rounded text-sm hover:bg-gray-700 transition-colors duration-300"
            >
              Call Us
            </a>
            <a 
              href="https://wa.me/233556009078" 
              className="px-4 py-2 bg-gradient-to-r from-green-800 to-green-900 border border-green-700 rounded text-sm hover:bg-green-700 transition-colors duration-300"
            >
              WhatsApp
            </a>
        </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5 bg-black/80 backdrop-blur-sm p-6 rounded-lg border border-pink-500/20 shadow-lg">
          {/* Name field */}
          <div>
            <label htmlFor="name" className="block text-sm font-['Noto_Serif_Display'] text-pink-300 mb-1">
              Your Full Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              value={formData.name}
              onChange={handleInputChange}
              className="w-full py-2.5 px-4 bg-black border border-gray-800 rounded-md text-white placeholder:text-gray-500 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500/50 transition-colors"
              placeholder="Enter your full name"
            />
          </div>
          
          {/* Phone field with validation */}
          <div>
            <label htmlFor="phone" className="block text-sm font-['Noto_Serif_Display'] text-pink-300 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              required
              value={formData.phone}
              onChange={handleInputChange}
              className={`w-full py-2.5 px-4 bg-black border ${phoneError ? 'border-red-500' : 'border-gray-800'} rounded-md text-white placeholder:text-gray-500 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500/50 transition-colors`}
              placeholder="Enter your phone number"
            />
            {phoneError && <p className="text-red-500 text-xs mt-1">{phoneError}</p>}
          </div>
          
          {/* Social Media fields */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="snapchat" className="block text-sm font-['Noto_Serif_Display'] text-pink-300 mb-1">
                Snapchat (Optional)
              </label>
              <input
                type="text"
                id="snapchat"
                name="snapchat"
                value={formData.snapchat}
                onChange={handleInputChange}
                className="w-full py-2.5 px-4 bg-black border border-gray-800 rounded-md text-white placeholder:text-gray-500 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500/50 transition-colors"
                placeholder="Your Snapchat username"
              />
            </div>
            <div>
              <label htmlFor="whatsapp" className="block text-sm font-['Noto_Serif_Display'] text-pink-300 mb-1">
                WhatsApp Number
              </label>
              <input
                type="text"
                id="whatsapp"
                name="whatsapp"
                required
                value={formData.whatsapp}
                onChange={handleInputChange}
                className="w-full py-2.5 px-4 bg-black border border-gray-800 rounded-md text-white placeholder:text-gray-500 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500/50 transition-colors"
                placeholder="Your WhatsApp number"
              />
            </div>
          </div>
          
          {/* Service Category Selection */}
          <div>
            <label htmlFor="serviceCategory" className="block text-sm font-['Noto_Serif_Display'] text-pink-300 mb-1">
              Service Category
            </label>
            <select
              id="serviceCategory"
              name="serviceCategory"
              required
              value={formData.serviceCategory}
              onChange={handleInputChange}
              className="w-full py-2.5 px-4 bg-black border border-gray-800 rounded-md text-white appearance-none focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500/50 transition-colors"
            >
              <option value="" disabled>Select a service category</option>
              {serviceCategories.map(category => (
                <option key={category.value} value={category.value} className="bg-black text-white">
                  {category.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              {serviceCategories.length === 0 ? 'Loading service categories...' : `${serviceCategories.length} categories available`}
            </p>
          </div>

          {/* Service Selection (dependent on category) */}
          <div>
            <label htmlFor="service" className="block text-sm font-['Noto_Serif_Display'] text-pink-300 mb-1">
              Service Type
            </label>
            <select
              id="service"
              name="service"
              required
              value={formData.service}
              onChange={handleInputChange}
              disabled={!formData.serviceCategory}
              className="w-full py-2.5 px-4 bg-black border border-gray-800 rounded-md text-white appearance-none focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="" disabled>
                {formData.serviceCategory ? 'Select a service type' : 'Select a category first'}
              </option>
              {formData.serviceCategory && hairStylesByCategory[formData.serviceCategory] && 
                hairStylesByCategory[formData.serviceCategory].map(option => (
                  <option key={option.value} value={option.value} className="bg-black text-white">
                    {option.label}
                  </option>
                ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              {!formData.serviceCategory ? 'Please select a category first' : 
                !hairStylesByCategory[formData.serviceCategory] ? 'No services found for this category' : 
                `${hairStylesByCategory[formData.serviceCategory].length} services available`}
            </p>
          </div>
          
          {/* Hair Length Selection */}
          <div>
            <label htmlFor="preferredLength" className="block text-sm font-['Noto_Serif_Display'] text-pink-300 mb-1">
              Preferred Length
            </label>
            <select
              id="preferredLength"
              name="preferredLength"
              value={formData.preferredLength}
              onChange={handleInputChange}
              className="w-full py-2.5 px-4 bg-black border border-gray-800 rounded-md text-white appearance-none focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500/50 transition-colors"
            >
              <option value="" disabled className="bg-black text-white">Select preferred length</option>
              <option value="shoulder" className="bg-black text-white">Shoulder</option>
              <option value="bra" className="bg-black text-white">Bra</option>
              <option value="waist" className="bg-black text-white">Waist</option>
              <option value="butt" className="bg-black text-white">Butt</option>
            </select>
          </div>

          {/* Hair Color Text Input instead of dropdown */}
          <div>
            <label htmlFor="hairColor" className="block text-sm font-['Noto_Serif_Display'] text-pink-300 mb-1">
              Hair Color
            </label>
            <input
              type="text"
              id="hairColor"
              name="hairColor"
              value={formData.hairColor}
              onChange={handleInputChange}
              className="w-full py-2.5 px-4 bg-black border border-gray-800 rounded-md text-white placeholder:text-gray-500 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500/50 transition-colors"
              placeholder="Enter your preferred hair color"
            />
          </div>

          {/* Date Picker - reverted to original styling */}
          <div className="relative">
            <label className="block text-sm font-['Noto_Serif_Display'] text-pink-300 mb-1">
              Appointment Date
            </label>
            <DatePicker
              selected={formData.date}
              onChange={(date: Date | null) => handleInputChange(date)}
              minDate={new Date()}
              filterDate={filterAvailableDates}
              placeholderText="Select an available date"
              className="w-full py-2.5 px-4 bg-black border border-gray-800 rounded-md text-white appearance-none focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500/50 transition-colors"
              autoComplete="off"
              dayClassName={(date: Date) => {
                return isDateAvailable(date)
                  ? "!text-white !bg-pink-600/30 !rounded-md !font-bold ring-1 ring-pink-500/60"
                  : "!text-gray-600 !opacity-50"
              }}
              highlightDates={[...availableDates]}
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
            <p className="mt-2 text-xs text-gray-400">Highlighted dates are available.</p>
          </div>

          {/* Time slot selection - shown once a date is picked */}
          {formData.date && (
            <div>
              <label className="block text-sm font-['Noto_Serif_Display'] text-pink-300 mb-1">
                Appointment Time
              </label>
              {loadingSlots ? (
                <p className="text-xs text-gray-400 py-2">Checking availability...</p>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {timeSlotsForSelectedDate.map(slot => {
                    const isBooked = bookedSlots.includes(slot)
                    const isSelected = formData.time === slot
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={isBooked}
                        onClick={() => setFormData(prev => ({ ...prev, time: slot }))}
                        className={`py-2 px-2 rounded-md border text-sm transition-colors ${
                          isBooked
                            ? 'bg-gray-800/50 border-gray-700 text-gray-500 cursor-not-allowed line-through'
                            : isSelected
                            ? 'bg-pink-600/30 border-pink-500 text-white'
                            : 'bg-black border-gray-800 text-gray-300 hover:border-pink-500/60'
                        }`}
                      >
                        {slot}
                      </button>
                    )
                  })}
                </div>
              )}
              <p className="mt-2 text-xs text-gray-400">
                {formData.time ? `Selected: ${formData.time}` : 'Pick a time. Crossed-out times are already booked.'}
              </p>
            </div>
          )}
          
          {/* Submit button - show different text based on payment requirement */}
          <button
            type="submit"
            disabled={isProcessingPayment || submitStatus === 'loading'}
            className="w-full py-3 bg-pink-500 hover:bg-pink-600 text-white rounded-md font-medium transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isProcessingPayment ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing Payment...
              </>
            ) : submitStatus === 'loading' ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Submitting...
              </>
            ) : systemSettings.paymentRequired ? (
              'Book & Pay Now'
            ) : (
              'Book Appointment'
            )}
          </button>
          
          {systemSettings.paymentRequired && (
            <p className="text-sm text-center text-gray-400">
              Your slot will be reserved after a non-refundable booking deposit of GHS{systemSettings.defaultPrice}. The balance is paid at your appointment.
            </p>
          )}
          
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
        </form>
      )}
      
      {/* Success Modal - update the modal to reflect payment */}
      <SuccessModal 
        isOpen={showSuccessModal} 
        onClose={() => setShowSuccessModal(false)} 
        paymentRequired={systemSettings.paymentRequired}
        appointmentStatus={appointmentStatus}
      />
    </div>
  )
}