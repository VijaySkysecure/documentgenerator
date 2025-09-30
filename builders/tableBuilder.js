const { 
  Table, 
  TableRow, 
  TableCell, 
  TextRun, 
  Paragraph,
  WidthType,
  VerticalAlign,
  ShadingType
} = require('docx');
const { StyleHelpers, DocumentStyles } = require('./styles');

class TableBuilder {
  /**
   * Creates a table with proper formatting, borders, and styling
   * @param {Array} headers - Array of header text strings
   * @param {Array} rows - Array of row data (each row is an array of cell values)
   * @param {Object} options - Additional options for table configuration
   * @returns {Table} Formatted table object
   */
  static createTable(headers, rows, options = {}) {
    const tableRows = [];

    // Create header row
    const headerRow = this.createHeaderRow(headers);
    tableRows.push(headerRow);

    // Create data rows
    rows.forEach(rowData => {
      const dataRow = this.createDataRow(rowData, options);
      tableRows.push(dataRow);
    });

    // Create table with proper formatting
    const table = new Table({
      rows: tableRows,
      borders: StyleHelpers.getTableBorders(),
      width: StyleHelpers.getTableWidth(),
      margins: StyleHelpers.getTableMargins(),
      ...options
    });

    return table;
  }

  /**
   * Creates a header row with blue background and white text
   * @param {Array} headers - Array of header text strings
   * @returns {TableRow} Formatted header row
   */
  static createHeaderRow(headers) {
    const cells = headers.map(headerText => this.createHeaderCell(headerText));
    
    return new TableRow({
      children: cells,
      tableHeader: true
    });
  }

  /**
   * Creates a data row with proper cell formatting
   * @param {Array} rowData - Array of cell values
   * @param {Object} options - Additional options
   * @returns {TableRow} Formatted data row
   */
  static createDataRow(rowData, options = {}) {
    const cells = rowData.map(cellValue => this.createDataCell(cellValue, options));
    
    return new TableRow({
      children: cells
    });
  }

  /**
   * Creates a header cell with blue background and white text
   * @param {string} text - Cell text content
   * @returns {TableCell} Formatted header cell
   */
  static createHeaderCell(text) {
    return new TableCell({
      children: [
        new Paragraph({
          children: [
            new TextRun({
              text: text,
              font: DocumentStyles.tableHeader.font,
              size: DocumentStyles.tableHeader.size,
              color: DocumentStyles.tableHeader.color,
              bold: DocumentStyles.tableHeader.bold
            })
          ],
          alignment: DocumentStyles.tableHeader.alignment
        })
      ],
      shading: DocumentStyles.tableHeader.shading,
      margins: StyleHelpers.getCellMargins(),
      verticalAlign: VerticalAlign.CENTER
    });
  }

  /**
   * Creates a data cell with proper formatting
   * @param {string|number|boolean} value - Cell value
   * @param {Object} options - Additional options
   * @returns {TableCell} Formatted data cell
   */
  static createDataCell(value, options = {}) {
    // Convert value to string and handle special cases
    let cellText = String(value || '');
    
    // Handle boolean values for checkmarks
    if (typeof value === 'boolean') {
      cellText = StyleHelpers.createStatusMark(value);
    }

    return new TableCell({
      children: [
        new Paragraph({
          children: [
            new TextRun({
              text: cellText,
              font: DocumentStyles.tableCell.font,
              size: DocumentStyles.tableCell.size,
              color: DocumentStyles.tableCell.color
            })
          ],
          alignment: DocumentStyles.tableCell.alignment
        })
      ],
      margins: StyleHelpers.getCellMargins(),
      verticalAlign: DocumentStyles.tableCell.verticalAlign,
      ...options
    });
  }

  /**
   * Creates Document History table
   * @param {Array} historyData - Array of document history entries
   * @returns {Table} Formatted document history table
   */
  static createDocumentHistoryTable(historyData) {
    const headers = ['Version', 'Name', 'Role', 'Review Date'];
    const rows = historyData.map(entry => [
      entry.version || '',
      entry.name || '',
      entry.role || '',
      entry.reviewDate || ''
    ]);

    return this.createTable(headers, rows);
  }

  /**
   * Creates Contacts table
   * @param {Array} contactsData - Array of contact entries
   * @returns {Table} Formatted contacts table
   */
  static createContactsTable(contactsData) {
    const headers = ['Name', 'Position', 'Contact Tel/Email'];
    const rows = contactsData.map(contact => [
      contact.name || '',
      contact.position || '',
      contact.contact || ''
    ]);

    return this.createTable(headers, rows);
  }

  /**
   * Creates Operating System Compatibility table
   * @param {Array} osData - Array of OS compatibility data
   * @returns {Table} Formatted OS compatibility table
   */
  static createOSCompatibilityTable(osData) {
    const headers = [
      'OS Version',
      'Desktop',
      'Core',
      'Nano',
      'Supported Installations'
    ];

    const rows = osData.map(os => [
      os.version || '',
      os.desktop,
      os.core,
      os.nano,
      os.installations || ''
    ]);

    return this.createTable(headers, rows);
  }

  /**
   * Creates Network Ports table
   * @param {Array} portsData - Array of network port data
   * @returns {Table} Formatted network ports table
   */
  static createPortsTable(portsData) {
    const headers = [
      'Port',
      'Protocol',
      'Direction',
      'Purpose'
    ];

    const rows = portsData.map(port => [
      port.port || '',
      port.protocol || '',
      port.direction || '',
      port.purpose || ''
    ]);

    return this.createTable(headers, rows);
  }

  /**
   * Creates a custom table with specified headers and data
   * @param {Array} headers - Array of header strings
   * @param {Array} data - Array of data rows
   * @param {Object} options - Additional options
   * @returns {Table} Formatted custom table
   */
  static createCustomTable(headers, data, options = {}) {
    return this.createTable(headers, data, options);
  }

  /**
   * Creates a table with alternating row colors (optional enhancement)
   * @param {Array} headers - Array of header strings
   * @param {Array} data - Array of data rows
   * @param {Object} options - Additional options
   * @returns {Table} Formatted table with alternating colors
   */
  static createAlternatingTable(headers, data, options = {}) {
    const tableRows = [];

    // Create header row
    const headerRow = this.createHeaderRow(headers);
    tableRows.push(headerRow);

    // Create data rows with alternating colors
    data.forEach((rowData, index) => {
      const isEven = index % 2 === 0;
      const rowOptions = {
        ...options,
        shading: isEven ? {
          type: ShadingType.SOLID,
          color: DocumentStyles.colors.lightGray
        } : undefined
      };
      
      const dataRow = this.createDataRow(rowData, rowOptions);
      tableRows.push(dataRow);
    });

    return new Table({
      rows: tableRows,
      borders: StyleHelpers.getTableBorders(),
      width: StyleHelpers.getTableWidth(),
      margins: StyleHelpers.getTableMargins()
    });
  }

  /**
   * Validates table data before creating table
   * @param {Array} headers - Array of header strings
   * @param {Array} data - Array of data rows
   * @returns {boolean} True if data is valid
   */
  static validateTableData(headers, data) {
    if (!Array.isArray(headers) || headers.length === 0) {
      throw new Error('Headers must be a non-empty array');
    }

    if (!Array.isArray(data)) {
      throw new Error('Data must be an array');
    }

    // Check if all rows have the same number of columns as headers
    const headerCount = headers.length;
    for (let i = 0; i < data.length; i++) {
      if (!Array.isArray(data[i]) || data[i].length !== headerCount) {
        throw new Error(`Row ${i + 1} has ${data[i]?.length || 0} columns, expected ${headerCount}`);
      }
    }

    return true;
  }
}

module.exports = TableBuilder;
