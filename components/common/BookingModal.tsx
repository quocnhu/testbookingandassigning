"use client";

import {
    Modal,
    Form,
    InputNumber,
    Select,
    Typography,
    Button,
} from "antd";
import { CloseOutlined } from "@ant-design/icons"; // ✅ UPDATED
import { useState, useEffect } from "react";
import MapPicker from "./MapPicker";

const { Title } = Typography;
const { Option } = Select;

export default function BookingModal({
    open,
    onClose,
    tour,
    width = 800,
}) {
    const [form] = Form.useForm();
    const [coordinate, setCoordinate] = useState<any>(null);
    const [total, setTotal] = useState(0);

    const handleChange = (_, values) => {
        const pax = values.pax || 0;
        setTotal(pax * (tour?.price || 0));
    };

    useEffect(() => {
        if (!open) {
            form.resetFields();
            setCoordinate(null);
            setTotal(0);
        }
    }, [open]);

    return (
        <Modal
            open={open}
            onCancel={onClose}
            // title={tour?.name || "Booking"} // ✅ UPDATED
            footer={null}
            width={width}
            centered
            destroyOnClose={true}
            closeIcon={
                <CloseOutlined
                    style={{
                        fontSize: 18,     // ✅ UPDATED
                        color: "#35099d",    // ✅ UPDATED
                        fontWeight: 600,
                    }}
                />
            } // ✅ UPDATED: using AntD icon instead of span
            styles={{
                header: {
                    background: "#1677ff", // ✅ UPDATED
                    color: "#fff",
                },
                body: {
                    padding: 0,
                    display: "flex",
                    flexDirection: "column",
                    height: 650,
                    overflow: "hidden",
                },
            }}
        >
            {/* 🗺️ MAP (TOP) */}
            <div
                style={{
                    height: "55%",
                    borderBottom: "1px solid #f0f0f0",
                    overflow: "hidden",
                }}
            >
                <MapPicker onSelect={setCoordinate} open={open} />
            </div>

            {/* 📋 FORM (BOTTOM) */}
            <div
                style={{
                    flex: 1,
                    padding: 16,
                    overflowY: "auto",
                }}
            >
                <Title level={4}>{tour?.name}</Title>

                <Form
                    form={form}
                    layout="vertical"
                    onValuesChange={handleChange}
                    onFinish={(values) => {
                        console.log({
                            ...values,
                            coordinate,
                            total,
                            tourId: tour.id,
                        });

                        onClose();
                    }}
                >
                    <Form.Item name="type" label="Tour Type" required>
                        <Select>
                            <Option value="private">Private</Option>
                            <Option value="group">Group</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item name="pax" label="Pax" required>
                        <InputNumber min={1} style={{ width: "100%" }} />
                    </Form.Item>

                    <Form.Item label="Coordinate">
                        <div style={{ color: coordinate ? "#1677ff" : "#999" }}>
                            {coordinate
                                ? `${coordinate.lng.toFixed(4)}, ${coordinate.lat.toFixed(4)}`
                                : "Click on map"}
                        </div>
                    </Form.Item>

                    <Form.Item label="Total">
                        <b>${total}</b>
                    </Form.Item>

                    <Button type="primary" htmlType="submit" block>
                        Submit
                    </Button>
                </Form>
            </div>
        </Modal>
    );
}