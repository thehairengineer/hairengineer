import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/app/lib/mongodb';
import AcademyClassSettings from '@/app/models/AcademyClassSettings';

export async function GET() {
  try {
    await connectDB();
    
    // Get the first settings document or create one with defaults if none exists
    let settings = await AcademyClassSettings.findOne({});
    
    if (!settings) {
      // Create new settings with defaults
      settings = new AcademyClassSettings({});
      await settings.save();
    }
    
    return NextResponse.json(settings);
  } catch (error) {
    console.error('Error fetching academy class settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const body = await request.json();
    
    // Validate that deposit amounts don't exceed total fees
    if (body.braidingClass) {
      if (body.braidingClass.depositAmount > body.braidingClass.totalFee) {
        return NextResponse.json(
          { error: 'Braiding class deposit amount cannot exceed total fee' },
          { status: 400 }
        );
      }
    }
    
    if (body.wigClass?.fullPackage) {
      if (body.wigClass.fullPackage.depositAmount > body.wigClass.fullPackage.totalFee) {
        return NextResponse.json(
          { error: 'Wig class full package deposit amount cannot exceed total fee' },
          { status: 400 }
        );
      }
    }
    
    if (body.wigClass?.installationOnly) {
      if (body.wigClass.installationOnly.depositAmount > body.wigClass.installationOnly.totalFee) {
        return NextResponse.json(
          { error: 'Wig class installation only deposit amount cannot exceed total fee' },
          { status: 400 }
        );
      }
    }
    
    // Validate available dates are in the future
    const now = new Date();
    if (body.braidingClass?.availableDates) {
      for (const date of body.braidingClass.availableDates) {
        if (new Date(date) <= now) {
          return NextResponse.json(
            { error: 'Braiding class available dates must be in the future' },
            { status: 400 }
          );
        }
      }
    }
    
    if (body.wigClass?.availableDates) {
      for (const date of body.wigClass.availableDates) {
        if (new Date(date) <= now) {
          return NextResponse.json(
            { error: 'Wig class available dates must be in the future' },
            { status: 400 }
          );
        }
      }
    }
    
    // Find existing settings or create new ones
    let settings = await AcademyClassSettings.findOne({});
    
    if (settings) {
      // Update existing settings
      Object.assign(settings, body);
      await settings.save();
    } else {
      // Create new settings
      settings = new AcademyClassSettings(body);
      await settings.save();
    }
    
    return NextResponse.json(settings);
  } catch (error) {
    console.error('Error updating academy class settings:', error);
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    );
  }
}

