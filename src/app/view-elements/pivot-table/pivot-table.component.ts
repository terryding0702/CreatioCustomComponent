import { Component, Input, OnInit, ViewEncapsulation } from '@angular/core';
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

        if (item.CreatedOn) {
          const d = new Date(item.CreatedOn);
          const year = d.getFullYear();
          const month = String(d.getMonth() + 1).padStart(2, '0');
          item.CreatedMonthSort = `${year}-${month}`;
        } else {
          item.CreatedMonthSort = '9999-99';
        }

        item.DealStageHeader = 'DEAL STAGE';

        return item;
      });

      this.setupGridConfig(this._reportType);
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
      case 'PCPipelineCount':
        return 'Private Client Pipeline';
      case 'PCPremiumPipeline':
        return 'Private Client Premium Pipeline';
      case 'SteadfastReferrals':
        return 'FY: Referrals received by Adviser by Month (Steadfast Network)';
      case 'SelfGeneratedReferrals':
        return 'FY: Referrals received by Adviser by Month (Self Generated)';
      case 'ExistingClientReferrals':
        return 'FY: Referrals received by Adviser by Month (Existing Clients)';
      case 'FeeRevenue':
        return 'Fee Revenue';
      case 'TakeoverPremiumRevenue':
        return 'Takeover Premium | Revenue YTD';
      case 'NewBusinessPremiumRevenue':
        return 'New Business Premium | Revenue';
      case 'Premium':
      default:
        return 'EB Open Pipeline';
    }
  }

  private setupGridConfig(type: string) {
    this.isPivotMode = false;
    this.rowData = [...this.allData];
    switch (type) {
      case 'StageCount':
        this.setStageCountConfig();
        break;
      case 'StagePremium':
        this.setStagePremiumConfig();
        break;
      case 'PremiumPaidByMonth':
        this.setPremiumPaidByMonthConfig();
        break;
      case 'RevenueByMonth':
        this.setRevenueByMonthConfig();
        break;
      case 'PCPipelineCount':
        this.setPCPipelineCountConfig();
        break;
      case 'PCPremiumPipeline':
        this.setPCPremiumPipelineConfig();
        break;
      case 'SteadfastReferrals':
      case 'SelfGeneratedReferrals':
      case 'ExistingClientReferrals':
        this.setSteadfastReferralsConfig();
        break;
      case 'FeeRevenue':
        this.setFeeRevenueConfig();
        break;
      case 'TakeoverPremiumRevenue':
        this.setTakeoverPremiumRevenueConfig();
        break;
      case 'NewBusinessPremiumRevenue':
        this.setNewBusinessPremiumRevenueConfig();
        break;
      case 'Premium':
      default:
        this.setDefaultPremiumConfig();
        break;
    }
  }

  private monthValueFormatter = (params: ValueFormatterParams) => {
    if (!params.value || params.value === 'Report Total') return params.value;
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
        'Sept',
        'Oct',
        'Nov',
        'Dec',
      ];
      return `${monthNames[mIndex]} ${parts[0]}`;
    }
    return params.value;
  };

  private setStageCountConfig() {
    this.isPivotMode = true;
    this.autoGroupColumnDef = {
      headerName: 'DEAL OWNER',
      minWidth: 180,
      cellRendererParams: { suppressCount: true },
    };
    this.colDefs = [
      { field: 'DealOwner', rowGroup: true, hide: true },
      { field: 'Stage', pivot: true },
      {
        field: 'Id',
        aggFunc: 'count',
        headerName: 'TOTAL',
        valueFormatter: (params) => (params.node?.group ? params.value : ''),
        cellStyle: {
          color: '#00829B',
          'font-weight': 'bold',
          display: 'flex',
          'justify-content': 'center',
        },
      },
    ];
  }

  private setStagePremiumConfig() {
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
      {
        headerName: 'MEASURES',
        headerClass: 'kbf-center-group-header',
        children: [
          {
            field: 'Premium',
            headerName: '(SUM) PREMIUM',
            aggFunc: 'sum',
            valueFormatter: this.currencyFormatter,
            cellStyle: { color: '#00829B', 'font-weight': 'bold' },
          },
          {
            field: 'Revenue',
            headerName: '(SUM) REVENUE',
            aggFunc: 'sum',
            valueFormatter: this.currencyFormatter,
            cellStyle: { color: '#00829B', 'font-weight': 'bold' },
          },
        ],
      },
    ];
  }

  private setPremiumPaidByMonthConfig() {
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
        valueFormatter: this.monthValueFormatter,
      }, // 👈 复用公共方法
      {
        field: 'Premium',
        headerName: '(SUM) PREMIUM',
        aggFunc: 'sum',
        valueFormatter: this.currencyFormatter,
        cellStyle: { color: '#00829B', 'font-weight': 'bold' },
      },
    ];
  }

  private setRevenueByMonthConfig() {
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
        valueFormatter: this.monthValueFormatter,
      },
      {
        field: 'Revenue',
        headerName: '(SUM) REVENUE',
        aggFunc: 'sum',
        valueFormatter: this.currencyFormatter,
        cellStyle: { color: '#00829B', 'font-weight': 'bold' },
      },
    ];
  }

  // Private Client Pipeline
  private setPCPipelineCountConfig() {
    this.isPivotMode = true;
    this.autoGroupColumnDef = {
      headerName: 'CREATE DATE',
      minWidth: 150,
      cellRendererParams: {
        suppressCount: true,
        grandTotalRowText: 'Report Total',
      },
    };
    this.colDefs = [
      {
        field: 'CreatedMonthSort',
        rowGroup: true,
        hide: true,
        sort: 'asc',
        valueFormatter: this.monthValueFormatter,
      },
      { field: 'Stage', pivot: true },
      {
        field: 'Id',
        aggFunc: 'count',
        headerName: '',
        valueFormatter: (params) => {
          if (params.node && !params.node.group) return '';
          return params.value === undefined || params.value === null
            ? '0'
            : params.value; // 无数据补0
        },
        cellStyle: {
          color: '#00829B',
          'font-weight': 'bold',
          display: 'flex',
          'justify-content': 'center',
        },
      },
    ];
  }

  // Private Client Premium Pipeline

  private setPCPremiumPipelineConfig() {
    this.isPivotMode = false;

    this.autoGroupColumnDef = {
      headerName: 'DEAL OWNER',
      minWidth: 150,
      cellRendererParams: {
        suppressCount: true,
        grandTotalRowText: 'Report Total',
      },
    };

    const uniqueStages = Array.from(
      new Set(
        this.allData
          .map((item) => item.Stage)
          .filter((stage) => stage && stage.trim() !== '')
      )
    ).sort();

    const stageChildren = uniqueStages.map((stage) => {
      return {
        field: stage,
        headerName: stage,
        aggFunc: 'sum',
        valueFormatter: (params: ValueFormatterParams) => {
          if (params.node && !params.node.group) return '';
          const val = params.value || 0;
          return val === 0
            ? '0'
            : val.toLocaleString('en-AU', { maximumFractionDigits: 0 });
        },
        cellStyle: {
          color: '#00829B',
          'font-weight': 'bold',
          display: 'flex',
          'justify-content': 'flex-end',
          'padding-right': '15px',
        },
      };
    });

    this.colDefs = [
      { field: 'DealOwner', rowGroup: true, hide: true },
      {
        headerName: 'DEAL STAGE',
        headerClass: 'kbf-center-group-header',
        children: stageChildren,
      },
    ];

    // 4. 数据拍平逻辑
    const flattenedMap = new Map();

    this.allData.forEach((item) => {
      if (!item.DealOwner || !item.Stage || item.Stage.trim() === '') return;

      if (!flattenedMap.has(item.DealOwner)) {
        const newRow: any = { DealOwner: item.DealOwner };
        uniqueStages.forEach((s) => (newRow[s] = 0));
        flattenedMap.set(item.DealOwner, newRow);
      }

      const row = flattenedMap.get(item.DealOwner);
      row[item.Stage] += item.Premium || 0;
    });

    this.rowData = Array.from(flattenedMap.values());

    if (this.gridApi) {
      this.gridApi.setColumnDefs(this.colDefs);
    }
  }

  private setDefaultPremiumConfig() {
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
            cellStyle: { color: '#00829B', 'font-weight': 'bold' },
          },
          {
            field: 'Revenue',
            headerName: '(SUM) REVENUE',
            aggFunc: 'sum',
            valueFormatter: this.currencyFormatter,
            cellStyle: { color: '#00829B', 'font-weight': 'bold' },
          },
        ],
      },
    ];
  }

  // PC Steadfast
  private setSteadfastReferralsConfig() {
    this.isPivotMode = false;

    this.autoGroupColumnDef = {
      headerName: 'DEAL OWNER',
      minWidth: 150,
      cellRendererParams: {
        suppressCount: true,
        grandTotalRowText: 'Report Total',
      },
    };

    const uniqueMonths = Array.from(
      new Set(
        this.allData
          .map((item) => item.CreatedMonthSort)
          .filter((m) => m && m !== '9999-99')
      )
    ).sort();

    const monthChildren = uniqueMonths.map((monthSort) => {
      const displayMonth = this.monthValueFormatter({
        value: monthSort,
      } as any).toUpperCase();

      return {
        field: monthSort,
        headerName: displayMonth,
        aggFunc: 'sum',
        valueFormatter: (params: ValueFormatterParams) => {
          if (params.node && !params.node.group) return '';
          return params.value ? params.value.toString() : '0';
        },
        cellStyle: {
          color: '#00829B',
          'font-weight': 'bold',
          display: 'flex',
          'justify-content': 'flex-end',
          'padding-right': '15px',
        },
      };
    });

    this.colDefs = [
      { field: 'DealOwner', rowGroup: true, hide: true },
      {
        headerName: 'CREATE DATE - MONTHLY',
        headerClass: 'kbf-center-group-header',
        children: monthChildren,
      },
      {
        field: 'RowTotal',
        headerName: 'TOTAL',
        aggFunc: 'sum',
        valueFormatter: (params: ValueFormatterParams) => {
          if (params.node && !params.node.group) return '';
          return params.value ? params.value.toString() : '0';
        },
        cellStyle: {
          color: '#00829B',
          'font-weight': 'bold',
          display: 'flex',
          'justify-content': 'flex-end',
          'padding-right': '15px',
        },
      },
    ];

    const flattenedMap = new Map();

    this.allData.forEach((item) => {
      if (
        !item.DealOwner ||
        !item.CreatedMonthSort ||
        item.CreatedMonthSort === '9999-99'
      )
        return;

      if (!flattenedMap.has(item.DealOwner)) {
        const newRow: any = { DealOwner: item.DealOwner, RowTotal: 0 };
        uniqueMonths.forEach((m) => (newRow[m] = 0));
        flattenedMap.set(item.DealOwner, newRow);
      }

      const row = flattenedMap.get(item.DealOwner);
      row[item.CreatedMonthSort] += 1;
      row.RowTotal += 1;
    });

    this.rowData = Array.from(flattenedMap.values());

    if (this.gridApi) {
      this.gridApi.setColumnDefs(this.colDefs);
    }
  }

  // Fee Amount
  private setFeeRevenueConfig() {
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
      {
        field: 'FeeAmount',
        headerName: 'FEE AMOUNT',
        aggFunc: 'sum',
        valueFormatter: (params: ValueFormatterParams) => {
          if (!params.value) return '0';
          return params.value.toLocaleString('en-AU', {
            maximumFractionDigits: 0,
          });
        },
        cellStyle: {
          color: '#00829B',
          'font-weight': 'bold',
          display: 'flex',
          'justify-content': 'flex-start',
          'padding-right': '15px',
        },
      },
    ];
  }

  // Takeover Premium | Revenue YTD
  private setTakeoverPremiumRevenueConfig() {
    this.isPivotMode = false;

    this.autoGroupColumnDef = {
      headerName: 'DEAL OWNER',
      minWidth: 200,
      cellRendererParams: {
        suppressCount: true,
        grandTotalRowText: 'Report Total',
      },
    };

    const intNumberFormatter = (params: ValueFormatterParams) => {
      if (!params.value) return '0';
      return params.value.toLocaleString('en-AU', { maximumFractionDigits: 0 });
    };

    const measureStyle = {
      color: '#00829B',
      'font-weight': 'bold',
      display: 'flex',
      'justify-content': 'flex-start',
      'padding-right': '15px',
    };

    this.colDefs = [
      { field: 'DealOwner', rowGroup: true, hide: true },
      {
        headerName: 'MEASURES',
        headerClass: 'kbf-center-group-header',
        children: [
          {
            field: 'Premium',
            headerName: 'PREMIUM',
            aggFunc: 'sum',
            valueFormatter: intNumberFormatter,
            cellStyle: measureStyle,
          },
          {
            field: 'Revenue',
            headerName: 'REVENUE',
            aggFunc: 'sum',
            valueFormatter: intNumberFormatter,
            cellStyle: measureStyle,
          },
        ],
      },
    ];
  }

  // New Business
  private setNewBusinessPremiumRevenueConfig() {
    this.isPivotMode = false;

    this.autoGroupColumnDef = {
      headerName: 'DEAL OWNER',
      minWidth: 200,
      cellRendererParams: {
        suppressCount: true,
        grandTotalRowText: 'Report Total',
      },
    };

    const intNumberFormatter = (params: ValueFormatterParams) => {
      if (params.node && !params.node.group) return '';
      const val = params.value || 0;
      return val === 0
        ? '0'
        : val.toLocaleString('en-AU', { maximumFractionDigits: 0 });
    };

    const measureStyle = {
      color: '#00829B',
      'font-weight': 'bold',
      display: 'flex',
      'justify-content': 'flex-end',
      'padding-right': '15px',
    };

    const uniqueDealTypes = Array.from(
      new Set(
        this.allData
          .map((item) => item.DealType)
          .filter((type) => type && type.trim() !== '')
      )
    ).sort();

    const dealTypeChildren = uniqueDealTypes.map((dealType) => {
      return {
        headerName: dealType.toUpperCase(),
        headerClass: 'kbf-center-group-header',
        children: [
          {
            field: `Premium_${dealType}`,
            headerName: 'PREMIUM',
            aggFunc: 'sum',
            valueFormatter: intNumberFormatter,
            cellStyle: measureStyle,
          },
          {
            field: `Revenue_${dealType}`,
            headerName: 'REVENUE',
            aggFunc: 'sum',
            valueFormatter: intNumberFormatter,
            cellStyle: measureStyle,
          },
        ],
      };
    });

    this.colDefs = [
      { field: 'DealOwner', rowGroup: true, hide: true },
      {
        headerName: 'DEAL TYPE',
        headerClass: 'kbf-center-group-header',
        children: dealTypeChildren,
      },
    ];

    const flattenedMap = new Map();

    this.allData.forEach((item) => {
      if (!item.DealOwner || !item.DealType || item.DealType.trim() === '')
        return;

      if (!flattenedMap.has(item.DealOwner)) {
        const newRow: any = { DealOwner: item.DealOwner };

        uniqueDealTypes.forEach((dt) => {
          newRow[`Premium_${dt}`] = 0;
          newRow[`Revenue_${dt}`] = 0;
        });
        flattenedMap.set(item.DealOwner, newRow);
      }

      const row = flattenedMap.get(item.DealOwner);
      row[`Premium_${item.DealType}`] += item.Premium || 0;
      row[`Revenue_${item.DealType}`] += item.Revenue || 0;
    });

    this.rowData = Array.from(flattenedMap.values());

    if (this.gridApi) {
      this.gridApi.setColumnDefs(this.colDefs);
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
