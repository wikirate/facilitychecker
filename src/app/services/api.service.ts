import {Injectable} from "@angular/core";
import {HttpClient, HttpParams} from "@angular/common/http";
import {Observable} from "rxjs";
import {environment} from "../../environments/environment";

@Injectable()
export class ApiService {

  constructor(private httpClient: HttpClient) {
  }

  rpc<T>(name: string, args: { [name: string]: string | number } = {}): Observable<T> {
    return this.httpClient.get<T>(`${environment.api.url}/${name}`, {
      params: new HttpParams({fromObject: args}),
      headers: {
        'apikey': environment.api.key,
        'Accept-Profile': environment.api.schema
      }
    });
  }
}
