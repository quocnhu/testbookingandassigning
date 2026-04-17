"use client";

import {
  Card,
  Tag,
  Button,
  Row,
  Col,
  Select,
  Space,
  Typography,
  Statistic,
  Alert,
  Divider,
  Empty,
  List,
} from "antd";
import { useState, useEffect } from "react";
import { Booking } from "@/types/booking";
import {
  CalendarOutlined,
  CarOutlined,
  TeamOutlined,
  UserOutlined,
  CheckCircleOutlined,
  ReloadOutlined,
  DragOutlined,
  WhatsAppOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  CheckOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

type Bus = {
  id: string;
  tourName: string;
  type: "group" | "private";
  bookings: Booking[];
  totalPax: number;
  guide: string;
};

const guides = ["Guide A", "Guide B", "Guide C"];

const BUS_STATE_KEY = "assigning_bus_state";

type BusState = {
  date: string;
  groupBuses: Bus[];
  privateBuses: Bus[];
  isAssigned: boolean;
};

function saveBusState(state: BusState) {
  if (typeof window !== "undefined") {
    const existing = sessionStorage.getItem(BUS_STATE_KEY);
    const allStates: Record<string, BusState> = existing ? JSON.parse(existing) : {};
    allStates[state.date] = state;
    sessionStorage.setItem(BUS_STATE_KEY, JSON.stringify(allStates));
  }
}

function loadBusState(date: string): BusState | null {
  if (typeof window === "undefined") return null;
  const stored = sessionStorage.getItem(BUS_STATE_KEY);
  if (!stored) return null;
  const allStates: Record<string, BusState> = JSON.parse(stored);
  return allStates[date] || null;
}

function clearBusState(date: string) {
  if (typeof window !== "undefined") {
    const stored = sessionStorage.getItem(BUS_STATE_KEY);
    if (!stored) return;
    const allStates: Record<string, BusState> = JSON.parse(stored);
    delete allStates[date];
    sessionStorage.setItem(BUS_STATE_KEY, JSON.stringify(allStates));
  }
}

type DragData = {
  bookingId: number;
  fromBusId: string;
};

function assignBuses(bookings: Booking[]): { group: Bus[]; private: Bus[] } {
  const groupBookings = bookings.filter((b) => b.type === "group");
  const privateBookings = bookings.filter((b) => b.type === "private");

  function packGroup(list: Booking[], prefix: string): Bus[] {
    const result: Bus[] = [];
    let busIndex = 1;
    let current: Bus | null = null;

    for (const b of list) {
      // New bus if: no current bus, exceeds pax limit, or different tour
      if (!current || current.totalPax + b.pax > 12 || current.tourName !== b.tourName) {
        current = {
          id: `${prefix}-${busIndex++}`,
          tourName: b.tourName,
          type: b.type,
          bookings: [],
          totalPax: 0,
          guide: "",
        };
        result.push(current);
      }

      current.bookings.push(b);
      current.totalPax += b.pax;
    }

    return result;
  }

  function packPrivate(list: Booking[], prefix: string): Bus[] {
    return list.map((b, idx) => ({
      id: `${prefix}-${idx + 1}`,
      tourName: b.tourName,
      type: "private" as const,
      bookings: [b],
      totalPax: b.pax,
      guide: "",
    }));
  }

  return {
    group: packGroup(groupBookings, "G"),
    private: packPrivate(privateBookings, "P"),
  };
}

function getTourColor(tour: string): string {
  if (tour === "Cu Chi Tunnel") return "blue";
  if (tour === "Mekong Delta") return "green";
  return "default";
}

function buildWhatsAppMessage(bus: Bus, date: string) {
  let msg = `*Bus ${bus.id} — ${bus.tourName}*\n`;
  msg += `Date: ${date}\n`;
  msg += `Guide: ${bus.guide}\n`;
  msg += `Total Pax: ${bus.totalPax}/12\n\n`;
  msg += `*Passenger List:*\n`;
  bus.bookings.forEach((b, i) => {
    msg += `${i + 1}. ${b.customerName} (${b.pax} pax)\n`;
    if (b.phone) msg += `   Phone: ${b.phone}\n`;
    if (b.address) msg += `   Address: ${b.address}\n`;
    msg += `\n`;
  });
  return msg;
}

function renderPassengerList(
  bus: Bus,
  selectedDate: string,
  guide: string,
  isBusSent: boolean,
  onBusSent: (busId: string) => void,
) {
  return (
    <div>
      <List
        size="small"
        dataSource={bus.bookings}
        renderItem={(b, i) => {
          return (
            <List.Item
              key={b.id}
              style={{
                padding: "8px 4px",
                borderBottom: "1px solid #f0f0f0",
                cursor: "grab",
              }}
              draggable
              onDragStart={(e) => {
                const data: DragData = { bookingId: b.id, fromBusId: bus.id };
                e.dataTransfer.setData("text/plain", JSON.stringify(data));
                e.dataTransfer.effectAllowed = "move";
              }}
            >
              <div style={{ width: "100%" }}>
                {/* Index + Name + Tour + Status */}
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                  <Tag color="default" style={{ margin: 0, minWidth: 24, textAlign: "center" }}>
                    {i + 1}
                  </Tag>
                  <Text strong style={{ flex: 1 }}>{b.customerName}</Text>
                  <Tag color={getTourColor(b.tourName)} style={{ fontSize: 10 }}>
                    {b.tourName}
                  </Tag>
                  <Tag color="orange" style={{ fontSize: 10, margin: 0 }}>{b.pax} pax</Tag>
                  <Tag color={b.status === "assigned" ? "green" : "gold"} style={{ fontSize: 10, margin: 0 }}>
                    {b.status.toUpperCase()}
                  </Tag>
                </div>
                {/* Source + Address + Phone */}
                <div style={{ fontSize: 12, color: "#888", paddingLeft: 2 }}>
                  {b.bookingType && (
                    <div style={{ marginBottom: 2 }}>
                      <Tag color={
                        b.bookingType === "tripadvisor" ? "green" :
                        b.bookingType === "website" ? "blue" :
                        b.bookingType === "direct" ? "purple" : "orange"
                      } style={{ fontSize: 10 }}>
                        {b.bookingType === "tripadvisor" ? "TripAdvisor" :
                         b.bookingType.charAt(0).toUpperCase() + b.bookingType.slice(1)}
                      </Tag>
                    </div>
                  )}
                  <div style={{ marginBottom: 2 }}>
                    <EnvironmentOutlined style={{ marginRight: 4, color: "#ff4d4f" }} />
                    {b.address || "No address"}
                  </div>
                  <div>
                    <PhoneOutlined style={{ marginRight: 4, color: "#52c41a" }} />
                    {b.phone}
                  </div>
                </div>
              </div>
            </List.Item>
          );
        }}
      />
      {bus.bookings.length > 0 && (
        <div style={{ marginTop: 8, textAlign: "right" }}>
          <Button
            size="small"
            type="primary"
            ghost
            disabled={isBusSent}
            icon={isBusSent ? <CheckOutlined /> : <WhatsAppOutlined />}
            style={{
              color: isBusSent ? "#52c41a" : "#25D366",
              borderColor: isBusSent ? "#52c41a" : "#25D366",
            }}
            onClick={() => {
              const msg = buildWhatsAppMessage({ ...bus, guide }, selectedDate);
              window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
              onBusSent(bus.id);
            }}
          >
            {isBusSent ? "Sent to Guide" : "Send to Guide"}
          </Button>
        </div>
      )}
    </div>
  );
}

export default function AssignTable({
  bookings,
  onBookingsChange,
}: {
  bookings: Booking[];
  onBookingsChange: (updated: Booking[]) => void;
}) {
  const today = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(today);

  // Mutable bus state for drag-and-drop
  const [groupBuses, setGroupBuses] = useState<Bus[]>([]);
  const [privateBuses, setPrivateBuses] = useState<Bus[]>([]);
  const [isAssigned, setIsAssigned] = useState(false);
  const [sentBuses, setSentBuses] = useState<Set<string>>(new Set());

  const datePending = bookings.filter(
    (b) => b.startDate === selectedDate && b.status === "pending"
  );

  const dateAssigned = bookings.filter(
    (b) => b.startDate === selectedDate && b.status === "assigned"
  );

  const allDates = [...new Set(bookings.map((b) => b.startDate))].sort();
  const hasPending = datePending.length > 0 && !isAssigned;

  // Load bus state from storage on mount and when date changes
  const [initializedFor, setInitializedFor] = useState<string | null>(null);
  
  useEffect(() => {
    if (initializedFor !== selectedDate) {
      const savedState = loadBusState(selectedDate);
      if (savedState) {
        // Check if the saved bookings still exist in current bookings
        const currentBookingIds = new Set(bookings.map(b => b.id));
        const validGroupBuses = savedState.groupBuses.map(bus => ({
          ...bus,
          bookings: bus.bookings.filter(b => currentBookingIds.has(b.id))
        })).filter(bus => bus.bookings.length > 0);
        const validPrivateBuses = savedState.privateBuses.map(bus => ({
          ...bus,
          bookings: bus.bookings.filter(b => currentBookingIds.has(b.id))
        })).filter(bus => bus.bookings.length > 0);
        
        setGroupBuses(validGroupBuses);
        setPrivateBuses(validPrivateBuses);
        setIsAssigned(savedState.isAssigned);
      } else {
        const { group, private: priv } = assignBuses(datePending);
        setGroupBuses(group);
        setPrivateBuses(priv);
        setIsAssigned(false);
      }
      setInitializedFor(selectedDate);
    }
  }, [selectedDate, initializedFor, bookings, datePending]);

  // Save bus state whenever it changes
  useEffect(() => {
    if (initializedFor === selectedDate) {
      saveBusState({
        date: selectedDate,
        groupBuses,
        privateBuses,
        isAssigned,
      });
    }
  }, [groupBuses, privateBuses, isAssigned, selectedDate, initializedFor]);

  function handleAssign() {
    let updated = [...bookings];
    let guideIdx = 0;

    // Assign buses from current pending bookings
    const { group: groupAssigned, private: privateAssigned } = assignBuses(datePending);

    const allBuses = [...groupAssigned, ...privateAssigned];

    for (const bus of allBuses) {
      const guide = guides[guideIdx % guides.length];
      guideIdx++;

      updated = updated.map((b) =>
        bus.bookings.some((bb) => bb.id === b.id)
          ? { ...b, status: "assigned" as const, guide, bus: bus.id }
          : b
      );
    }

    // Add guides to bus objects
    const groupWithGuides = groupAssigned.map((bus, idx) => ({
      ...bus,
      guide: guides[idx % guides.length],
    }));
    const privateWithGuides = privateAssigned.map((bus, idx) => ({
      ...bus,
      guide: guides[(groupAssigned.length + idx) % guides.length],
    }));

    onBookingsChange(updated);
    setIsAssigned(true);

    // Keep buses visible with assigned data
    setGroupBuses(groupWithGuides);
    setPrivateBuses(privateWithGuides);

    // Save to session storage
    saveBusState({
      date: selectedDate,
      groupBuses: groupWithGuides,
      privateBuses: privateWithGuides,
      isAssigned: true,
    });
  }

  function handleReset() {
    const reset = bookings.map((b) =>
      b.startDate === selectedDate
        ? { ...b, status: "pending" as const, guide: null, bus: null }
        : b
    );
    onBookingsChange(reset);
    setIsAssigned(false);
    setSentBuses(new Set());
    clearBusState(selectedDate);

    const { group, private: priv } = assignBuses(
      reset.filter((b) => b.startDate === selectedDate && b.status === "pending")
    );
    setGroupBuses(group);
    setPrivateBuses(priv);
    setInitializedFor(selectedDate);
  }

  // Drag handlers
  function onDragStart(e: React.DragEvent, bookingId: number, fromBusId: string) {
    const data: DragData = { bookingId, fromBusId };
    e.dataTransfer.setData("text/plain", JSON.stringify(data));
    e.dataTransfer.effectAllowed = "move";
  }

  function onDrop(e: React.DragEvent, toBusId: string) {
    e.preventDefault();
    let raw: string;
    try {
      raw = e.dataTransfer.getData("text/plain");
      if (!raw) return;
    } catch {
      return;
    }

    const dragData: DragData = JSON.parse(raw);
    const { bookingId, fromBusId } = dragData;

    // Find source bus
    const sourceBus = groupBuses.find((b) => b.id === fromBusId) || privateBuses.find((b) => b.id === fromBusId);
    if (!sourceBus) return;

    const booking = sourceBus.bookings.find((b) => b.id === bookingId);
    if (!booking) return;

    // Same bus drop — do nothing
    if (fromBusId === toBusId) return;

    // Find target bus
    const targetBus = groupBuses.find((b) => b.id === toBusId) || privateBuses.find((b) => b.id === toBusId);
    if (!targetBus) return;

    // Check pax limit
    if (targetBus.totalPax + booking.pax > 12) return;

    // Remove from source
    const updateBusBookings = (buses: Bus[], busId: string, removeBookingId: number): Bus[] =>
      buses.map((bus) =>
        bus.id === busId
          ? { ...bus, bookings: bus.bookings.filter((bb) => bb.id !== removeBookingId), totalPax: bus.totalPax - booking.pax }
          : bus
      );

    // Add to target
    const addToBus = (buses: Bus[], busId: string, bookingToAdd: Booking): Bus[] =>
      buses.map((bus) =>
        bus.id === busId
          ? { ...bus, bookings: [...bus.bookings, bookingToAdd], totalPax: bus.totalPax + bookingToAdd.pax }
          : bus
      );

    const isGroupSource = groupBuses.some((b) => b.id === fromBusId);
    const isGroupTarget = groupBuses.some((b) => b.id === toBusId);

    if (isGroupSource && isGroupTarget) {
      setGroupBuses((prev) => {
        const removed = updateBusBookings(prev, fromBusId, bookingId);
        const added = addToBus(removed, toBusId, booking);
        // Remove empty buses that are not the only one
        const nonEmpty = added.filter((b) => b.bookings.length > 0);
        return nonEmpty.length > 0 ? nonEmpty : added;
      });
    } else if (!isGroupSource && !isGroupTarget) {
      setPrivateBuses((prev) => {
        const removed = updateBusBookings(prev, fromBusId, bookingId);
        const added = addToBus(removed, toBusId, booking);
        const nonEmpty = added.filter((b) => b.bookings.length > 0);
        return nonEmpty.length > 0 ? nonEmpty : added;
      });
    }
    // Cross-type drag is not allowed
  }

  function onDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }

  // Create a new empty group bus
  function addGroupBus() {
    const existingIds = groupBuses.map((b) => {
      const num = parseInt(b.id.replace("G-", ""), 10);
      return isNaN(num) ? 0 : num;
    });
    const maxId = existingIds.length > 0 ? Math.max(...existingIds) : 0;
    const newBus: Bus = {
      id: `G-${maxId + 1}`,
      tourName: groupBuses[0]?.tourName || "",
      type: "group",
      bookings: [],
      totalPax: 0,
      guide: "",
    };
    setGroupBuses((prev) => [...prev, newBus]);
  }

  const busCards = [...groupBuses, ...privateBuses].filter((b) => b.bookings.length > 0);

  const handleBusSent = (busId: string) => {
    setSentBuses((prev) => new Set(prev).add(busId));
  };

  return (
    <div style={{ padding: "0 4px" }}>
      {/* Header: Date + Buttons */}
      <Card
        size="small"
        style={{ marginBottom: 16 }}
        styles={{ body: { padding: "12px 16px" } }}
      >
        <Row gutter={[12, 12]} align="middle">
          <Col xs={24} sm={10}>
            <Space>
              <CalendarOutlined style={{ color: "#1677ff" }} />
              <Text strong>Select Date:</Text>
            </Space>
            <Select
              value={selectedDate}
              onChange={(val) => {
                setSelectedDate(val);
                setIsAssigned(false);
                setInitializedFor(null);
                setSentBuses(new Set());
              }}
              style={{ width: "100%", marginTop: 4 }}
              size="middle"
              options={allDates.map((d) => ({ label: d, value: d }))}
            />
          </Col>
          <Col xs={24} sm={14}>
            <Space wrap style={{ width: "100%", justifyContent: "flex-end" }}>
              <Button
                type="primary"
                icon={<CarOutlined />}
                onClick={handleAssign}
                disabled={!hasPending && groupBuses.length === 0}
                size="middle"
              >
                Assign ({busCards.length} buses)
              </Button>
              <Button
                icon={<ReloadOutlined />}
                onClick={handleReset}
                disabled={dateAssigned.length === 0 && !isAssigned}
                size="middle"
                danger
              >
                Reset Day
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Two-column layout */}
      <Row gutter={[16, 16]}>
        {/* Group Tour */}
        <Col xs={24} lg={12}>
          <Title level={5} style={{ color: "#1677ff", marginTop: 0 }}>
            <TeamOutlined /> Group Tour
          </Title>

          {groupBuses.length === 0 && (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No group bookings" />
          )}

          {groupBuses
            .filter((bus) => bus.tourName)
            .map((bus) => {
              const guide = guides[groupBuses.indexOf(bus) % guides.length];
              return (
                <Card
                  key={bus.id}
                  size="small"
                  type="inner"
                  style={{
                    marginBottom: 10,
                    border: bus.bookings.length === 0 ? "1px dashed #d9d9d9" : undefined,
                    background: bus.bookings.length === 0 ? "#fafafa" : undefined,
                  }}
                  title={
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <Tag color="blue">{bus.id}</Tag>
                      <Text strong style={{ whiteSpace: "normal" }}>{bus.tourName || "Empty bus"}</Text>
                    </div>
                  }
                  extra={
                    <Space size="small">
                      <Tag color="geekblue">{bus.totalPax}/12 pax</Tag>
                      <Tag icon={<UserOutlined />}>{guide}</Tag>
                    </Space>
                  }
                  onDrop={(e) => onDrop(e, bus.id)}
                  onDragOver={onDragOver}
                >
                  {bus.bookings.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "16px 0", color: "#bbb", fontSize: 12 }}>
                      <DragOutlined /> Drop booking here
                    </div>
                  ) : (
                    renderPassengerList(
                      bus,
                      selectedDate,
                      guide,
                      sentBuses.has(bus.id),
                      handleBusSent,
                    )
                  )}
                </Card>
              );
            })}

          {groupBuses.length > 0 && (
            <Button
              block
              type="dashed"
              onClick={addGroupBus}
              style={{ marginTop: 4, marginBottom: 10 }}
            >
              + Add Bus
            </Button>
          )}
        </Col>

        {/* Private Tour */}
        <Col xs={24} lg={12}>
          <Title level={5} style={{ color: "#722ed1", marginTop: 0 }}>
            <UserOutlined /> Private Tour
          </Title>
          {privateBuses.length === 0 && (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No private bookings" />
          )}
          {privateBuses.map((bus) => {
            const guide = guides[(groupBuses.length + privateBuses.indexOf(bus)) % guides.length];
            return (
              <Card
                key={bus.id}
                size="small"
                type="inner"
                style={{ marginBottom: 10 }}
                title={
                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                    <Tag color="purple">{bus.id}</Tag>
                    <Text strong style={{ whiteSpace: "normal" }}>{bus.tourName}</Text>
                  </div>
                }
                extra={
                  <Space size="small">
                    <Tag color="magenta">{bus.totalPax} pax</Tag>
                    <Tag icon={<UserOutlined />}>{guide}</Tag>
                  </Space>
                }
                onDrop={(e) => onDrop(e, bus.id)}
                onDragOver={onDragOver}
              >
                {renderPassengerList(
                  bus,
                  selectedDate,
                  guide,
                  sentBuses.has(bus.id),
                  handleBusSent,
                )}
              </Card>
            );
          })}
        </Col>
      </Row>

      {/* Summary Alert */}
      {(groupBuses.length > 0 || privateBuses.length > 0 || dateAssigned.length > 0) && (
        <>
          <Divider style={{ margin: "16px 0 12px" }} />
          <Alert
            type="info"
            showIcon
            icon={<CheckCircleOutlined />}
            message={<Text strong>Summary — {selectedDate}</Text>}
            description={
              <>
                <Row gutter={[12, 8]}>
                  <Col xs={12} sm={5}>
                    <Statistic
                      title="Pending"
                      value={datePending.length}
                      valueStyle={{ fontSize: 18 }}
                    />
                  </Col>
                  <Col xs={12} sm={5}>
                    <Statistic
                      title="Group Buses"
                      value={groupBuses.filter((b) => b.bookings.length > 0).length}
                      valueStyle={{ fontSize: 18, color: "#1677ff" }}
                    />
                  </Col>
                  <Col xs={12} sm={5}>
                    <Statistic
                      title="Private Buses"
                      value={privateBuses.length}
                      valueStyle={{ fontSize: 18, color: "#722ed1" }}
                    />
                  </Col>
                  <Col xs={12} sm={5}>
                    <Statistic
                      title="Total Buses"
                      value={groupBuses.filter((b) => b.bookings.length > 0).length + privateBuses.length}
                      valueStyle={{ fontSize: 18, color: "#fa8c16" }}
                    />
                  </Col>
                  <Col xs={12} sm={4}>
                    <Statistic
                      title="Assigned"
                      value={dateAssigned.length}
                      valueStyle={{ fontSize: 18, color: "#52c41a" }}
                    />
                  </Col>
                </Row>
              </>
            }
            style={{ borderRadius: 8 }}
          />
        </>
      )}
    </div>
  );
}
