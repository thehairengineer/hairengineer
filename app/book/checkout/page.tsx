'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CreditCard, User, Phone, MessageCircle, Info, ImageIcon } from 'lucide-react';
import ImageUpload from '@/app/components/ImageUpload';
import { useBookingCart } from '@/app/lib/BookingCart';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const BOOKING_EMAIL_DOMAIN = 'bookings.hairengineer.com';

export default function CheckoutPage() {
  const [loading, setLoading] = useState(false);
  const [depositPercentage, setDepositPercentage] = useState(22);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    whatsapp: '',
    snapchat: '',
    hairColor: 'black',
    preferredLength: 'shoulder',
    inspoImageUrl: '',
    inspoPublicId: '',
  });
  const paystackScriptLoaded = useRef(false);
  const router = useRouter();
  const {
    selectedStyle,
    selectedAddOns,
    selectedDate,
    selectedTime,
    getTotal,
    getBasePrice,
    getAddOnsTotal,
    clearCart,
  } = useBookingCart();

  const getDepositAmount = () => Math.round(getTotal() * (depositPercentage / 100));
  const getBalanceDue = () => getTotal() - getDepositAmount();

  useEffect(() => {
    if (!selectedStyle || !selectedDate || !selectedTime) {
      router.push('/book');
      return;
    }
    const fetchSettings = async () => {
      try {
        const response = await fetch('/api/system-settings');
        if (response.ok) {
          const data = await response.json();
          if (data.depositPercentage !== undefined) {
            setDepositPercentage(data.depositPercentage);
          }
        }
      } catch (error) {
        console.error('Failed to fetch system settings:', error);
      }
    };
    fetchSettings();
    if (!paystackScriptLoaded.current) {
      const script = document.createElement('script');
      script.src = 'https://js.paystack.co/v1/inline.js';
      script.async = true;
      document.body.appendChild(script);
      paystackScriptLoaded.current = true;
    }
  }, [selectedStyle, selectedDate, selectedTime, router]);

  // Listen for payment success from the Paystack callback (payment-success page in popup)
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const data = event.data;
      if (data?.type === 'PAYMENT_SUCCESS' && data.reference) {
        setLoading(false);
        const successParams = new URLSearchParams({
          style: selectedStyle?.name ?? '',
          category: selectedStyle?.category ?? '',
          date: selectedDate ? format(selectedDate, 'EEEE, MMMM d, yyyy') : '',
          time: selectedTime ?? '',
          total: getTotal().toString(),
          addons: selectedAddOns.map((a) => a.name).join(','),
          name: formData.name,
        });
        clearCart();
        toast.success('Booking confirmed!');
        router.push(`/book/success?${successParams.toString()}`);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [selectedStyle, selectedDate, selectedTime, selectedAddOns, formData.name, getTotal, clearCart, router]);

  const formatPrice = (price: number) =>
    `GH₵${price.toLocaleString('en-GH', { minimumFractionDigits: 2 })}`;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      toast.error('Please enter your name');
      return false;
    }
    if (!formData.phone.trim()) {
      toast.error('Please enter your phone number');
      return false;
    }
    if (!formData.whatsapp.trim()) {
      toast.error('Please enter your WhatsApp number');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || loading) return;

    setLoading(true);

    try {
      const initResponse = await fetch('/api/initialize-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: `${formData.phone.replace(/\D/g, '')}@${BOOKING_EMAIL_DOMAIN}`,
          amount: getDepositAmount(),
          name: formData.name,
          phone: formData.phone,
          serviceId: selectedStyle?.name,
          metadata: {
            service: selectedStyle?.name,
            serviceCategory: selectedStyle?.category,
            selectedVariation: selectedStyle?.variationName ?? null,
            date: selectedDate?.toISOString(),
            time: selectedTime ?? null,
            preferredLength: formData.preferredLength,
            snapchat: formData.snapchat,
            whatsapp: formData.whatsapp,
            hairColor: formData.hairColor,
            inspoImageUrl: formData.inspoImageUrl || null,
            inspoPublicId: formData.inspoPublicId || null,
            currency: 'GHS',
            totalAmount: getTotal(),
            depositAmount: getDepositAmount(),
            depositPercentage,
            balanceDue: getBalanceDue(),
            addOns: selectedAddOns.map((a) => ({ name: a.name, price: a.price })),
          },
        }),
      });

      if (!initResponse.ok) {
        const errorData = await initResponse.json();
        throw new Error(errorData.error || 'Failed to initialize payment');
      }

      const initData = await initResponse.json();
      const reference = initData.data?.reference;
      const authUrl = initData.data?.authorization_url;

      if (!reference || !authUrl) {
        throw new Error('Invalid payment initialization response');
      }

      const paymentWindow = window.open(authUrl, '_blank', 'width=600,height=700');
      if (!paymentWindow) {
        toast.error('Please allow pop-ups to complete payment');
        setLoading(false);
        return;
      }

      let attempts = 0;
      const maxAttempts = 60;

      const checkPayment = async () => {
        attempts++;
        try {
          const verifyResponse = await fetch('/api/verify-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ reference }),
          });
          const verifyData = await verifyResponse.json();

          if (verifyData.success) {
            const successParams = new URLSearchParams({
              style: selectedStyle?.name ?? '',
              category: selectedStyle?.category ?? '',
              date: selectedDate ? format(selectedDate, 'EEEE, MMMM d, yyyy') : '',
              time: selectedTime ?? '',
              total: getTotal().toString(),
              addons: selectedAddOns.map((a) => a.name).join(','),
              name: formData.name,
            });
            clearCart();
            toast.success('Booking confirmed!');
            router.push(`/book/success?${successParams.toString()}`);
            return;
          }

          if (paymentWindow.closed) {
            // One final verification in case user closed popup after paying
            try {
              const finalVerify = await fetch('/api/verify-payment', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reference }),
              });
              const finalData = await finalVerify.json();
              if (finalData.success) {
                const successParams = new URLSearchParams({
                  style: selectedStyle?.name ?? '',
                  category: selectedStyle?.category ?? '',
                  date: selectedDate ? format(selectedDate, 'EEEE, MMMM d, yyyy') : '',
                  time: selectedTime ?? '',
                  total: getTotal().toString(),
                  addons: selectedAddOns.map((a) => a.name).join(','),
                  name: formData.name,
                });
                clearCart();
                toast.success('Booking confirmed!');
                router.push(`/book/success?${successParams.toString()}`);
                return;
              }
            } catch (_) { /* ignore */ }
            toast.error('Payment window was closed');
            setLoading(false);
            return;
          }

          if (attempts < maxAttempts) {
            setTimeout(checkPayment, 5000);
          } else {
            toast.error(
              'Payment verification timed out. Please contact support if you were charged.'
            );
            setLoading(false);
          }
        } catch (err) {
          console.error('Verification error:', err);
          if (attempts < maxAttempts && !paymentWindow.closed) {
            setTimeout(checkPayment, 5000);
          } else {
            setLoading(false);
          }
        }
      };

      setTimeout(checkPayment, 5000);
    } catch (err) {
      console.error('Payment error:', err);
      toast.error(err instanceof Error ? err.message : 'An error occurred. Please try again.');
      setLoading(false);
    }
  };

  if (!selectedStyle || !selectedDate || !selectedTime) return null;

  return (
    <div className="min-h-screen w-full px-4 py-8 pb-8 bg-black">
      <div className="mb-6">
        <Link
          href="/book/schedule"
          className="inline-flex items-center text-gray-400 hover:text-pink-300 mb-4 transition"
        >
          <ArrowLeft size={20} className="mr-2" />
          Back to Schedule
        </Link>
        <h1 className="text-3xl md:text-4xl font-['Noto_Serif_Display'] text-white mb-2">
          Checkout
        </h1>
        <p className="text-pink-300/80">Review your booking and complete payment</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="order-2 lg:order-1">
          <div className="bg-black/60 border border-pink-500/20 rounded-xl p-5">
            <h2 className="text-lg font-['Noto_Serif_Display'] text-white mb-4">Order Summary</h2>
            <div className="flex justify-between items-center py-3 border-b border-pink-500/20">
              <div>
                <span className="text-white font-medium">{selectedStyle.name}</span>
                {selectedStyle.variationName && (
                  <span className="text-xs text-pink-300/90 block">{selectedStyle.variationName}</span>
                )}
                <span className="text-xs text-pink-300/70 block">{selectedStyle.category}</span>
              </div>
              <span className="text-white">{formatPrice(getBasePrice())}</span>
            </div>
            {selectedAddOns.length > 0 && (
              <div className="py-3 border-b border-pink-500/20">
                <span className="text-sm text-pink-300/80 mb-2 block">Add-ons</span>
                {selectedAddOns.map((addOn) => (
                  <div key={addOn._id} className="flex justify-between items-center py-1">
                    <span className="text-pink-300/90 text-sm">{addOn.name}</span>
                    <span className="text-pink-300/70 text-sm">{formatPrice(addOn.price)}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="py-3 border-b border-pink-500/20">
              <span className="text-sm text-pink-300/80">Appointment</span>
              <div className="text-white">
                {format(selectedDate, 'EEEE, MMMM d, yyyy')} at {selectedTime}
              </div>
            </div>
            <div className="pt-4">
              <div className="flex justify-between items-center">
                <span className="text-pink-300/80">Subtotal</span>
                <span className="text-pink-300/90">{formatPrice(getBasePrice())}</span>
              </div>
              {getAddOnsTotal() > 0 && (
                <div className="flex justify-between items-center mt-1">
                  <span className="text-pink-300/80">Add-ons</span>
                  <span className="text-pink-300/90">{formatPrice(getAddOnsTotal())}</span>
                </div>
              )}
              <div className="flex justify-between items-center mt-2 pt-2 border-t border-pink-500/20">
                <span className="text-pink-300/80">Total Service Cost</span>
                <span className="text-pink-300/90">{formatPrice(getTotal())}</span>
              </div>
              <div className="mt-4 p-3 bg-pink-500/10 rounded-lg border border-pink-500/30">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-white">Deposit Due Today</span>
                    <span className="text-xs bg-pink-500/30 text-white px-2 py-0.5 rounded-full">
                      {depositPercentage}%
                    </span>
                  </div>
                  <span className="text-2xl font-bold text-white">
                    {formatPrice(getDepositAmount())}
                  </span>
                </div>
                <div className="flex justify-between items-center mt-2 text-sm">
                  <span className="text-pink-300/70 flex items-center gap-1">
                    <Info size={12} />
                    Balance due at appointment
                  </span>
                  <span className="text-pink-300/70">{formatPrice(getBalanceDue())}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <form
            onSubmit={handleSubmit}
            className="bg-black/60 border border-pink-500/20 rounded-xl p-5"
          >
            <h2 className="text-lg font-['Noto_Serif_Display'] text-white mb-4">Your Details</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-pink-300/80 mb-1 flex items-center gap-2">
                  <User size={14} />
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full bg-black border border-pink-500/20 rounded-lg px-4 py-3 text-white focus:border-pink-500/50 focus:ring-1 focus:ring-pink-500/30"
                  placeholder="Your full name"
                  required
                />
              </div>
              <div>
                <label className="text-sm text-pink-300/80 mb-1 flex items-center gap-2">
                  <Phone size={14} />
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full bg-black border border-pink-500/20 rounded-lg px-4 py-3 text-white focus:border-pink-500/50 focus:ring-1 focus:ring-pink-500/30"
                  placeholder="0XX XXX XXXX"
                  required
                />
              </div>
              <div>
                <label className="text-sm text-pink-300/80 mb-1 flex items-center gap-2">
                  <MessageCircle size={14} />
                  WhatsApp Number
                </label>
                <input
                  type="tel"
                  name="whatsapp"
                  value={formData.whatsapp}
                  onChange={handleInputChange}
                  className="w-full bg-black border border-pink-500/20 rounded-lg px-4 py-3 text-white focus:border-pink-500/50 focus:ring-1 focus:ring-pink-500/30"
                  placeholder="0XX XXX XXXX"
                  required
                />
              </div>
              <div>
                <label className="text-sm text-pink-300/80 mb-1">Snapchat (optional)</label>
                <input
                  type="text"
                  name="snapchat"
                  value={formData.snapchat}
                  onChange={handleInputChange}
                  className="w-full bg-black border border-pink-500/20 rounded-lg px-4 py-3 text-white focus:border-pink-500/50 focus:ring-1 focus:ring-pink-500/30"
                  placeholder="@username"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-pink-300/80 mb-1 block">Hair Color</label>
                  <select
                    name="hairColor"
                    value={formData.hairColor}
                    onChange={handleInputChange}
                    className="w-full bg-black border border-pink-500/20 rounded-lg px-4 py-3 text-white focus:border-pink-500/50 focus:ring-1 focus:ring-pink-500/30"
                  >
                    <option value="black">Black</option>
                    <option value="brown">Brown</option>
                    <option value="blonde">Blonde</option>
                    <option value="red">Red</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-pink-300/80 mb-1 block">Preferred Length</label>
                  <select
                    name="preferredLength"
                    value={formData.preferredLength}
                    onChange={handleInputChange}
                    className="w-full bg-black border border-pink-500/20 rounded-lg px-4 py-3 text-white focus:border-pink-500/50 focus:ring-1 focus:ring-pink-500/30"
                  >
                    <option value="shoulder">Shoulder</option>
                    <option value="bra">Bra Length</option>
                    <option value="waist">Waist</option>
                    <option value="butt">Butt Length</option>
                  </select>
                </div>
              </div>

              {/* Optional Inspiration Photo */}
              <div className="pt-4 border-t border-pink-500/20">
                <div className="flex items-center gap-2 mb-2">
                  <ImageIcon className="w-5 h-5 text-pink-300/80" />
                  <label className="text-sm text-pink-300/80 font-medium">Inspiration Photo (optional)</label>
                </div>
                <p className="text-xs text-pink-300/60 mb-3">
                  Share a reference photo of the look you want. Helps us prepare perfectly for your appointment.
                </p>
                <ImageUpload
                  imageUrl={formData.inspoImageUrl || undefined}
                  onUpload={(url, publicId) => setFormData((prev) => ({ ...prev, inspoImageUrl: url, inspoPublicId: publicId }))}
                  onRemove={() => setFormData((prev) => ({ ...prev, inspoImageUrl: '', inspoPublicId: '' }))}
                  folder="inspo"
                  label=""
                  aspectRatio="4/5"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="mt-6 w-full bg-pink-500 hover:bg-pink-600 disabled:bg-black/50 text-white py-4 px-6 rounded-xl font-medium transition flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard size={20} />
                  Pay Deposit {formatPrice(getDepositAmount())}
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
