"use client";

import { Table, Tag } from "antd";
import type { ColumnsType, TablePaginationConfig } from "antd/es/table";
import { useState } from "react";
import { Booking } from "@/types/booking";

export default function BookingTable({ bookings }: { bookings: Booking[] }) {
  const [pagination, setPagination] = useState<TablePaginationConfig>({
    current: 1,
    pageSize: 8,
  });

  const columns: ColumnsType<Booking> = [
    {
      title: "#",
      render: (_, __, index) => {
        const current = pagination.current || 1;
        const pageSize = pagination.pageSize || 8;
        return (current - 1) * pageSize + index + 1;
      },
      width: 50,
    },

    // ✅ Tour + Type combined
    {
      title: "Tour",
      render: (_, record) => (
        <div>
          <div>{record.tourName}</div>
          <div style={{ fontSize: 12, color: "#888" }}>
            {record.type.toUpperCase()}
          </div>
        </div>
      ),
    },

    // ✅ Tourist
    {
      title: "Tourist",
      render: (_, record) => (
        <div>
          <div>{record.customerName}</div>
          <div style={{ fontSize: 12, color: "#888" }}>
            📱 {record.phone}
          </div>
        </div>
      ),
    },

    // ✅ Status with Ant Tag (clean UI)
    {
      title: "Status",
      dataIndex: "status",
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          pending: "gold",
          confirmed: "green",
          cancelled: "red",
        };

        return (
          <Tag color={colorMap[status]}>
            {status.toUpperCase()}
          </Tag>
        );
      },
    },

    // ✅ Coordinate
    {
      title: "Coordinate",
      render: (_, record) => (
        <span style={{ fontSize: 12 }}>
          {record.coordinate.lat.toFixed(2)},{" "}
          {record.coordinate.lng.toFixed(2)}
        </span>
      ),
    },

    // ✅ Pax
    {
      title: "Pax",
      dataIndex: "pax",
      width: 80,
    },

    // ✅ Date
    {
      title: "Date",
      render: (_, record) => (
        <span style={{ fontSize: 12 }}>
          {record.startDate} → {record.endDate}
        </span>
      ),
    },

    // Placeholder columns
    {
      title: "Guide",
      render: () => <span style={{ color: "#bbb" }}>—</span>,
    },
    {
      title: "Bus",
      render: () => <span style={{ color: "#bbb" }}>—</span>,
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>Booking Table</h2>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={bookings}
        pagination={pagination}
        onChange={(newPagination) => setPagination(newPagination)}
        bordered
      />
    </div>
  );
}