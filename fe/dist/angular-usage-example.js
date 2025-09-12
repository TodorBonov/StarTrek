// 🔥 Example: How to use Angular Bridge in your main Angular application
// This shows how to listen for data from the overlay and update your main app

// Example 1: Simple listener in Angular component
class ExampleComponent {
  constructor() {
    // Listen for new results from overlay
    if (window.angularApp) {
      window.angularApp.addListener((data) => {
        console.log('🎯 Angular Component: Received new data:', data);
        this.updateMainTable(data);
      });
    }
  }
  
  updateMainTable(data) {
    // Update your main Angular table with the new data
    console.log('📊 Updating main table with:', data.columns.length, 'columns and', data.rows.length, 'rows');
    
    // Example: Update table data
    this.tableData = data.rows;
    this.tableColumns = data.columns;
    this.totalRows = data.totalRows;
    
    // Example: Update pagination
    this.updatePagination(data.totalRows);
    
    // Example: Show success message
    this.showNotification(`Data updated: ${data.totalRows} rows received`);
    
    // Trigger Angular change detection if needed
    this.cd.detectChanges();
  }
  
  updatePagination(totalRows) {
    // Update pagination controls
    this.totalItems = totalRows;
    this.currentPage = 1;
    this.itemsPerPage = 5;
    this.totalPages = Math.ceil(totalRows / this.itemsPerPage);
  }
  
  showNotification(message) {
    // Show success/update notification
    console.log('✅', message);
  }
}

// Example 2: Service-based approach
class DataService {
  constructor() {
    this.resultsSubject = new BehaviorSubject(null);
    this.results$ = this.resultsSubject.asObservable();
    
    // Listen for overlay updates
    if (window.angularApp) {
      window.angularApp.addListener((data) => {
        this.resultsSubject.next(data);
      });
    }
  }
  
  getLatestResults() {
    return window.angularApp ? window.angularApp.getLatestResults() : null;
  }
}

// Example 3: Direct function call
function handleOverlayResults(data) {
  console.log('🎯 Direct function: Received data from overlay:', data);
  
  // Update your main application data
  // This could be updating a table, chart, or any other component
  
  // Example: Update a global data store
  if (window.mainAppData) {
    window.mainAppData.updateTable(data);
  }
  
  // Example: Trigger a refresh
  if (window.mainAppData && window.mainAppData.refresh) {
    window.mainAppData.refresh();
  }
}

// Example 4: Angular component with service injection
/*
@Component({
  selector: 'app-data-table',
  template: `
    <div class="data-table">
      <h3>Main Data Table</h3>
      <p>Total Rows: {{ totalRows }}</p>
      <table>
        <thead>
          <tr>
            <th *ngFor="let col of columns">{{ col }}</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let row of tableData">
            <td *ngFor="let cell of row">{{ cell }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `
})
export class DataTableComponent implements OnInit, OnDestroy {
  columns: string[] = [];
  tableData: any[] = [];
  totalRows: number = 0;
  private listener: any;
  
  constructor() {}
  
  ngOnInit() {
    // Listen for overlay updates
    if (window.angularApp) {
      this.listener = (data: any) => {
        this.columns = data.columns;
        this.tableData = data.rows;
        this.totalRows = data.totalRows;
        console.log('📊 Main table updated with new data');
      };
      
      window.angularApp.addListener(this.listener);
    }
  }
  
  ngOnDestroy() {
    // Clean up listener
    if (window.angularApp && this.listener) {
      window.angularApp.removeListener(this.listener);
    }
  }
}
*/

console.log('📚 Angular usage examples loaded');
