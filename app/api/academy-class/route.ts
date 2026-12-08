import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/app/lib/mongodb';
import AcademyClassRegistration from '@/app/models/AcademyClassRegistration';
import AcademyClassSettings from '@/app/models/AcademyClassSettings';

// Cache for frequently accessed data
let cache: { data: any; timestamp: number } | null = null;
const CACHE_TTL = 60 * 1000; // 1 minute

// Helper function to check if cache is valid
const isCacheValid = () => {
  return cache && (Date.now() - cache.timestamp) < CACHE_TTL;
};

// Helper function to invalidate cache
const invalidateCache = () => {
  cache = null;
};

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (id) {
      // Get single registration
      const registration = await AcademyClassRegistration.findById(id);
      if (!registration) {
        return NextResponse.json(
          { error: 'Registration not found' },
          { status: 404 }
        );
      }
      return NextResponse.json(registration);
    }
    
    // Check cache first
    if (isCacheValid()) {
      return NextResponse.json(cache!.data);
    }
    
    // Get all registrations, sorted by creation date (newest first)
    const registrations = await AcademyClassRegistration.find({})
      .sort({ createdAt: -1 })
      .lean();
    
    // Update cache
    cache = {
      data: registrations,
      timestamp: Date.now()
    };
    
    return NextResponse.json(registrations);
  } catch (error) {
    console.error('Error fetching academy class registrations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch registrations' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const body = await request.json();
    
    // Validate required fields
    const requiredFields = [
      'firstName', 'lastName', 'dateOfBirth', 'gender', 'phoneNumber', 'email',
      'address', 'classDate', 'skillLevel', 'timeSlot', 'classType',
      'emergencyContact', 'referralSource', 'paymentMethod', 'termsAccepted'
    ];
    
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `${field} is required` },
          { status: 400 }
        );
      }
    }
    
    // Validate terms acceptance
    if (!body.termsAccepted) {
      return NextResponse.json(
        { error: 'Terms and conditions must be accepted' },
        { status: 400 }
      );
    }
    
    // Validate address structure
    if (!body.address.street) {
      return NextResponse.json(
        { error: 'Street address is required' },
        { status: 400 }
      );
    }
    
    // Validate emergency contact structure
    if (!body.emergencyContact.name || !body.emergencyContact.phoneNumber || !body.emergencyContact.relationship) {
      return NextResponse.json(
        { error: 'Complete emergency contact information is required' },
        { status: 400 }
      );
    }
    
    // Validate conditional fields
    if (body.emergencyContact.relationship === 'Other' && !body.emergencyContact.relationshipOther) {
      return NextResponse.json(
        { error: 'Please specify the relationship with emergency contact' },
        { status: 400 }
      );
    }
    
    if (body.referralSource === 'Other' && !body.referralSourceOther) {
      return NextResponse.json(
        { error: 'Please specify the referral source' },
        { status: 400 }
      );
    }
    
    if (body.paymentMethod === 'Other' && !body.paymentMethodOther) {
      return NextResponse.json(
        { error: 'Please specify the payment method' },
        { status: 400 }
      );
    }
    
    if (body.allergiesMedical.hasConditions && !body.allergiesMedical.details) {
      return NextResponse.json(
        { error: 'Please provide details about medical conditions' },
        { status: 400 }
      );
    }
    
    // Set fees from the admin's saved settings so the browser can't change them
    const settings = await AcademyClassSettings.findOne({}).lean() as any;
    if (settings) {
      if (body.classType === 'Braiding Class') {
        body.totalFee = settings.braidingClass?.totalFee ?? body.totalFee;
        body.depositAmount = settings.braidingClass?.depositAmount ?? body.depositAmount;
        delete body.wigPackage;
      } else {
        const pkgKey = ['fullPackage', 'installationOnly', 'wigMakingOnly'].includes(body.wigPackage)
          ? body.wigPackage
          : 'fullPackage';
        const pkg = settings.wigClass?.[pkgKey];
        body.wigPackage = pkgKey;
        if (pkg) {
          body.totalFee = pkg.totalFee ?? body.totalFee;
          body.depositAmount = pkg.depositAmount ?? body.depositAmount;
        }
      }
    }

    // Create new registration
    const registration = new AcademyClassRegistration(body);
    await registration.save();
    
    // Invalidate cache
    invalidateCache();
    
    return NextResponse.json(registration, { status: 201 });
  } catch (error) {
    console.error('Error creating academy class registration:', error);
    return NextResponse.json(
      { error: 'Failed to create registration' },
      { status: 500 }
    );
  }
}


