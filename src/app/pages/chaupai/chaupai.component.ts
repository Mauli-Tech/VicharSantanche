import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DataService } from 'src/app/services/data.service';
import { DatabaseService } from 'src/app/services/database.service';

@Component({
  selector: 'app-chaupai',
  templateUrl: './chaupai.component.html',
  styleUrls: ['./chaupai.component.scss']
})
export class ChaupaiComponent implements OnInit {

  public kand_no: number = 0;
  public sopan_no: any
  public data: any;
  public kand_name: any;
  public sopan_name: any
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
      (params) => {
        this.kand_no = Number(params['kand_no'])
        this.sopan_no = params['sopan_no']
      }
    );
    this.kand_name = this.dataService.kandName[this.kand_no];
  }

  ngOnInit(): void {
    this.getData(this.sopan_no);
  }

  async getData(sopan_no: number): Promise<void> {
    this.isLoading = true;
    this.loadError = null;

    try {
      const [chaupaiResult, sopanResult] = await Promise.all([
        this.databaseService.getChaupai(this.kand_no, sopan_no),
        this.databaseService.getSopanDetails(this.kand_no, sopan_no)
      ]);

      if (!Array.isArray(chaupaiResult) || !Array.isArray(sopanResult)) {
        const errorResult = !Array.isArray(chaupaiResult) ? chaupaiResult : sopanResult;
        console.error('Unexpected chaupai or sopan query result:', errorResult);
        this.data = [];
        this.loadError = 'चौपाया लोड करता आल्या नाहीत. कृपया पुन्हा प्रयत्न करा.';
        return;
      }

      this.data = chaupaiResult;
      this.sopan_name = sopanResult[0]?.sopan_name;
    } catch (error) {
      console.error(error);
      this.data = [];
      this.loadError = 'चौपाया लोड करताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.';
    } finally {
      this.isLoading = false;
    }
  }

}
