import { DoBootstrap, Injector, NgModule, ProviderToken } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { bootstrapCrtModule, CrtModule } from '@creatio-devkit/common';
import { PivotTableComponent } from './view-elements/pivot-table/pivot-table.component';
import { createCustomElement } from '@angular/elements';
import { AgGridModule } from 'ag-grid-angular';

@CrtModule({
  /* Specify that InputComponent is a view element. */
  viewElements: [PivotTableComponent],
})
@NgModule({
  declarations: [PivotTableComponent],
  imports: [BrowserModule, AgGridModule],
  providers: [],
})
export class AppModule implements DoBootstrap {
  constructor(private _injector: Injector) {}

  ngDoBootstrap(): void {
    const element = createCustomElement(PivotTableComponent, {
      injector: this._injector,
    });
    customElements.define('kbf-pivot-table', element);

    bootstrapCrtModule('kbf_pivot_table_app', AppModule, {
      resolveDependency: (token) =>
        this._injector.get(<ProviderToken<unknown>>token),
    });
  }
}
