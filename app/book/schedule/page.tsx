'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Calendar, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import { useBookingCart } from '@/app/lib/BookingCart';
import { format, isSameDay, isSameMonth, addMonths, subMonths, isBefore } from 'date-fns';

// Default time slots when admin hasn't set any: 8 AM to 6 PM, hourly
const DEFAULT_TIME_SLOTS: string[] = (() => {
  const slots: string[] = [];
  for (let h = 8; h <= 18; h++) {
    const hour = h > 12 ? h - 12 : h === 0 ? 12 : h;
    const ampm = h < 12 ? 'AM' : 'PM';
    slots.push(`${hour.toString().padStart(2, '0')}:00 ${ampm}`);
  }
  return slots;
})();

interface AvailableDate {
  _id?: string;
  date: string;
  maxAppointments: number;
  currentAppointments: number;
  timeSlots?: string[];
}

export default function SchedulePage() {
  const [availableDates, setAvailableDates] = useState<AvailableDate[]>([]);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const router = useRouter();
  const { selectedStyle, selectedDate, selectedTime, setSelectedDate, setSelectedTime, getTotal } =
    useBookingCart();
  const timeSectionRef = useRef<HTMLDivElement>(null);

  // Redirect only when we have no style selected (avoid calling fetch here to prevent infinite loop)
  useEffect(() => {
    if (loading) return;
    if (!selectedStyle) router.push('/book');
  }, [selectedStyle, loading, router]);

  // Fetch dates only when currentMonth or selectedStyle changes (not when loading toggles)
  useEffect(() => {
    if (!selectedStyle) return;
    fetchAvailableDates(currentMonth);
  }, [currentMonth, selectedStyle]);

  // Fetch booked slots when user selects a date
  useEffect(() => {
    if (!selectedDate) {
      setBookedSlots([]);
      return;
    }
    const fetchBookedSlots = async () => {
      setLoadingSlots(true);
      try {
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        const response = await fetch(`/api/booked-slots?date=${dateStr}`);
        if (response.ok) {
          const data = await response.json();
          const booked = data.bookedSlots ?? [];
          setBookedSlots(booked);
        } else {
          setBookedSlots([]);
        }
      } catch {
        setBookedSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    };
    fetchBookedSlots();
  }, [selectedDate]);

  const fetchAvailableDates = async (month: Date) => {
    try {
      setLoading(true);
      const monthParam = format(month, 'yyyy-MM');
      const response = await fetch(`/api/available-dates?month=${monthParam}`);
      if (response.ok) {
        const data = await response.json();
        setAvailableDates(data);
      }
    } catch (error) {
      console.error('Error fetching dates:', error);
    } finally {
      setLoading(false);
    }
  };

  const today = new Date();
  const hasPrevMonth = !isSameMonth(currentMonth, today) && !isBefore(currentMonth, today);
  const hasNextMonth = true;

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    setSelectedTime(null);
    setTimeout(() => {
      timeSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 300);
  };

  const handleContinue = () => {
    if (selectedDate && selectedTime) router.push('/book/checkout');
  };

  const formatPrice = (price: number) =>
    `GH₵${price.toLocaleString('en-GH', { minimumFractionDigits: 0 })}`;

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-black">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white" />
      </div>
    );
  }

  if (!selectedStyle) return null;

  return (
    <div className="min-h-screen w-full px-4 py-8 pb-32 bg-black">
      <div className="mb-6">
        <Link
          href="/book/addons"
          className="inline-flex items-center text-gray-400 hover:text-pink-300 mb-4 transition"
        >
          <ArrowLeft size={20} className="mr-2" />
          Back to Add-ons
        </Link>
        <h1 className="text-3xl md:text-4xl font-['Noto_Serif_Display'] text-white mb-2">
          Select Date & Time
        </h1>
        <p className="text-pink-300/80">Choose an available date and time slot</p>
      </div>

      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5 text-white" />
          <h2 className="text-lg font-medium text-white">Available Dates</h2>
        </div>
        <div className="flex items-center justify-between mb-4 bg-black/60 rounded-xl border border-pink-500/20 p-3">
          <button
            type="button"
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            disabled={!hasPrevMonth}
            className="p-2 rounded-lg hover:bg-pink-500/20 disabled:opacity-30 disabled:cursor-not-allowed transition"
          >
            <ChevronLeft className="w-5 h-5 text-pink-300/80" />
          </button>
          <h3 className="text-lg font-medium text-white">
            {format(currentMonth, 'MMMM yyyy')}
          </h3>
          <button
            type="button"
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            disabled={!hasNextMonth}
            className="p-2 rounded-lg hover:bg-pink-500/20 disabled:opacity-30 disabled:cursor-not-allowed transition"
          >
            <ChevronRight className="w-5 h-5 text-pink-300/80" />
          </button>
        </div>

        <div className="min-h-[200px] bg-black/60 rounded-xl border border-pink-500/20 p-4">
          <AnimatePresence mode="wait">
            {availableDates.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center h-[160px] text-center"
              >
                <Calendar className="w-10 h-10 text-pink-500/40 mb-2" />
                <p className="text-pink-300/80">No available dates this month</p>
                <p className="text-xs text-pink-300/60 mt-1">Try another month</p>
              </motion.div>
            ) : (
              <motion.div
                key={currentMonth.toISOString()}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-7 gap-2"
              >
                {availableDates.map((dateObj) => {
                  const date = new Date(dateObj.date);
                  const isSelected = selectedDate && isSameDay(selectedDate, date);
                  const spotsLeft = dateObj.maxAppointments - dateObj.currentAppointments;
                  return (
                    <motion.button
                      key={dateObj._id ?? dateObj.date}
                      type="button"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleDateSelect(date)}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        isSelected ? 'bg-pink-500/20 border-pink-500/50' : 'bg-black border-pink-500/20 hover:border-pink-500/40'
                      }`}
                    >
                      <div className="text-xs text-pink-300/70">{format(date, 'EEE')}</div>
                      <div className="text-xl font-bold text-white">{format(date, 'd')}</div>
                      <div
                        className={`text-xs mt-1 ${spotsLeft <= 2 ? 'text-pink-300/70' : 'text-pink-300/50'}`}
                      >
                        {spotsLeft} {spotsLeft === 1 ? 'slot' : 'slots'}
                      </div>
                    </motion.button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {selectedDate && (() => {
          const dateObj = availableDates.find((d) => isSameDay(new Date(d.date), selectedDate));
          const slots = dateObj?.timeSlots?.length ? dateObj.timeSlots! : DEFAULT_TIME_SLOTS;
          return (
        <motion.div
          ref={timeSectionRef}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-white" />
            <h2 className="text-lg font-medium text-white">Select Time</h2>
            {loadingSlots && (
              <span className="text-xs text-pink-300/60">Checking availability...</span>
            )}
          </div>
          {slots.length > 0 ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
              {slots.map((time) => {
                const isBooked = bookedSlots.includes(time);
                const isSelected = selectedTime === time && !isBooked;
                return (
                  <motion.button
                    key={time}
                    type="button"
                    disabled={isBooked}
                    whileHover={!isBooked ? { scale: 1.02 } : undefined}
                    whileTap={!isBooked ? { scale: 0.98 } : undefined}
                    onClick={() => !isBooked && setSelectedTime(time)}
                    className={`py-3 px-4 rounded-lg border text-sm font-medium transition-all ${
                      isBooked
                        ? 'bg-gray-800/50 border-gray-600/50 text-gray-500 cursor-not-allowed opacity-75'
                        : isSelected
                        ? 'bg-pink-500/20 border-pink-500/50 text-white'
                        : 'bg-black/50 border-pink-500/20 text-gray-300 hover:border-pink-500/40'
                    }`}
                  >
                    <span className="block">{time}</span>
                    {isBooked && (
                      <span className="block text-xs mt-0.5 text-gray-500 font-normal">Booked</span>
                    )}
                  </motion.button>
                );
              })}
            </div>
          ) : (
            <p className="text-pink-300/80 text-sm py-4">
              No time slots set for this date. Please ask the admin to add time slots in the dates settings.
            </p>
          )}
        </motion.div>
          );
        })()}

      <div className="fixed bottom-0 left-0 right-0 bg-black border-t border-pink-500/20 p-4">
        <div className="max-w-screen-lg mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm text-pink-300/80">Total</span>
              <div className="text-2xl font-bold text-white">{formatPrice(getTotal())}</div>
            </div>
            <button
              type="button"
              onClick={handleContinue}
              disabled={!selectedDate || !selectedTime}
              className="bg-pink-500 hover:bg-pink-600 disabled:bg-black/50 disabled:text-gray-500 disabled:cursor-not-allowed text-white py-3 px-6 rounded-xl font-medium transition flex items-center gap-2"
            >
              Continue to Checkout
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
