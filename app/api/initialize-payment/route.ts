import { NextResponse } from 'next/server';
import connectDB from '@/app/lib/mongodb';
import AppointmentModel from '@/app/models/Appointment';
import HairStyle from '@/app/models/HairStyle';
import AvailableDate from '@/app/models/AvailableDate';
import SystemSettings from '@/app/models/SystemSettings';

// Function to generate a unique reference for Paystack
function generateReference() {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000000);
  return `HAIRSLOT_${timestamp}_${random}`;
}

export async function POST(request: Request) {
  try {
    // Get payment details from request
    const { 
      email, 
      amount, 
      name, 
      phone,
      serviceId,
      metadata 
    } = await request.json();
    
    // Validate required fields
    if (!email || !amount || !name || !phone || !serviceId || !metadata || !metadata.date) {
      return NextResponse.json(
        { error: 'Missing required fields', details: 'Please provide all required information.' },
        { status: 400 }
      );
    }
    
    await connectDB();
    
    // Generate a unique reference for this transaction
    const reference = generateReference();
    
    // Get config settings from environment variables
    const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY;
    
    if (!paystackSecretKey) {
      return NextResponse.json(
        { error: 'Payment service is not properly configured' },
        { status: 500 }
      );
    }
    
    // Verify service and date are valid
    try {
      let service = await HairStyle.findOne({ value: serviceId });
      if (!service) {
        service = await HairStyle.findOne({ name: serviceId });
      }
      if (!service && typeof serviceId === 'string' && /^[0-9a-fA-F]{24}$/.test(serviceId)) {
        service = await HairStyle.findById(serviceId);
      }
      if (!service) {
        return NextResponse.json(
          { error: 'Invalid service selected' },
          { status: 400 }
        );
      }

      const serviceName = typeof (service as { name?: string }).name === 'string'
        ? (service as { name: string }).name
        : String(serviceId);

      // Check if date is available
      const selectedDate = new Date(metadata.date);
      const dateRecord = await AvailableDate.findOne({
        date: {
          $gte: new Date(new Date(selectedDate).setHours(0, 0, 0, 0)),
          $lte: new Date(new Date(selectedDate).setHours(23, 59, 59, 999))
        }
      });

      if (!dateRecord) {
        return NextResponse.json(
          { error: 'Selected date is not available' },
          { status: 400 }
        );
      }

      if (dateRecord.currentAppointments >= dateRecord.maxAppointments) {
        return NextResponse.json(
          { error: 'Selected date is fully booked' },
          { status: 400 }
        );
      }

      // If a specific time slot is selected, check it's not already booked
      if (metadata?.time) {
        const existingAtTime = await AppointmentModel.countDocuments({
          date: {
            $gte: new Date(new Date(selectedDate).setHours(0, 0, 0, 0)),
            $lte: new Date(new Date(selectedDate).setHours(23, 59, 59, 999)),
          },
          time: metadata.time,
          status: { $ne: 'cancelled' },
        });
        if (existingAtTime > 0) {
          return NextResponse.json(
            { error: 'This time slot has already been booked' },
            { status: 400 }
          );
        }
      }

      // Total: from metadata (new flow) or amount (legacy). Backwards compatible.
      const totalAmount = metadata?.totalAmount != null ? Number(metadata.totalAmount) : amount;

      // Single-form bookings pay the fixed admin-set deposit. Read it from the DB so the
      // client can't change the amount charged. (/book flow sends depositPercentage instead.)
      let chargeAmount = Number(amount);
      if (metadata?.depositPercentage == null) {
        const settings = await (SystemSettings as unknown as { getCurrentSettings(): Promise<{ defaultPrice?: number }> }).getCurrentSettings();
        if (typeof settings?.defaultPrice === 'number' && settings.defaultPrice > 0) {
          chargeAmount = settings.defaultPrice;
        }
      }

      const appointmentData: Record<string, unknown> = {
        name: name,
        phone: phone,
        snapchat: metadata?.snapchat || '',
        whatsapp: metadata?.whatsapp,
        service: serviceName,
        serviceCategory: metadata?.serviceCategory ?? (service as { category?: string }).category,
        date: new Date(metadata.date),
        preferredLength: metadata?.preferredLength ?? 'shoulder',
        hairColor: metadata?.hairColor || 'black',
        totalAmount,
        amountPaid: 0,
        paymentStatus: 'unpaid',
        status: 'pending',
        paystackReference: reference,
      };
      if (metadata?.time != null) appointmentData.time = metadata.time;
      if (Array.isArray(metadata?.addOns) && metadata.addOns.length > 0) appointmentData.addOns = metadata.addOns;
      if (metadata?.selectedVariation != null) appointmentData.selectedVariation = metadata.selectedVariation;
      if (metadata?.depositPercentage != null) appointmentData.depositPercentage = metadata.depositPercentage;
      if (metadata?.inspoImageUrl) appointmentData.inspoImageUrl = metadata.inspoImageUrl;
      if (metadata?.inspoPublicId) appointmentData.inspoPublicId = metadata.inspoPublicId;
      
      console.log('Creating pending appointment with data:', JSON.stringify(appointmentData));
      
      // Create the appointment document
      const appointment = new AppointmentModel(appointmentData);
      
      try {
        // Save the appointment to the database
        await appointment.save();
        console.log('Appointment created successfully with ID:', appointment._id);
      } catch (saveError) {
        console.error('Error saving appointment:', saveError);
        return NextResponse.json(
          { error: 'Failed to create pending appointment', details: (saveError instanceof Error) ? saveError.message : String(saveError) },
          { status: 500 }
        );
      }
      
      // Initialize payment with Paystack
      const response = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${paystackSecretKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email,
          amount: Math.round(chargeAmount * 100), // Convert to pesewas (smallest currency unit)
          reference,
          callback_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/payment-success?reference=${reference}`,
          metadata: {
            name,
            phone,
            service_id: serviceId,
            ...metadata
          }
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Paystack initialization error:', errorData);
        
        // Delete the pending appointment if payment initialization fails
        await AppointmentModel.findOneAndDelete({ paystackReference: reference });
        
        return NextResponse.json(
          { error: 'Payment initialization failed', details: errorData.message || 'Error communicating with payment provider' },
          { status: 500 }
        );
      }
      
      // Get and return Paystack response
      const data = await response.json();
      return NextResponse.json(data);
      
    } catch (error) {
      console.error('Service/date verification error:', error);
      return NextResponse.json(
        { error: 'Failed to verify service or date', details: (error instanceof Error) ? error.message : String(error) },
        { status: 500 }
      );
    }
    
  } catch (error) {
    console.error('Payment initialization error:', error);
    return NextResponse.json(
      { error: 'Payment initialization failed', details: (error instanceof Error) ? error.message : String(error) },
      { status: 500 }
    );
  }
} 