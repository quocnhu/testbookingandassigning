// components/layouts/PublicLayout.tsx

"use client";

import { Layout } from "antd";

const { Content } = Layout;

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Content
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          background: "#f0f2f5",
        }}
      >
        {children}
      </Content>
    </Layout>
  );
}