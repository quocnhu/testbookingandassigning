"use client";

import { Row, Col, Typography, Space, Button } from "antd";
import { useState } from "react";
import { useRouter } from "next/navigation";
import TourCard from "@/components/common/TourCard";
import BookingModal from "@/components/common/BookingModal";

const { Title } = Typography;

const tours = Array.from({ length: 10 }).map((_, i) => ({
  id: i + 1,
  name: `Tour ${i + 1}`,
  duration: `${2 + i} hours`,
  type: i % 2 === 0 ? "Private" : "Group",
  price: (i + 1) * 50,
}));

export default function Page() {
  const router = useRouter();

  const [selectedTour, setSelectedTour] = useState<any>(null);
  const [open, setOpen] = useState(false);

  return (
    <div style={{ padding: 40 }}>
      <Title level={2}>🌍 Tour Dashboard</Title>

      <Space>
        <Button onClick={() => router.push("/login")}>Login</Button>
        <Button type="primary" onClick={() => router.push("/register")}>
          Register
        </Button>
      </Space>

      <Row gutter={[16, 16]} style={{ marginTop: 20 }}>
        {tours.map((tour) => (
          <Col xs={24} sm={12} md={8} lg={6} key={tour.id}>
            <TourCard
              tour={tour}
              onBook={(t) => {
                setSelectedTour(t);
                setOpen(true);
              }}
              onDetail={(t) => alert(`Show itinerary for ${t.name}`)}
            />
          </Col>
        ))}
      </Row>

      <BookingModal
        open={open}
        onClose={() => setOpen(false)}
        tour={selectedTour}
        width={1200}
      />

    </div>
  );
}