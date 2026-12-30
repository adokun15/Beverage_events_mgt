export interface IEvent {
  event_id: string;
  user_id: string;
  event_name: string;
  expected_guests: number;
  event_poster_url?: string;
  event_date: Date;
  drinks: string[];
  created_at: Date;
  customer_id: string,
  status:  "pending"
    | "approved"
    | "rejected"
    | "assigned"
    | "in_progress"
    | "completed"
    | "cancelled";
    handled_by?: string,
    rejection_reason?: string | null,
    distributor_phone? : string,
    distributor_email?: string,
    distributor_name?: string,
}

export interface IAssingedEvent {
  event_id: string;
  customer_id: string,
  event_name: string;
  event_date: Date;
  full_name: string,
  phone_number : string,
  email: string,
  created_at: Date;
  updated_at: Date;
  status: "assigned"
  | "in_progress"
  | "completed"
  | "cancelled";
  drinks: string[];
  event_poster_url?: string;
  }
  
/*
export interface IUpdateEvent {
  event_name?: string;
  expected_guests?: number;
  event_poster?: string;
  state?: "drafts" | "pending" | "processing" | "completed" | "cancelled";
  handled_by?: string;
  event_date?: Date;
  drinks?: string[];
}*/

export interface IUpdateEvent {
  event_name?: string;
  expected_guests?: number;
  event_poster_url?: string | null;
  status?:
    | "pending"
    | "approved"
    | "rejected"
    | "assigned"
    | "in_progress"
    | "completed"
    | "cancelled";
  handled_by?: string | null;
  rejection_reason?: string | null;
  event_date?: Date;
}

export interface IManagedEventUpdate {
  status?:
   "pending"
    | "approved"
    | "rejected"
    | "assigned"
    | "in_progress"
    | "completed"
    | "cancelled";
  handled_by?: string | null;
  rejection_reason?: string | null;
}

export interface ICreateEvent {
  event_name: string;
  expected_guests: number;
  event_date: string;
  items: {
    drink_id: string;
    quantity: number;
  }[];
}

export interface IFilterEvents {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: "expected_guests" | "state" | "event_date" | "created_at" | null;
  sortOrder?: "asc" | "desc" | null;
  user?: string;
  status?: "pending"
    | "approved"
    | "rejected"
    | "assigned"
    | "in_progress"
    | "completed"
    | "cancelled";

  price_range_from?: string,
  price_range_to?: string,
  creation_date_from?: string,
  creation_date_to?: string,
  guest_range_from?: string,
  guest_range_to?: string,
  event_date_from?: string,
  event_date_to?: string
  }

