import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DataService } from 'src/app/services/data.service';
import { DatabaseService } from 'src/app/services/database.service';

@Component({
  selector: 'app-sopan',
  templateUrl: './sopan.component.html',
  styleUrls: ['./sopan.component.scss']
})
export class SopanComponent implements OnInit {

  public kand_no: number = 0;
  public data: any[] = [];
  public kand_name: any;
  public isLoading: boolean = false;
  public loadError: string | null = null;
  public readonly loadingPlaceholders = [1, 2, 3];

  constructor(
    private route: ActivatedRoute,
    private databaseService: DatabaseService,
    private dataService: DataService,
    private router: Router
  ) {
    this.route.params.subscribe(
      (params) => (this.kand_no = Number(params['kand_no']))
    );
    this.kand_name = this.dataService.kandName[this.kand_no];
  }

  ngOnInit(): void {
    this.getData(this.kand_no);
  }

  async getData(kand_no: number): Promise<void> {
    this.isLoading = true;
    this.loadError = null;

    try {
      const result = await this.databaseService.getSopan(kand_no);
      if (!Array.isArray(result)) {
        console.error('Unexpected sopan query result:', result);
        this.data = [];
        this.loadError = 'सोपान लोड करता आले नाहीत. कृपया पुन्हा प्रयत्न करा.';
        return;
      }

      this.data = result;
    } catch (error) {
      console.error(error);
      this.data = [];
      this.loadError = 'सोपान लोड करताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.';
    } finally {
      this.isLoading = false;
    }
  }

  openChaupaiPage(sopan_no: any) {
    this.router.navigate([`shriramcharitmanas/kand/${this.kand_no}/${sopan_no}`])
  }

}
