import {ChangeDetectorRef, Component, DestroyRef, inject, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {takeUntilDestroyed} from "@angular/core/rxjs-interop";
import {
  faArrowsLeftRightToLine,
  faBalanceScaleRight,
  faBuildingUser,
  faHandHoldingDollar, faMars, faMoneyCheckDollar,
  faVenus,
  faVenusMars,
  faArrowUpRightFromSquare
} from "@fortawesome/free-solid-svg-icons";
import {Country} from "../models/country.model";
import {Facility, FacilityProfile} from "../models/facility.model";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  Observable,
  of,
  OperatorFunction,
  Subject,
  switchMap,
  takeUntil
} from "rxjs";
import {CountryService} from "../services/country.service";
import {FacilitiesService} from "../services/facilities.service";
import {ChartsService} from "../services/charts.service";
import {ActivatedRoute} from "@angular/router";
import {TranslateService} from "@ngx-translate/core";
import {environment} from "../../environments/environment";

interface Query {
  term: string;
  country: string;
  page: number;
}

@Component({
    selector: 'widget',
    templateUrl: './widget.component.html',
    styleUrls: ['./widget.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WidgetComponent implements OnInit {

  wageIcon = faHandHoldingDollar;
  wageGapIcon = faBalanceScaleRight;
  workersIcon = faBuildingUser;
  genderIcon = faVenusMars;
  femaleIcon = faVenus;
  maleIcon = faMars;
  actualWageIcon = faMoneyCheckDollar
  gapIcon = faArrowsLeftRightToLine
  externalLinkIcon = faArrowUpRightFromSquare;

  title = 'FASHION FACILITY CHECKER';
  searchTerm = '';
  submittedTerm = '';
  // Country code, or '' for all countries
  selectedCountry = '';
  page = 1;
  pageSize = 10;
  countries: Country[] = [];
  facilities: Facility[] = [];
  // The total is unknown: a full page means there may be another one
  hasNextPage = false;
  loading = true;
  loadError = false;
  profiles: { [companyId: number]: FacilityProfile } = {};
  profileErrors: { [companyId: number]: boolean } = {};
  view: string = 'default'
  wikirateUrl = environment.wikirateUrl;

  private requestedProfiles = new Set<number>();
  private results$ = new Subject<Query>();
  // Emits when the listed facilities are replaced
  private listReplaced$ = new Subject<void>();
  private destroyRef = inject(DestroyRef);

  suggest: OperatorFunction<string, readonly string[]> = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(250),
      distinctUntilChanged(),
      switchMap(term => term.trim().length < 2 ? of([])
        : this.facilitiesService.suggest(term, this.selectedCountry).pipe(catchError(() => of([]))))
    )

  constructor(private countryService: CountryService,
              private facilitiesService: FacilitiesService,
              private charts: ChartsService,
              private route: ActivatedRoute,
              private changeDetector: ChangeDetectorRef,
              public translate: TranslateService) {
  }

  get selectedCountryName(): string {
    return this.countries.find(c => c.country_code === this.selectedCountry)?.country_name ?? this.selectedCountry;
  }

  ngOnInit(): void {
    this.route.queryParams
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(params => {
          this.view = params['view'];
        }
      );

    this.countryService.getCountries()
      .pipe(catchError(() => of([])), takeUntilDestroyed(this.destroyRef))
      .subscribe(countries => this.countries = countries);

    // switchMap drops the response of an outdated search
    this.results$.pipe(
      switchMap(({term, country, page}) => this.facilitiesService.getFacilities(term, country, page).pipe(
        catchError(() => of(null))
      )),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(facilities => this.showFacilities(facilities));

    this.onSearch();
  }

  clear() {
    this.selectedCountry = '';
    this.searchTerm = '';
    this.onSearch();
  }

  onSearch() {
    this.page = 1;
    this.submittedTerm = this.searchTerm.trim();
    this.loadPage();
  }

  goToPage(page: number) {
    this.page = page;
    this.loadPage();
  }

  loadPage() {
    this.loading = true;
    this.results$.next({term: this.submittedTerm, country: this.selectedCountry, page: this.page});
  }

  onMoreDetails(companyId: number) {
    if (this.requestedProfiles.has(companyId)) {
      return;
    }
    this.requestedProfiles.add(companyId);
    this.profileErrors[companyId] = false;

    this.facilitiesService.getProfile(companyId)
      .pipe(takeUntil(this.listReplaced$), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: profile => {
          this.profiles[companyId] = profile;
          // The chart containers must be in the page before drawing
          this.changeDetector.detectChanges();
          this.drawCharts(profile);
        },
        error: () => {
          this.profileErrors[companyId] = true;
          // Allow another attempt the next time the row is clicked
          this.requestedProfiles.delete(companyId);
        }
      });
  }

  private showFacilities(facilities: Facility[] | null) {
    // The previous page was full but also the last one: stay on it
    if (facilities?.length === 0 && this.page > 1) {
      this.page--;
      this.hasNextPage = false;
      this.loading = false;
      return;
    }

    this.listReplaced$.next();
    this.requestedProfiles.clear();
    this.profiles = {};
    this.profileErrors = {};
    this.loading = false;
    this.loadError = facilities === null;
    this.facilities = facilities ?? [];
    this.hasNextPage = this.facilities.length === this.pageSize;

    // A search by OS ID ignores the selected country
    if (this.selectedCountry !== '' && this.facilities.some(f => f.country_code !== this.selectedCountry)) {
      this.selectedCountry = '';
    }
  }

  private drawCharts(profile: FacilityProfile) {
    const {female_workers, living_wage_gap} = profile.metrics;

    if (female_workers) {
      const female = Math.round(female_workers.value);
      this.charts.drawPieChart("Male & Female workers", "div#workers-pie-" + profile.company_id,
        [{name: "Female workers", value: female}, {name: "Male workers", value: 100 - female}],
        70, 70, ["#c6dcee", "#72a8d6"], {
          renderer: "svg", actions: false
        })
    }

    if (living_wage_gap) {
      this.charts.drawBarChart("Living Wage Gap", "div#wage-gap-pie-" + profile.company_id,
        [{name: "Actual", value: Math.round(living_wage_gap.value) / 100}, {name: ["Living", "wage"], value: 1}],
        90, 65, ["#72a8d6", "#27282a"], {
          renderer: "svg", actions: false
        })
    }
  }
}
