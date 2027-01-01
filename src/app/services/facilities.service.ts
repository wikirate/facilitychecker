import {Injectable} from "@angular/core";
import {map, Observable} from "rxjs";
import {ApiService} from "./api.service";
import {Facility, FacilityProfile} from "../models/facility.model";

@Injectable()
export class FacilitiesService {

  constructor(private api: ApiService) {
  }

  getFacilities(term: string, countryCode: string, page: number): Observable<Facility[]> {
    return this.api.rpc<Facility[]>('ffc_search_facilities', {
      p_q: term,
      p_country_code: countryCode,
      p_page: page
    });
  }

  suggest(term: string, countryCode: string): Observable<string[]> {
    return this.getFacilities(term, countryCode, 1).pipe(
      map(facilities => [...new Set(facilities.map(f => f.name))])
    );
  }

  getProfile(companyId: number): Observable<FacilityProfile> {
    return this.api.rpc<FacilityProfile>('ffc_facility_profile', {p_company_id: companyId});
  }
}
