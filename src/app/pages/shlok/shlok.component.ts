import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DataService } from 'src/app/services/data.service';
import { DatabaseService } from 'src/app/services/database.service';

@Component({
  selector: 'app-shlok',
  templateUrl: './shlok.component.html',
  styleUrls: ['./shlok.component.scss'],
})
export class ShlokComponent implements OnInit {
  public adhyay_no: number = 0;
  public data: any[] = [];
  public adhyay_name: any;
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
    this.getData(this.adhyay_no);
  }

  async getData(adhyay_no: number): Promise<void> {
    this.isLoading = true;
    this.loadError = null;

    try {
      const result = await this.databaseService.getAdhyay(adhyay_no);
      if (!Array.isArray(result)) {
        console.error('Unexpected shlok query result:', result);
        this.data = [];
        this.loadError = 'श्लोक लोड करता आले नाहीत. कृपया पुन्हा प्रयत्न करा.';
        return;
      }

      this.data = result;
    } catch (error) {
      console.error(error);
      this.data = [];
      this.loadError = 'श्लोक लोड करताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.';
    } finally {
      this.isLoading = false;
    }
  }
}
