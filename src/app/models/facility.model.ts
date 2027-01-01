export interface Facility {
  company_id: number;
  name: string;
  country_code: string | null;
  country_name: string | null;
}

export interface MetricValue {
  value: number;
  year: number;
}

export interface Buyer {
  company_id: number;
  name: string;
  years: number[];
  public_commitment: string | null;
  sub_brands: string[];
}

export interface FacilityProfile extends Facility {
  open_supply_id: string | null;
  metrics: {
    average_wage: MetricValue | null;
    living_wage_gap: MetricValue | null;
    num_workers: MetricValue | null;
    female_workers: MetricValue | null;
  };
  supplier_of: Buyer[];
}
