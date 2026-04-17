// app/(public)/login/page.tsx

"use client";

import { Button, Card, Form, Input, Typography } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";

const { Title } = Typography;

export default function LoginPage() {
  const onFinish = (values: any) => {
    console.log("Login:", values);
  };

  return (
    <Card style={{ width: 400, borderRadius: 12 }}>
      <Title level={3} style={{ textAlign: "center" }}>
        Login
      </Title>

      <Form layout="vertical" onFinish={onFinish}>
        <Form.Item name="email" rules={[{ required: true }]}>
          <Input prefix={<UserOutlined />} placeholder="Email" size="large" />
        </Form.Item>

        <Form.Item name="password" rules={[{ required: true }]}>
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="Password"
            size="large"
          />
        </Form.Item>

        <Button type="primary" htmlType="submit" block size="large">
          Login
        </Button>
      </Form>
    </Card>
  );
}