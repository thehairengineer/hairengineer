import { NextResponse } from 'next/server';
import connectDB from '@/app/lib/mongodb';
import Appointment from '@/app/models/Appointment';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get('date'); // YYYY-MM-DD

    if (!dateParam) {
      return NextResponse.json(
        { error: 'Date parameter is required. Use ?date=YYYY-MM-DD' },
        { status: 400 }
      );
    }

    const [year, month, day] = dateParam.split('-').map(Number);
    if (!year || !month || !day) {
      return NextResponse.json(
        { error: 'Invalid date format. Use YYYY-MM-DD' },
        { status: 400 }
      );
    }

    const startOfDay = new Date(year, month - 1, day, 0, 0, 0, 0);
    const endOfDay = new Date(year, month - 1, day, 23, 59, 59, 999);

    await connectDB();

    const appointments = await Appointment.find({
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $ne: 'cancelled' },
      time: { $exists: true, $nin: [null, ''] },
    })
      .select('time')
      .lean();

    // Extract unique, non-empty time strings without using Set iteration (for ES5 target)
    const times = (appointments as Array<{ time: string | null | undefined }>)
      .map((a) => a.time || '')
      .filter((t) => t);

    const bookedSlots: string[] = [];
    for (let i = 0; i < times.length; i++) {
      const t = times[i];
      if (bookedSlots.indexOf(t) === -1) {
        bookedSlots.push(t);
      }
    }

    return NextResponse.json({ bookedSlots });
  } catch (error) {
    console.error('Error fetching booked slots:', error);
    return NextResponse.json(
      { error: 'Failed to fetch booked slots' },
      { status: 500 }
    );
  }
}
