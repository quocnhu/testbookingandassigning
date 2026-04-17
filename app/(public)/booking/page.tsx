"use client";

import { useState } from "react";
import { Button } from "antd";
import { bookings } from "@/data/mockBookings";
import BookingTable from "@/components/booking/BookingTable";
import AssignTable from "@/components/booking/AssigningTable";

export default function Page() {
  const [tab, setTab] = useState<"booking" | "assign">("booking");

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 16 }}>
        <Button onClick={() => setTab("booking")} type={tab === "booking" ? "primary" : "default"}>
          Booking
        </Button>

        <Button
          onClick={() => setTab("assign")}
          type={tab === "assign" ? "primary" : "default"}
          style={{ marginLeft: 8 }}
        >
          Assigning
        </Button>
      </div>

      {tab === "booking" && <BookingTable bookings={bookings} />}
      {tab === "assign" && <AssignTable bookings={bookings} />}
    </div>
  );
}