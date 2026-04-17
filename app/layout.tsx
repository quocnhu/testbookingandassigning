// app/layout.tsx

import "antd/dist/reset.css";
import AntdRegistry from "@/lib/antd-registry";
import AntdProvider from "@/lib/antd-provider";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AntdRegistry>
          <AntdProvider>{children}</AntdProvider>
        </AntdRegistry>
      </body>
    </html>
  );
}