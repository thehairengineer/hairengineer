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
    
    if (body.wigClass?.wigMakingOnly) {
      if (body.wigClass.wigMakingOnly.depositAmount > body.wigClass.wigMakingOnly.totalFee) {
        return NextResponse.json(
          { error: 'Wig making only deposit amount cannot exceed total fee' },
          { status: 400 }
        );
      }
    }

    // Drop class dates that have already passed instead of rejecting the whole save.
    // Old dates left in the list used to block every price update.
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const keepUpcoming = (dates: unknown) =>
      Array.isArray(dates) ? dates.filter((d) => new Date(d as string) >= startOfToday) : dates;
    if (body.braidingClass?.availableDates) {
      body.braidingClass.availableDates = keepUpcoming(body.braidingClass.availableDates);
    }
    if (body.wigClass?.availableDates) {
      body.wigClass.availableDates = keepUpcoming(body.wigClass.availableDates);
    }

    // Never let the client overwrite internal fields
    delete body._id;
    delete body.__v;
    delete body.createdAt;
    delete body.updatedAt;
    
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

