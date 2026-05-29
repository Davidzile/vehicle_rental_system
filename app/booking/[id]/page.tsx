import React from "react";
import { fetchBookingByIdAction } from "@/app/actions/bookings";
import NavBar from "@/components/NavBar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Tractor } from "lucide-react";
import Link from "next/link";

type Props = { params: { id: string } };

export default async function Page({ params }: Props) {
  const id = Number(params.id);
  const booking = await fetchBookingByIdAction(id);

  if (!booking) {
    return (
      <div>
        <NavBar />
        <div className="min-h-screen flex items-center justify-center">Booking not found.</div>
      </div>
    );
  }

  return (
    <div>
      <NavBar />
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 p-8">
        <div className="max-w-4xl mx-auto">
          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-orange-50 rounded flex items-center justify-center">
                <Tractor size={26} className="text-orange-600" />
              </div>
              <div>
                <h1 className="text-2xl font-black">Booking {booking.bookingRef}</h1>
                <Badge className="mt-2">{booking.status}</Badge>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm font-bold text-slate-500">Asset</p>
                <p className="font-black text-xl">{booking.asset?.name ?? booking.assetId}</p>
                <p className="text-sm text-slate-400">{booking.asset?.category}</p>
              </div>

              <div>
                <p className="text-sm font-bold text-slate-500">Schedule</p>
                <div className="text-sm text-slate-700">
                  <Calendar size={14} className="inline mr-2" /> {String(booking.startDate)} - {String(booking.endDate)}
                </div>
                <div className="mt-2 text-sm text-slate-700"><MapPin size={14} className="inline mr-2" /> Delivery: Site Alpha</div>
              </div>
            </div>

            <div className="mt-6">
              <Link href="/booking" className="text-orange-600 font-bold">Back to bookings</Link>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
