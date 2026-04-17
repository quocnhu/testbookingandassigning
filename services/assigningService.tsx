import { Booking } from "@/types/booking";

export interface AssignGroup {
  id: string;
  tourName: string;
  date: string;
  busNumber: number;
  totalPax: number;
  guide: string;
  bookings: Booking[];
}

const MAX_PAX = 10;

export function buildAssigningData(bookings: Booking[]): AssignGroup[] {
  const result: AssignGroup[] = [];

  let busCounter = 1;

  // 1. Group by tour + date
  const map = new Map<string, Booking[]>();

  bookings.forEach((b) => {
    const key = `${b.tourName}-${b.date}-${b.type}`;
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(b);
  });

  // 2. Process each group
  for (const [_, groupBookings] of map) {
    const isPrivate = groupBookings[0].type === "private";

    // ✅ PRIVATE TOUR
    if (isPrivate) {
      groupBookings.forEach((b) => {
        result.push({
          id: `bus-${busCounter}`,
          tourName: b.tourName,
          date: b.date,
          busNumber: busCounter++,
          totalPax: b.pax,
          guide: pickGuide(),
          bookings: [b],
        });
      });
      continue;
    }

    // ✅ GROUP TOUR (bin-packing)
    const buses: AssignGroup[] = [];

    groupBookings.forEach((booking) => {
      let placed = false;

      for (const bus of buses) {
        if (bus.totalPax + booking.pax <= MAX_PAX) {
          bus.bookings.push(booking);
          bus.totalPax += booking.pax;
          placed = true;
          break;
        }
      }

      if (!placed) {
        buses.push({
          id: `bus-${busCounter}`,
          tourName: booking.tourName,
          date: booking.date,
          busNumber: busCounter++,
          totalPax: booking.pax,
          guide: pickGuide(),
          bookings: [booking],
        });
      }
    });

    result.push(...buses);
  }

  return result;
}

// simple guide assignment
const guides = ["John", "Anna", "David", "Lisa"];

function pickGuide() {
  return guides[Math.floor(Math.random() * guides.length)];
}