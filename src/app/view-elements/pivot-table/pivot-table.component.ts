// import {
//   Component,
//   Input,
//   OnInit,
//   SimpleChanges,
//   ViewEncapsulation,
// } from '@angular/core';
// import { CrtViewElement, CrtInput } from '@creatio-devkit/common';

// import {
//   ColDef,
//   ColGroupDef,
//   GridApi,
//   GridReadyEvent,
//   ValueFormatterParams,
// } from 'ag-grid-community';

// import 'ag-grid-enterprise';

// @Component({
//   selector: 'kbf-pivot-table',
//   templateUrl: './pivot-table.component.html',
//   styleUrls: ['./pivot-table.component.scss'],
//   encapsulation: ViewEncapsulation.None,
// })
// @CrtViewElement({
//   selector: 'kbf-pivot-table',
//   type: 'kbf.PivotTable',
// })
// export class PivotTableComponent implements OnInit {
//   @Input()
//   @CrtInput()
//   public pivotData: any[] = [];

//   private gridApi!: GridApi;

//   private allData: any[] = [];
//   public rowData: any[] = [];

//   public autoGroupColumnDef: ColDef = {
//     headerName: 'DEAL OWNER',
//     minWidth: 200,
//     cellRendererParams: {
//       suppressCount: true, // ("Terry (3)")
//       grandTotalRowText: 'Report Total',
//     },
//   };

//   public colDefs: (ColDef | ColGroupDef)[] = [
//     {
//       field: 'DealOwner',
//       rowGroup: true,
//       hide: true,
//     },
//     {
//       field: 'DealName',
//       headerName: 'DEAL NAME',
//       minWidth: 250,
//     },
//     {
//       headerName: 'MEASURES',
//       headerClass: 'kbf-center-group-header',
//       children: [
//         {
//           field: 'Premium',
//           headerName: '(SUM) PREMIUM',
//           aggFunc: 'sum',
//           valueFormatter: this.currencyFormatter,
//         },
//         {
//           field: 'Revenue',
//           headerName: '(SUM) REVENUE',
//           aggFunc: 'sum',
//           valueFormatter: this.currencyFormatter,
//         },
//       ],
//     },
//     // {
//     //   field: 'Premium',
//     //   headerName: '(SUM) PREMIUM',
//     //   aggFunc: 'sum',
//     //   valueFormatter: this.currencyFormatter,
//     // },
//     // {
//     //   field: 'Revenue',
//     //   headerName: '(SUM) REVENUE',
//     //   aggFunc: 'sum',
//     //   valueFormatter: this.currencyFormatter,
//     // },
//   ];

//   public defaultColDef: ColDef = {
//     flex: 1,
//     minWidth: 100,
//     resizable: true,
//     sortable: true,
//     filter: true,
//   };

//   constructor() {}
//   ngOnInit(): void {}

//   ngOnChanges(changes: SimpleChanges): void {
//     if (changes['pivotData'] && changes['pivotData'].currentValue) {
//       this.rowData = changes['pivotData'].currentValue;

//       this.allData = changes['pivotData'].currentValue;
//       this.rowData = [...this.allData];
//       console.log('AG-Grid RowData loaded:', this.rowData, this.allData);
//     }
//   }

//   public onGridReady(params: GridReadyEvent) {
//     this.gridApi = params.api;
//   }

//   public onStageChange(event: Event) {
//     const selectedStage = (event.target as HTMLSelectElement).value;

//     if (selectedStage === 'All') {
//       this.rowData = [...this.allData];
//     } else {
//       this.rowData = this.allData.filter(
//         (item) => item.Stage === selectedStage
//       );
//     }
//   }

//   public exportToExcel() {
//     if (this.gridApi) {
//       this.gridApi.exportDataAsExcel({
//         fileName: 'Premium_Pivot_Export.xlsx',
//       });
//     }
//   }

//   private currencyFormatter(params: ValueFormatterParams) {
//     if (!params.value) return 'A$0.00';

//     return (
//       'A$' +
//       params.value.toLocaleString('en-AU', {
//         minimumFractionDigits: 2,
//         maximumFractionDigits: 2,
//       })
//     );
//   }
// }

import {
  Component,
  Input,
  OnInit,
  SimpleChanges,
  ViewEncapsulation,
} from '@angular/core';
import { CrtViewElement, CrtInput } from '@creatio-devkit/common';

import {
  ColDef,
  ColGroupDef,
  GridApi,
  GridReadyEvent,
  ValueFormatterParams,
} from 'ag-grid-community';

import 'ag-grid-enterprise';

@Component({
  selector: 'kbf-pivot-table',
  templateUrl: './pivot-table.component.html',
  styleUrls: ['./pivot-table.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
@CrtViewElement({
  selector: 'kbf-pivot-table',
  type: 'kbf.PivotTable',
})
export class PivotTableComponent implements OnInit {
  // @Input()
  // @CrtInput()
  // public reportType: string = 'Premium';

  // @Input()
  // @CrtInput()
  // public pivotData: any[] = [];

  private _reportType: string = 'Premium';

  @Input()
  @CrtInput()
  public set reportType(value: string) {
    this._reportType = value || 'Premium';
    this.setupGridConfig(this._reportType);
  }
  public get reportType(): string {
    return this._reportType;
  }

  @Input()
  @CrtInput()
  public set pivotData(value: any[]) {
    if (value) {
      this.allData = value.map((item) => {
        if (item.DepositPaidDate) {
          const d = new Date(item.DepositPaidDate);
          const year = d.getFullYear();
          const month = String(d.getMonth() + 1).padStart(2, '0');
          item.DepositMonthSort = `${year}-${month}`;
        } else {
          item.DepositMonthSort = '9999-99';
        }
        return item;
      });

      if (this.colDefs.length === 0) {
        this.setupGridConfig(this._reportType);
      }
      this.rowData = [...this.allData];
    }
  }

  private gridApi!: GridApi;

  private allData: any[] = [];
  public rowData: any[] = [];

  public isPivotMode: boolean = false;
  public tableName: string = '';

  public autoGroupColumnDef: ColDef = {};
  public colDefs: (ColDef | ColGroupDef)[] = [];

  public defaultColDef: ColDef = {
    flex: 1,
    minWidth: 100,
    resizable: true,
    sortable: true,
    filter: true,
  };

  constructor() {}
  ngOnInit(): void {}

  // ngOnChanges(changes: SimpleChanges): void {
  //   if (changes['reportType'] && changes['reportType'].currentValue) {
  //     this.setupGridConfig(changes['reportType'].currentValue);
  //   }

  //   if (changes['pivotData'] && changes['pivotData'].currentValue) {
  //     if (this.colDefs.length === 0) {
  //       this.setupGridConfig(this.reportType);
  //     }
  //     this.allData = changes['pivotData'].currentValue;
  //     this.rowData = [...this.allData];
  //     console.log('AG-Grid RowData loaded:', this.rowData, this.allData);
  //   }
  // }

  public get tableTitle(): string {
    switch (this.reportType) {
      case 'StageCount':
        return 'EB Open Pipeline Count';
      case 'StagePremium':
        return 'EB Open Pipeline Premium';
      case 'PremiumPaidByMonth':
        return 'FY: EB New Business Premium Paid by Month';
      case 'RevenueByMonth':
        return 'FY: EB New Business Revenue by Month';
      case 'OnRiskDepositPaid':
        return 'FY: EB On Risk - Deposit Paid by Month by Client';
      case 'Premium':
      default:
        return 'EB Open Pipeline';
    }
  }

  private setupGridConfig(type: string) {
    if (type === 'StageCount') {
      this.isPivotMode = true;

      this.autoGroupColumnDef = {
        headerName: 'DEAL OWNER',
        minWidth: 180,
        cellRendererParams: {
          suppressCount: true,
        },
      };

      this.colDefs = [
        { field: 'DealOwner', rowGroup: true, hide: true },
        { field: 'Stage', pivot: true },
        {
          field: 'Id',
          aggFunc: 'count',
          headerName: 'TOTAL',
          valueFormatter: (params: ValueFormatterParams) => {
            return params.node?.group ? params.value : '';
          },
          cellStyle: {
            color: '#00829B',
            'font-weight': 'bold',
            display: 'flex',
            'justify-content': 'center',
          },
        },
      ];
    } else if (type === 'StagePremium') {
      // ========= EB Pipeline =========
      this.isPivotMode = false;

      this.autoGroupColumnDef = {
        headerName: 'DEAL STAGE',
        minWidth: 350,
        cellRendererParams: {
          suppressCount: true,
          grandTotalRowText: 'Report Total',
        },
      };

      this.colDefs = [
        { field: 'Stage', rowGroup: true, hide: true },
        // { field: 'DealName', headerName: 'DEAL NAME', minWidth: 250 },
        {
          headerName: 'MEASURES',
          headerClass: 'kbf-center-group-header',
          children: [
            {
              field: 'Premium',
              headerName: '(SUM) PREMIUM',
              aggFunc: 'sum',
              valueFormatter: this.currencyFormatter,
              cellStyle: {
                color: '#00829B',
                'font-weight': 'bold',
              },
            },
            {
              field: 'Revenue',
              headerName: '(SUM) REVENUE',
              aggFunc: 'sum',
              valueFormatter: this.currencyFormatter,
              cellStyle: {
                color: '#00829B',
                'font-weight': 'bold',
              },
            },
          ],
        },
      ];
    } else if (type === 'PremiumPaidByMonth') {
      // ========= FY Premium =========
      this.isPivotMode = false;

      this.autoGroupColumnDef = {
        headerName: 'PREMIUM PAID DATE',
        minWidth: 250,
        cellRendererParams: {
          suppressCount: true,
          grandTotalRowText: 'Report Total',
        },
      };

      this.colDefs = [
        {
          field: 'DepositMonthSort',
          rowGroup: true,
          hide: true,
          sort: 'asc',
          valueFormatter: (params: ValueFormatterParams) => {
            if (params.value === 'Report Total' || !params.value)
              return params.value;
            if (params.value === '9999-99') return 'No Date';

            const parts = params.value.split('-');
            if (parts.length === 2) {
              const mIndex = parseInt(parts[1], 10) - 1;
              const monthNames = [
                'Jan',
                'Feb',
                'Mar',
                'Apr',
                'May',
                'Jun',
                'Jul',
                'Aug',
                'Sep',
                'Oct',
                'Nov',
                'Dec',
              ];
              return `${monthNames[mIndex]} ${parts[0]}`;
            }
            return params.value;
          },
        },
        {
          field: 'Premium',
          headerName: '(SUM) PREMIUM',
          aggFunc: 'sum',
          valueFormatter: this.currencyFormatter,
          cellStyle: {
            color: '#00829B',
            'font-weight': 'bold',
          },
        },
      ];
    } else if (type === 'RevenueByMonth') {
      // ========= FY Revenue =========
      this.isPivotMode = false;

      this.autoGroupColumnDef = {
        headerName: 'PREMIUM PAID DATE',
        minWidth: 250,
        cellRendererParams: {
          suppressCount: true,
          grandTotalRowText: 'Report Total',
        },
      };

      this.colDefs = [
        {
          field: 'DepositMonthSort',
          rowGroup: true,
          hide: true,
          sort: 'asc',
          valueFormatter: (params: ValueFormatterParams) => {
            if (!params.value) return '';
            if (params.value === '9999-99') return 'No Date';

            const parts = params.value.split('-');
            if (parts.length === 2) {
              const mIndex = parseInt(parts[1], 10) - 1;
              const monthNames = [
                'Jan',
                'Feb',
                'Mar',
                'Apr',
                'May',
                'Jun',
                'Jul',
                'Aug',
                'Sep',
                'Oct',
                'Nov',
                'Dec',
              ];
              return `${monthNames[mIndex]} ${parts[0]}`;
            }
            return params.value;
          },
        },
        {
          field: 'Revenue',
          headerName: '(SUM) REVENUE',
          aggFunc: 'sum',
          valueFormatter: this.currencyFormatter,
          cellStyle: {
            color: '#00829B',
            'font-weight': 'bold',
          },
        },
      ];
    } else {
      this.isPivotMode = false;

      this.autoGroupColumnDef = {
        headerName: 'DEAL OWNER',
        minWidth: 200,
        cellRendererParams: {
          suppressCount: true,
          grandTotalRowText: 'Report Total',
        },
      };

      this.colDefs = [
        { field: 'DealOwner', rowGroup: true, hide: true },
        { field: 'DealName', headerName: 'DEAL NAME', minWidth: 250 },
        {
          headerName: 'MEASURES',
          headerClass: 'kbf-center-group-header',
          children: [
            {
              field: 'Premium',
              headerName: '(SUM) PREMIUM',
              aggFunc: 'sum',
              valueFormatter: this.currencyFormatter,
              cellStyle: {
                color: '#00829B',
                'font-weight': 'bold',
              },
            },
            {
              field: 'Revenue',
              headerName: '(SUM) REVENUE',
              aggFunc: 'sum',
              valueFormatter: this.currencyFormatter,
              cellStyle: {
                color: '#00829B',
                'font-weight': 'bold',
              },
            },
          ],
        },
      ];
    }
  }

  public onGridReady(params: GridReadyEvent) {
    this.gridApi = params.api;
  }

  public onStageChange(event: Event) {
    const selectedStage = (event.target as HTMLSelectElement).value;

    if (selectedStage === 'All') {
      this.rowData = [...this.allData];
    } else {
      this.rowData = this.allData.filter(
        (item) => item.Stage === selectedStage
      );
    }
  }

  public exportToExcel() {
    if (this.gridApi) {
      this.gridApi.exportDataAsExcel({
        fileName: 'Premium_Pivot_Export.xlsx',
      });
    }
  }

  private currencyFormatter(params: ValueFormatterParams) {
    if (!params.value) return 'A$0.00';

    return (
      'A$' +
      params.value.toLocaleString('en-AU', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    );
  }
}
