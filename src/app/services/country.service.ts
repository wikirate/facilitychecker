import {Injectable} from "@angular/core";
import {Observable} from "rxjs";
import {ApiService} from "./api.service";
import {Country} from "../models/country.model";

@Injectable()
export class CountryService {

  constructor(private api: ApiService) {
  }

  getCountries(): Observable<Country[]> {
    return this.api.rpc<Country[]>('ffc_counts_of_facilities_by_country');
  }
}
