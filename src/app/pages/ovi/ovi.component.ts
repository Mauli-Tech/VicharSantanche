import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DataService } from 'src/app/services/data.service';
import { DatabaseService } from 'src/app/services/database.service';

function isOviStart(value: unknown): boolean {
  return value === true || value === 1 ||
    (typeof value === 'string' && ['true', '1'].includes(value.trim().toLowerCase()));
}

function hasFollowingShlok(item: any): boolean {
  return isOviStart(item.after_shlok) || isOviStart(item.ovi_start);
}

function normalizeShlokNumber(value: unknown): string {
  const shlokNumber = Number(value);
  return Number.isFinite(shlokNumber) ? String(shlokNumber) : '';
}

@Component({
  selector: 'app-ovi',
  templateUrl: './ovi.component.html',
  styleUrls: ['./ovi.component.scss']
})
export class OviComponent implements OnInit {

  public adhyay_no: number = 0;
  public data: any[] = [];
  public adhyay_name: any;

  // Pagination
  public currentPage: number = 1;
  public itemsPerPage: number = 500;
  public totalItems: number = 0;
  public isLoading: boolean = false;
  public loadError: string | null = null;
  public readonly loadingPlaceholders = [1, 2, 3];

  constructor(
    private route: ActivatedRoute,
    private databaseService: DatabaseService,
    private dataService: DataService
  ) {
    this.route.params.subscribe(
      (params) => (this.adhyay_no = Number(params['adhyay_no']))
    );
    this.adhyay_name = this.dataService.adhyayName[this.adhyay_no];
  }

  ngOnInit(): void {
    this.getData();
  }

  get totalPages(): number {
    return Math.ceil(this.totalItems / this.itemsPerPage);
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  async getData(): Promise<void> {
    this.isLoading = true;
    this.loadError = null;

    try {
      const result = await this.databaseService.getOvi(this.adhyay_no, this.currentPage, this.itemsPerPage);

      if ('error' in result) {
        console.error(result.error);
        this.data = [];
        this.totalItems = 0;
        this.loadError = 'ओव्या लोड करता आल्या नाहीत. कृपया पुन्हा प्रयत्न करा.';
        return;
      }

      this.totalItems = result.count;
      const ovis = result.data;
      const shlokNumbers = Array.from(new Set(
        ovis
          .filter((item: any) => hasFollowingShlok(item) && item.shlok_no !== null && item.shlok_no !== undefined)
          .map((item: any) => Number(item.shlok_no))
          .filter((shlokNo: number) => Number.isFinite(shlokNo))
      ));

      const shlokResult = await this.databaseService.getShloksByNumbers(this.adhyay_no, shlokNumbers);
      if ('error' in shlokResult) {
        console.error(shlokResult.error);
        this.data = ovis;
        this.loadError = 'संबंधित श्लोक लोड करता आले नाहीत.';
        return;
      }

      const shloksByNumber = new Map(
        shlokResult.data.map((shlok: any) => [normalizeShlokNumber(shlok.shlok_no), shlok])
      );

      this.data = ovis.map((item: any) => ({
        ...item,
        precedingShlok: hasFollowingShlok(item)
          ? shloksByNumber.get(normalizeShlokNumber(item.shlok_no))
          : undefined
      }));

      if (this.data.some((item: any) => hasFollowingShlok(item) && !item.precedingShlok)) {
        this.loadError = 'काही ओव्यांसाठी संबंधित श्लोक उपलब्ध नाही.';
      }
    } catch (error) {
      console.error(error);
      this.data = [];
      this.totalItems = 0;
      this.loadError = 'माहिती लोड करताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.';
    } finally {
      this.isLoading = false;
    }
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.currentPage = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      this.getData();
    }
  }

  prevPage(): void {
    this.goToPage(this.currentPage - 1);
  }

  nextPage(): void {
    this.goToPage(this.currentPage + 1);
  }
}