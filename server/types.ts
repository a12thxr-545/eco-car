export type VehicleCategory = 'City' | 'Sedan' | 'SUV' | 'Luxury';

export interface Vehicle {
  id: number;
  slug: string;
  brand: string;
  model: string;
  year: number;
  category: VehicleCategory;
  daily_rate: number;
  deposit_amount: number;
  range_km: number;
  battery_kwh: number;
  charging_kw: number;
  power_hp: number;
  zero_to_hundred: string;
  seats: number;
  stock_count: number;
  image_url: string;
  tagline_th: string;
  highlights: string[];
}

export interface AddonOption {
  id: string;
  name_th: string;
  description_th: string;
  price_per_day: number;
  is_flat?: boolean;
}

export interface BranchOption {
  id: string;
  name_th: string;
  address_th: string;
  hours_th: string;
}

export type BookingStatus = 'confirmed' | 'picked_up' | 'completed' | 'cancelled';

export interface BookingRecord {
  id: number;
  booking_code: string;
  vehicle_id: number;
  vehicle_name?: string;
  vehicle_category?: string;
  vehicle_image?: string;
  pickup_branch: string;
  return_branch: string;
  pickup_at: string;
  return_at: string;
  rental_days: number;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  id_type: 'national_id' | 'passport';
  id_number: string;
  driver_license_no: string;
  driver_license_expiry: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  notes: string;
  pdpa_consent: number;
  addons: string[];
  base_amount: number;
  addons_amount: number;
  deposit_amount: number;
  total_amount: number;
  status: BookingStatus;
  created_at: string;
  updated_at: string;
}

export interface CreateBookingInput {
  vehicle_id: number;
  pickup_branch: string;
  return_branch: string;
  pickup_at: string;
  return_at: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  id_type: 'national_id' | 'passport';
  id_number: string;
  driver_license_no: string;
  driver_license_expiry: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  notes?: string;
  pdpa_consent: boolean;
  addons: string[];
}
