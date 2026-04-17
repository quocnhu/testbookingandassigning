import { Booking } from "@/types/booking";

const STORAGE_KEY = "bookings_data";

const tours = ["Cu Chi Tunnel", "Mekong Delta"];
const names = ["Mr Bean", "Anna", "John", "Linh", "David", "Tom"];
const paymentMethods: ("cash" | "card" | "bank_transfer" | "paypal")[] = [
  "cash",
  "card",
  "bank_transfer",
  "paypal",
];
const bookingTypes: ("tripadvisor" | "website" | "direct" | "referral")[] = [
  "tripadvisor",
  "website",
  "direct",
  "referral",
];
const addresses = [
  "123 Dong Khoi St, Ben Nghe Ward, District 1, HCMC",
  "45 Le Loi Blvd, Ben Thanh Ward, District 1, HCMC",
  "78 Nguyen Hue Ave, Ben Nghe Ward, District 1, HCMC",
  "12 Pasteur St, Nguyen Binh Khiem Ward, District 1, HCMC",
  "56 Hai Ba Trung St, Ben Nghe Ward, District 1, HCMC",
  "90 Nam Ky Khoi Nghia, Nguyen Thai Binh Ward, District 1, HCMC",
  "23 Ly Tu Trong St, Ben Thanh Ward, District 1, HCMC",
  "67 Tran Hung Dao St, Nguyen Cu Trinh Ward, District 1, HCMC",
  "34 Pham Ngu Lao St, Pham Ngu Lao Ward, District 1, HCMC",
  "89 De Tham St, Cau Ong Lanh Ward, District 1, HCMC",
  "15 Le Thanh Ton St, Ben Nghe Ward, District 1, HCMC",
  "42 Vo Van Kiet St, Nguyen Thai Binh Ward, District 1, HCMC",
  "76 Cach Mang Thang 8, Ben Thanh Ward, District 3, HCMC",
  "28 Dien Bien Phu St, Da Kao Ward, District 1, HCMC",
  "51 Nguyen Dinh Chieu St, Da Kao Ward, District 1, HCMC",
  "33 Hai Thuong Lan Ong St, Ward 10, District 5, HCMC",
  "88 An Duong Vuong St, Ward 9, District 5, HCMC",
  "19 Su Van Hanh St, Ward 9, District 5, HCMC",
  "64 Cong Hoa St, Ward 4, Tan Binh District, HCMC",
  "41 Hoang Van Thu St, Ward 1, Phu Nhuan District, HCMC",
];

function randomDate(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().split("T")[0];
}

function generateMockBookings(): Booking[] {
  return Array.from({ length: 20 }).map((_, i) => ({
    id: i + 1,
    customerName: names[i % names.length],
    phone: "0" + Math.floor(100000000 + Math.random() * 900000000),
    tourName: tours[i % 2],
    type: i % 3 === 0 ? "private" : "group",
    status: "pending",
    guide: null,
    bus: null,
    startDate: randomDate(i % 5),
    endDate: randomDate((i % 5) + 1),
    pax: Math.floor(Math.random() * 5) + 1,
    coordinate: {
      lat: 10.7 + Math.random(),
      lng: 106.6 + Math.random(),
    },
    address: addresses[i % addresses.length],
    price: Math.floor(Math.random() * 50 + 50) * 1000, // 50,000 - 100,000 VND
    paymentMethod: paymentMethods[i % paymentMethods.length],
    bookingType: bookingTypes[i % bookingTypes.length],
  }));
}

export function getBookings(): Booking[] {
  if (typeof window === "undefined") return generateMockBookings();
  
  const stored = sessionStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored) as Booking[];
    } catch {
      return generateMockBookings();
    }
  }
  
  const mock = generateMockBookings();
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(mock));
  return mock;
}

export function saveBookings(bookings: Booking[]) {
  if (typeof window !== "undefined") {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  }
}

// For backward compatibility - initial mock data
export const bookings: Booking[] = getBookings();
