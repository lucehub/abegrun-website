export type Runner = {
  id: string;
  name: string;
  phone: string;
  zone: string;
  status: "Online" | "Offline" | "Busy";
  rating: number;
  deliveries: number;
  email: string;
  joined: string;
};

export const runners: Runner[] = [
  { id: "ABR-2025-0421", name: "John Effiong", phone: "0803 123 4567", zone: "Watt Market", status: "Online", rating: 4.9, deliveries: 128, email: "john.e@abegrun.ng", joined: "Apr 10, 2025" },
  { id: "ABR-2025-0422", name: "David Edidet", phone: "0812 345 6789", zone: "UNICAL", status: "Offline", rating: 4.8, deliveries: 96, email: "david@abegrun.ng", joined: "Mar 4, 2025" },
  { id: "ABR-2025-0423", name: "Michael Etim", phone: "0901 234 5678", zone: "Marian Market", status: "Online", rating: 4.7, deliveries: 84, email: "michael@abegrun.ng", joined: "Feb 11, 2025" },
  { id: "ABR-2025-0424", name: "Daniel Udoh", phone: "0809 876 5432", zone: "State Housing", status: "Busy", rating: 4.6, deliveries: 142, email: "daniel@abegrun.ng", joined: "Jan 22, 2025" },
  { id: "ABR-2025-0425", name: "James Bassey", phone: "0817 654 3210", zone: "Calabar South", status: "Online", rating: 4.5, deliveries: 67, email: "james@abegrun.ng", joined: "Mar 19, 2025" },
  { id: "ABR-2025-0426", name: "Grace Inyang", phone: "0703 999 1122", zone: "Tinapa", status: "Online", rating: 4.9, deliveries: 201, email: "grace@abegrun.ng", joined: "Dec 8, 2024" },
  { id: "ABR-2025-0427", name: "Peter Eyo", phone: "0805 222 3344", zone: "Airport", status: "Offline", rating: 4.4, deliveries: 53, email: "peter@abegrun.ng", joined: "May 1, 2025" },
];

export type Order = {
  id: string;
  customer: string;
  runner: string;
  pickup: string;
  dropoff: string;
  status: "Pending" | "In transit" | "Delivered" | "Cancelled";
  amount: number;
  time: string;
};

export const orders: Order[] = [
  { id: "ORD-1001", customer: "Aisha O.", runner: "John Effiong", pickup: "Watt Market", dropoff: "UNICAL", status: "Delivered", amount: 2250, time: "10 mins ago" },
  { id: "ORD-1002", customer: "Tunde A.", runner: "David Edidet", pickup: "Marian Market", dropoff: "State Housing", status: "In transit", amount: 1800, time: "23 mins ago" },
  { id: "ORD-1003", customer: "Grace E.", runner: "Michael Etim", pickup: "Calabar Mall", dropoff: "Tinapa Resort", status: "Delivered", amount: 2900, time: "1 hr ago" },
  { id: "ORD-1004", customer: "Samuel B.", runner: "Daniel Udoh", pickup: "Airport", dropoff: "UNICAL", status: "Pending", amount: 2400, time: "2 hrs ago" },
  { id: "ORD-1005", customer: "Linda U.", runner: "James Bassey", pickup: "Tinapa", dropoff: "Calabar South", status: "Cancelled", amount: 1500, time: "3 hrs ago" },
  { id: "ORD-1006", customer: "Henry I.", runner: "Grace Inyang", pickup: "UNICAL", dropoff: "Watt Market", status: "Delivered", amount: 1950, time: "5 hrs ago" },
];

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  orders: number;
  spent: number;
  status: "Active" | "Blocked";
  joined: string;
};

export const customers: Customer[] = [
  { id: "CUS-001", name: "Aisha Okon", email: "aisha@email.com", phone: "0803 111 2222", orders: 24, spent: 58200, status: "Active", joined: "Jan 5, 2025" },
  { id: "CUS-002", name: "Tunde Ade", email: "tunde@email.com", phone: "0812 333 4455", orders: 41, spent: 124500, status: "Active", joined: "Nov 12, 2024" },
  { id: "CUS-003", name: "Grace Effiong", email: "grace@email.com", phone: "0901 555 6677", orders: 17, spent: 38900, status: "Active", joined: "Mar 3, 2025" },
  { id: "CUS-004", name: "Samuel Bassey", email: "samuel@email.com", phone: "0809 777 8899", orders: 8, spent: 19200, status: "Blocked", joined: "Apr 18, 2025" },
  { id: "CUS-005", name: "Linda Udo", email: "linda@email.com", phone: "0817 121 3434", orders: 32, spent: 87600, status: "Active", joined: "Oct 22, 2024" },
];

export type Payment = {
  id: string;
  ref: string;
  customer: string;
  method: "Card" | "Transfer" | "Cash" | "Wallet";
  amount: number;
  status: "Successful" | "Pending" | "Failed";
  date: string;
};

export const payments: Payment[] = [
  { id: "PAY-001", ref: "TRX-9281", customer: "Aisha O.", method: "Card", amount: 2250, status: "Successful", date: "May 24, 2026" },
  { id: "PAY-002", ref: "TRX-9282", customer: "Tunde A.", method: "Transfer", amount: 1800, status: "Successful", date: "May 24, 2026" },
  { id: "PAY-003", ref: "TRX-9283", customer: "Grace E.", method: "Wallet", amount: 2900, status: "Pending", date: "May 24, 2026" },
  { id: "PAY-004", ref: "TRX-9284", customer: "Samuel B.", method: "Cash", amount: 2400, status: "Failed", date: "May 23, 2026" },
  { id: "PAY-005", ref: "TRX-9285", customer: "Linda U.", method: "Card", amount: 1500, status: "Successful", date: "May 23, 2026" },
];

export const revenueWeekly = [
  { day: "Mon", revenue: 82000, orders: 32 },
  { day: "Tue", revenue: 96000, orders: 41 },
  { day: "Wed", revenue: 71000, orders: 28 },
  { day: "Thu", revenue: 124000, orders: 54 },
  { day: "Fri", revenue: 168000, orders: 71 },
  { day: "Sat", revenue: 198000, orders: 88 },
  { day: "Sun", revenue: 142000, orders: 62 },
];

export const notifications = [
  { id: 1, title: "New runner application", desc: "Joseph Bassey applied to be a runner.", time: "5m" },
  { id: 2, title: "Order #ORD-1002 dispatched", desc: "David Edidet picked up the order.", time: "12m" },
  { id: 3, title: "Payment received", desc: "₦2,250 from Aisha Okon.", time: "23m" },
  { id: 4, title: "Dispute opened", desc: "Customer raised an issue on #ORD-0987.", time: "1h" },
];

export const activity = [
  { id: 1, who: "John Effiong", what: "completed delivery #ORD-1001", time: "10 mins ago" },
  { id: 2, who: "Admin", what: "approved runner Grace Inyang", time: "32 mins ago" },
  { id: 3, who: "David Edidet", what: "started delivery #ORD-1002", time: "44 mins ago" },
  { id: 4, who: "System", what: "auto-matched order #ORD-1006 to Grace", time: "1 hr ago" },
  { id: 5, who: "Admin", what: "updated pricing for Tinapa zone", time: "2 hrs ago" },
];
