"use client";

import { Table, Tag, DatePicker, Button, Space, Card, Row, Col, Typography, Descriptions } from "antd";
import type { ColumnsType, TablePaginationConfig, FilterValue } from "antd/es/table/interface";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { Booking } from "@/types/booking";
import {
  EnvironmentOutlined,
  GlobalOutlined,
  PhoneOutlined,
  UserOutlined,
  CalendarOutlined,
  TeamOutlined,
  DollarOutlined,
  CreditCardOutlined,
  LaptopOutlined,
} from "@ant-design/icons";

const { Text } = Typography;

export default function BookingTable({ bookings }: { bookings: Booking[] }) {
  const [pagination, setPagination] = useState<TablePaginationConfig>({
    current: 1,
    pageSize: 8,
  });
  const [typeFilters, setTypeFilters] = useState<FilterValue | null>(null);
  const [dateFilter, setDateFilter] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    const id = "booking-table-styles";
    if (!document.getElementById(id)) {
      const style = document.createElement("style");
      style.id = id;
      style.textContent = `
        .booking-row--group td { background-color: #e6f7ff; }
        .booking-row--private td { background-color: #f9f0ff; }
        .booking-row:hover td { background-color: #e8e8e8 !important; }
      `;
      document.head.appendChild(style);
    }
  }, []);

  const filtered = bookings.filter((b) => {
    if (typeFilters && typeFilters.length > 0 && !typeFilters.includes(b.type)) return false;
    if (dateFilter && b.startDate !== dateFilter) return false;
    return true;
  });

  const allDates = [...new Set(bookings.map((b) => b.startDate))].sort();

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
    {
      title: "Tour",
      dataIndex: "type",
      filters: [
        { text: "GROUP", value: "group" },
        { text: "PRIVATE", value: "private" },
      ],
      filteredValue: typeFilters,
      onFilter: (value, record) => record.type === value,
      render: (_, record) => (
        <div>
          <div>{record.tourName}</div>
          <Tag style={{ fontSize: 10, marginTop: 2 }}>{record.type.toUpperCase()}</Tag>
        </div>
      ),
    },
    {
      title: "Tourist",
      render: (_, record) => (
        <div>
          <div>{record.customerName}</div>
          <div style={{ fontSize: 12, color: "#888" }}>{record.phone}</div>
        </div>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          pending: "gold",
          assigned: "green",
          cancelled: "red",
        };
        return <Tag color={colorMap[status]}>{status.toUpperCase()}</Tag>;
      },
    },
    {
      title: "Pax",
      dataIndex: "pax",
      width: 70,
    },
    {
      title: "Price",
      dataIndex: "price",
      sorter: (a, b) => (a.price || 0) - (b.price || 0),
      render: (price: number | undefined) => (
        <span style={{ fontSize: 12, color: "#52c41a", fontWeight: 500 }}>
          <DollarOutlined style={{ marginRight: 4 }} />
          {price ? price.toLocaleString("vi-VN") + " ₫" : "—"}
        </span>
      ),
      width: 120,
    },
    {
      title: "Payment",
      dataIndex: "paymentMethod",
      filters: [
        { text: "Cash", value: "cash" },
        { text: "Card", value: "card" },
        { text: "Bank Transfer", value: "bank_transfer" },
        { text: "PayPal", value: "paypal" },
      ],
      onFilter: (value, record) => record.paymentMethod === value,
      render: (method: string | undefined) => {
        const methodLabels: Record<string, string> = {
          cash: "Cash",
          card: "Card",
          bank_transfer: "Bank Transfer",
          paypal: "PayPal",
        };
        const methodColors: Record<string, string> = {
          cash: "green",
          card: "blue",
          bank_transfer: "orange",
          paypal: "cyan",
        };
        return (
          <Tag color={method ? methodColors[method] : "default"}>
            <CreditCardOutlined style={{ marginRight: 4 }} />
            {method ? methodLabels[method] : "—"}
          </Tag>
        );
      },
      width: 140,
    },
    {
      title: "Source",
      dataIndex: "bookingType",
      filters: [
        { text: "TripAdvisor", value: "tripadvisor" },
        { text: "Website", value: "website" },
        { text: "Direct", value: "direct" },
        { text: "Referral", value: "referral" },
      ],
      onFilter: (value, record) => record.bookingType === value,
      render: (type: string | undefined) => {
        const typeLabels: Record<string, string> = {
          tripadvisor: "TripAdvisor",
          website: "Website",
          direct: "Direct",
          referral: "Referral",
        };
        const typeColors: Record<string, string> = {
          tripadvisor: "green",
          website: "blue",
          direct: "purple",
          referral: "orange",
        };
        const typeIcons: Record<string, string> = {
          tripadvisor: "⭐",
          website: "🌐",
          direct: "🤝",
          referral: "👥",
        };
        return (
          <Tag color={type ? typeColors[type] : "default"}>
            <LaptopOutlined style={{ marginRight: 4 }} />
            {type ? typeLabels[type] : "—"}
          </Tag>
        );
      },
      width: 130,
    },
    {
      title: "Address",
      dataIndex: "address",
      render: (address: string | undefined) => (
        <span style={{ fontSize: 12, color: address ? "#000" : "#bbb" }}>
          <EnvironmentOutlined style={{ marginRight: 4, color: "#ff4d4f" }} />
          {address || "—"}
        </span>
      ),
      width: 220,
    },
    {
      title: "Coordinates",
      dataIndex: "coordinate",
      render: (coordinate: { lat: number; lng: number } | null) => (
        <span style={{ fontSize: 11, fontFamily: "monospace" }}>
          <GlobalOutlined style={{ marginRight: 4, color: "#1677ff" }} />
          {coordinate ? `${coordinate.lat.toFixed(4)}, ${coordinate.lng.toFixed(4)}` : "—"}
        </span>
      ),
      width: 180,
    },
    {
      title: "Start Date",
      dataIndex: "startDate",
      sorter: (a, b) => a.startDate.localeCompare(b.startDate),
      render: (date: string) => <span style={{ fontSize: 12 }}><CalendarOutlined style={{ marginRight: 4, color: "#52c41a" }} />{date}</span>,
    },
    {
      title: "End Date",
      dataIndex: "endDate",
      sorter: (a, b) => a.endDate.localeCompare(b.endDate),
      render: (date: string) => <span style={{ fontSize: 12 }}><CalendarOutlined style={{ marginRight: 4, color: "#fa8c16" }} />{date}</span>,
    },
    {
      title: "Guide",
      dataIndex: "guide",
      render: (guide: string | null) => (
        <span style={{ color: guide ? "#000" : "#bbb" }}><UserOutlined /> {guide || "—"}</span>
      ),
    },
    {
      title: "Bus",
      dataIndex: "bus",
      render: (bus: string | null) => (
        <span style={{ color: bus ? "#000" : "#bbb" }}><TeamOutlined /> {bus || "—"}</span>
      ),
    },
  ];

  // Mobile card view
  const renderMobileCard = (booking: Booking, index: number) => (
    <Card
      key={booking.id}
      size="small"
      style={{
        marginBottom: 12,
        borderLeft: `4px solid ${booking.type === "group" ? "#1677ff" : "#722ed1"}`,
      }}
    >
      <div style={{ marginBottom: 8 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <Text strong style={{ fontSize: 14 }}>#{index + 1} {booking.customerName}</Text>
          <Tag color={booking.type === "group" ? "blue" : "purple"}>{booking.type.toUpperCase()}</Tag>
        </div>
        <Tag color={
          booking.status === "pending" ? "gold" :
          booking.status === "assigned" ? "green" : "red"
        } style={{ marginBottom: 4 }}>{booking.status.toUpperCase()}</Tag>
      </div>
      
      <Descriptions size="small" column={1} bordered={false}>
        <Descriptions.Item label={<><EnvironmentOutlined /> Tour</>}>
          {booking.tourName}
        </Descriptions.Item>
        <Descriptions.Item label={<><PhoneOutlined /> Phone</>}>
          {booking.phone}
        </Descriptions.Item>
        <Descriptions.Item label={<><TeamOutlined /> Pax</>}>
          {booking.pax}
        </Descriptions.Item>
        <Descriptions.Item label={<><DollarOutlined /> Price</>}>
          <Text style={{ color: "#52c41a", fontWeight: 500 }}>
            {booking.price ? booking.price.toLocaleString("vi-VN") + " ₫" : "—"}
          </Text>
        </Descriptions.Item>
        <Descriptions.Item label={<><CreditCardOutlined /> Payment</>}>
          {booking.paymentMethod ? (
            <Tag color={
              booking.paymentMethod === "cash" ? "green" :
              booking.paymentMethod === "card" ? "blue" :
              booking.paymentMethod === "bank_transfer" ? "orange" : "cyan"
            }>
              {booking.paymentMethod === "bank_transfer" ? "Bank Transfer" :
               booking.paymentMethod.charAt(0).toUpperCase() + booking.paymentMethod.slice(1)}
            </Tag>
          ) : "—"}
        </Descriptions.Item>
        <Descriptions.Item label={<><LaptopOutlined /> Source</>}>
          {booking.bookingType ? (
            <Tag color={
              booking.bookingType === "tripadvisor" ? "green" :
              booking.bookingType === "website" ? "blue" :
              booking.bookingType === "direct" ? "purple" : "orange"
            }>
              {booking.bookingType === "tripadvisor" ? "TripAdvisor" :
               booking.bookingType.charAt(0).toUpperCase() + booking.bookingType.slice(1)}
            </Tag>
          ) : "—"}
        </Descriptions.Item>
        <Descriptions.Item label={<><CalendarOutlined /> Start</>}>
          {booking.startDate}
        </Descriptions.Item>
        <Descriptions.Item label={<><CalendarOutlined /> End</>}>
          {booking.endDate}
        </Descriptions.Item>
        <Descriptions.Item label={<><EnvironmentOutlined /> Address</>}>
          <Text style={{ fontSize: 12 }}>{booking.address || "—"}</Text>
        </Descriptions.Item>
        <Descriptions.Item label={<><GlobalOutlined /> Coordinates</>}>
          <Text style={{ fontSize: 11, fontFamily: "monospace" }}>
            {booking.coordinate ? `${booking.coordinate.lat.toFixed(4)}, ${booking.coordinate.lng.toFixed(4)}` : "—"}
          </Text>
        </Descriptions.Item>
        <Descriptions.Item label={<><UserOutlined /> Guide</>}>
          {booking.guide || "—"}
        </Descriptions.Item>
        <Descriptions.Item label={<><TeamOutlined /> Bus</>}>
          {booking.bus || "—"}
        </Descriptions.Item>
      </Descriptions>
    </Card>
  );

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
        <h2 style={{ margin: 0, fontSize: isMobile ? 16 : 20 }}>Booking Table ({filtered.length} bookings)</h2>
        <Space wrap>
          <span style={{ fontSize: 13, color: "#888" }}>Filter by date:</span>
          <DatePicker
            value={dateFilter ? dayjs(dateFilter) : null}
            onChange={(val) => setDateFilter(val ? val.format("YYYY-MM-DD") : null)}
            disabledDate={(current) => {
              return current && !allDates.includes(current.format("YYYY-MM-DD"));
            }}
            placeholder="Select date"
            size="small"
          />
          {dateFilter && (
            <Button size="small" onClick={() => setDateFilter(null)}>
              Clear
            </Button>
          )}
        </Space>
      </div>

      {isMobile ? (
        // Mobile card view
        <div>
          {filtered.map((booking, index) => {
            const currentPage = pagination.current || 1;
            const pageSize = pagination.pageSize || 8;
            const globalIndex = (currentPage - 1) * pageSize + index;
            return renderMobileCard(booking, globalIndex);
          })}
          <div style={{ textAlign: "center", marginTop: 16 }}>
            <Button
              onClick={() => {
                const newPagination = {
                  ...pagination,
                  current: (pagination.current || 1) - 1,
                };
                if (newPagination.current! < 1) newPagination.current = 1;
                setPagination(newPagination);
              }}
              disabled={(pagination.current || 1) <= 1}
              style={{ marginRight: 8 }}
            >
              Previous
            </Button>
            <Button
              onClick={() => {
                setPagination({
                  ...pagination,
                  current: (pagination.current || 1) + 1,
                });
              }}
              disabled={filtered.length < (pagination.current || 1) * (pagination.pageSize || 8)}
            >
              Next
            </Button>
          </div>
        </div>
      ) : (
        // Desktop table view
        <Table
          rowKey="id"
          columns={columns}
          dataSource={filtered}
          pagination={pagination}
          onChange={(newPagination, filters, sorter) => {
            setPagination(newPagination);
            setTypeFilters(filters.type);
          }}
          rowClassName={(record) => `booking-row booking-row--${record.type}`}
          bordered
          styles={{
            header: { fontWeight: 600 },
          }}
        />
      )}
    </div>
  );
}
