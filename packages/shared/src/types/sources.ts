export interface Raw311Record {
  sr_number: string;
  sr_type_desc: string;
  sr_created_date: string;
  sr_updated_date: string;
  sr_status_desc: string;
  sr_location_lat: string;
  sr_location_long: string;
  [key: string]: unknown;
}

export interface RawCrashRecord {
  cris_crash_id: string;
  crash_fatal_fl: boolean;
  crash_sev_id: string; // '0'-'5'
  latitude: string;
  longitude: string;
  crash_timestamp_ct: string; // ISO timestamp in Central Time
  tot_injry_cnt: string;
  death_cnt: string;
  [key: string]: unknown;
}

export interface RawFireIncident {
  traffic_report_id: string;
  traffic_report_status: string; // 'ACTIVE' or 'ARCHIVED'
  latitude: string;
  longitude: string;
  published_date: string;
  [key: string]: unknown;
}
