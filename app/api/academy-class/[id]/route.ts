import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/app/lib/mongodb';
import AcademyClassRegistration from '@/app/models/AcademyClassRegistration';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    
    const registration = await AcademyClassRegistration.findById(params.id);
    if (!registration) {
      return NextResponse.json(
        { error: 'Registration not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(registration);
  } catch (error) {
    console.error('Error fetching academy class registration:', error);
    return NextResponse.json(
      { error: 'Failed to fetch registration' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    
    const body = await request.json();
    
    // Find the registration
    const existingRegistration = await AcademyClassRegistration.findById(params.id);
    if (!existingRegistration) {
      return NextResponse.json(
        { error: 'Registration not found' },
        { status: 404 }
      );
    }
    
    // Handle payment updates
    if (body.amount !== undefined || body.paymentMethod || body.note !== undefined) {
      // Initialize paymentHistory if it doesn't exist
      if (!existingRegistration.paymentHistory) {
        existingRegistration.set('paymentHistory', []);
      }
      
      const newPayment = {
        amount: body.amount || 0,
        method: body.paymentMethod || 'Cash',
        note: body.note || '',
        date: new Date().toISOString()
      };
      
      // If resetting payment, clear all payments
      if (body.resetPayment) {
        existingRegistration.amountPaid = 0;
        existingRegistration.set('paymentHistory', []);
        existingRegistration.paymentStatus = 'unpaid';
      } else {
        // Add new payment to history
        existingRegistration.paymentHistory.push(newPayment);
        
        // Update total amount paid
        existingRegistration.amountPaid += body.amount || 0;
        
        // Update payment status
        if (existingRegistration.amountPaid >= existingRegistration.totalFee) {
          existingRegistration.paymentStatus = 'full';
        } else if (existingRegistration.amountPaid > 0) {
          existingRegistration.paymentStatus = 'partial';
        } else {
          existingRegistration.paymentStatus = 'unpaid';
        }
      }
    }
    
    // Handle other field updates
    if (body.status) {
      existingRegistration.status = body.status;
    }
    
    // Save the updated registration
    const updatedRegistration = await existingRegistration.save();
    
    return NextResponse.json(updatedRegistration);
  } catch (error) {
    console.error('Error updating academy class registration:', error);
    return NextResponse.json(
      { error: 'Failed to update registration' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    
    const registration = await AcademyClassRegistration.findByIdAndDelete(params.id);
    
    if (!registration) {
      return NextResponse.json(
        { error: 'Registration not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ message: 'Registration deleted successfully' });
  } catch (error) {
    console.error('Error deleting academy class registration:', error);
    return NextResponse.json(
      { error: 'Failed to delete registration' },
      { status: 500 }
    );
  }
}
