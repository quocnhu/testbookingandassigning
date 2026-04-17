"use client";

import { Card, Typography, Tag, Statistic, Space, Button } from "antd";

const { Title } = Typography;

export default function TourCard({ tour, onBook, onDetail }) {
  return (
    <Card hoverable bordered={false}>
      <Title level={5}>{tour.name}</Title>

      <Tag color="blue">{tour.type}</Tag>
      <Tag color="purple">{tour.duration}</Tag>

      <Statistic title="Price" value={tour.price} prefix="$" />

      <Space direction="vertical" style={{ width: "100%" }}>
        <Button onClick={() => onDetail(tour)}>Details</Button>

        <Button type="primary" onClick={() => onBook(tour)}>
          Book
        </Button>
      </Space>
    </Card>
  );
}