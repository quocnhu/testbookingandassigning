"use client";

import { Card, Tag, Select, Button } from "antd";
import { useState } from "react";
import { Booking } from "@/types/booking";

type Bus = {
  id: string;
  tourName: string;
  bookings: Booking[];
  totalPax: number;
};

const guides = ["Guide A", "Guide B", "Guide C"];

function assignBuses(bookings: Booking[]): Bus[] {
  const result: Bus[] = [];
  const map: Record<string, Booking[]> = {};

  bookings.forEach((b) => {
    if (!map[b.tourName]) map[b.tourName] = [];
    map[b.tourName].push(b);
  });

  let busIndex = 1;

  for (const tourName in map) {
    const list = map[tourName];
    let current: Bus | null = null;

    for (const b of list) {
      if (!current || current.totalPax + b.pax > 10) {
        current = {
          id: `Bus ${busIndex++}`,
          tourName,
          bookings: [],
          totalPax: 0,
        };
        result.push(current);
      }

      current.bookings.push(b);
      current.totalPax += b.pax;
    }
  }

  return result;
}

function getColor(tour: string) {
  if (tour === "Cu Chi Tunnel") return "blue";
  if (tour === "Mekong Delta") return "green";
  return "default";
}

export default function AssignTable({
  bookings,
}: {
  bookings: Booking[];
}) {
  // ✅ keep local state
  const [data, setData] = useState<Booking[]>(bookings);

  // ✅ only pending bookings are used for assigning
  const pending = data.filter((b) => b.status === "pending");

  const buses = assignBuses(pending);

  // ✅ store selected guide per bus
  const [selectedGuide, setSelectedGuide] = useState<Record<string, string>>({});

  const handleAssign = (bus: Bus) => {
    const guide = selectedGuide[bus.id];
    if (!guide) return;

    setData((prev) =>
      prev.map((b) =>
        bus.bookings.some((bb) => bb.id === b.id)
          ? {
              ...b,
              status: "assigned",
              guide,
              bus: bus.id,
            }
          : b
      )
    );
  };

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>Assigning</h2>

      {buses.map((bus) => (
        <Card
          key={bus.id}
          style={{ marginBottom: 16 }}
          title={`🚐 ${bus.id} | ${bus.tourName} | ${bus.totalPax} pax`}
          extra={
            <div style={{ display: "flex", gap: 8 }}>
              <Select
                placeholder="Select guide"
                style={{ width: 140 }}
                onChange={(value) =>
                  setSelectedGuide((prev) => ({
                    ...prev,
                    [bus.id]: value,
                  }))
                }
                options={guides.map((g) => ({ label: g, value: g }))}
              />

              <Button
                type="primary"
                onClick={() => handleAssign(bus)}
              >
                Assign
              </Button>
            </div>
          }
        >
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {bus.bookings.map((b) => (
              <Tag
                key={b.id}
                color={getColor(b.tourName)}
                style={{ padding: "6px 10px" }}
              >
                <div style={{ fontWeight: 500 }}>{b.customerName}</div>
                <div style={{ fontSize: 11 }}>
                  {b.pax} pax • 📱 {b.phone}
                </div>
              </Tag>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}
// "use client";

// import { Card, Tag } from "antd";
// import { Booking } from "../types/booking";

// type Bus = {
//   id: string;
//   tourName: string;
//   bookings: Booking[];
//   totalPax: number;
// };

// function assignBuses(bookings: Booking[]): Bus[] {
//   const result: Bus[] = [];

//   const map: Record<string, Booking[]> = {};

//   bookings.forEach((b) => {
//     if (!map[b.tourName]) map[b.tourName] = [];
//     map[b.tourName].push(b);
//   });

//   let busIndex = 1;

//   for (const tourName in map) {
//     const list = map[tourName];
//     let current: Bus | null = null;

//     for (const b of list) {
//       if (!current || current.totalPax + b.pax > 10) {
//         current = {
//           id: `Bus ${busIndex++}`,
//           tourName,
//           bookings: [],
//           totalPax: 0,
//         };
//         result.push(current);
//       }

//       current.bookings.push(b);
//       current.totalPax += b.pax;
//     }
//   }

//   return result;
// }

// function getColor(tour: string) {
//   if (tour === "Cu Chi Tunnel") return "blue";
//   if (tour === "Mekong Delta") return "green";
//   return "default";
// }

// export default function AssignTable({ bookings }: { bookings: Booking[] }) {
//   const buses = assignBuses(bookings);

//   return (
//     <div>
//       <h2 style={{ marginBottom: 16 }}>Assigning</h2>

//       {buses.map((bus) => (
//         <Card
//           key={bus.id}
//           style={{ marginBottom: 16 }}
//           title={`🚐 ${bus.id} | ${bus.tourName} | ${bus.totalPax} pax`}
//         >
//           <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
//             {bus.bookings.map((b) => (
//               <Tag
//                 key={b.id}
//                 color={getColor(b.tourName)}
//                 style={{ padding: "6px 10px" }}
//               >
//                 <div style={{ fontWeight: 500 }}>{b.customerName}</div>
//                 <div style={{ fontSize: 11 }}>
//                   {b.pax} pax • 📱 {b.phone}
//                 </div>
//               </Tag>
//             ))}
//           </div>
//         </Card>
//       ))}
//     </div>
//   );
// }