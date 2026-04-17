export interface Booking {
  id: number;
  customerName: string;
  phone: string;
  tourName: string;
  type: "private" | "group";

  status: "pending" | "assigned";

  guide: string | null;
  bus: string | null;

  startDate: string;
  endDate: string;
  pax: number;
  coordinate: { lat: number; lng: number };
  address?: string;
  price?: number;
  paymentMethod?: "cash" | "card" | "bank_transfer" | "paypal";
  bookingType?: "tripadvisor" | "website" | "direct" | "referral";
}