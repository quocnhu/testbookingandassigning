"use client";

import { useState, useEffect } from "react";
import { Button } from "antd";
import { getBookings, saveBookings } from "@/data/mockBookings";
import { Booking } from "@/types/booking";
import BookingTable from "@/components/testbooking/BookingTable";
import AssignTable from "@/components/testbooking/AssigningTable";

export default function Page() {
  const [tab, setTab] = useState<"booking" | "assign">("booking");
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    setBookings(getBookings());
  }, []);

  const handleBookingsChange = (updated: Booking[]) => {
    setBookings(updated);
    saveBookings(updated);
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 16 }}>
        <Button
          onClick={() => setTab("booking")}
          type={tab === "booking" ? "primary" : "default"}
        >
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

      {tab === "assign" && (
        <AssignTable
          bookings={bookings}
          onBookingsChange={handleBookingsChange}
        />
      )}
    </div>
  );
}