const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');
const dbService = require('./dbService');

const DATA_DIR = path.join(__dirname, 'data');
const EXCEL_FILE = path.join(DATA_DIR, 'workplace_issues.xlsx');

// In-memory write queue to prevent concurrent file locking issues
let writeQueue = Promise.resolve();

function enqueueExcelSync() {
  writeQueue = writeQueue.then(async () => {
    await rebuildExcelWorkbook();
  }).catch(err => {
    console.error('Error in Excel sync queue:', err);
  });
  return writeQueue;
}

async function rebuildExcelWorkbook() {
  const rows = dbService.readAllRows();

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Workplace Issue Reporting System';
  workbook.lastModifiedBy = 'System Backend';
  workbook.created = new Date();
  workbook.modified = new Date();

  const worksheet = workbook.addWorksheet('Workplace Issues', {
    views: [{ state: 'frozen', ySplit: 1 }]
  });

  // Define columns matching exact schema requirements
  worksheet.columns = [
    { header: 'Issue_ID', key: 'Issue_ID', width: 14 },
    { header: 'Submission_ID', key: 'Submission_ID', width: 18 },
    { header: 'Employee_Name', key: 'Employee_Name', width: 22 },
    { header: 'Employee_Department', key: 'Employee_Department', width: 22 },
    { header: 'Floor', key: 'Floor', width: 14 },
    { header: 'Issue_Description', key: 'Issue_Description', width: 35 },
    { header: 'Issue_Category', key: 'Issue_Category', width: 22 },
    { header: 'Suggested_Solution', key: 'Suggested_Solution', width: 35 },
    { header: 'Frequency', key: 'Frequency', width: 16 },
    { header: 'Is_Resolved', key: 'Is_Resolved', width: 14 },
    { header: 'Submitted_At', key: 'Submitted_At', width: 22 }
  ];

  // Header row styling
  const headerRow = worksheet.getRow(1);
  headerRow.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1F4E78' } // Deep Navy Blue Header
  };
  headerRow.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
  headerRow.height = 28;

  // Add rows if present
  rows.forEach((r, idx) => {
    const row = worksheet.addRow({
      Issue_ID: r.Issue_ID,
      Submission_ID: r.Submission_ID,
      Employee_Name: r.Employee_Name,
      Employee_Department: r.Employee_Department,
      Floor: r.Floor,
      Issue_Description: r.Issue_Description,
      Issue_Category: r.Issue_Category,
      Suggested_Solution: r.Suggested_Solution,
      Frequency: r.Frequency,
      Is_Resolved: r.Is_Resolved,
      Submitted_At: r.Submitted_At
    });

    row.height = 24;
    row.alignment = { vertical: 'middle', wrapText: true };

    const isEven = idx % 2 === 0;
    const rowBg = isEven ? 'FFFFFFFF' : 'FFF2F4F7';

    row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: rowBg }
      };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFE0E0E0' } },
        left: { style: 'thin', color: { argb: 'FFE0E0E0' } },
        bottom: { style: 'thin', color: { argb: 'FFE0E0E0' } },
        right: { style: 'thin', color: { argb: 'FFE0E0E0' } }
      };
      cell.font = { name: 'Arial', size: 10 };

      // Center alignment for IDs, Floor, Frequency, Is_Resolved, Timestamp
      if ([1, 2, 5, 9, 10, 11].includes(colNumber)) {
        cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      }

      // Highlight Is_Resolved status
      if (colNumber === 10) {
        if (r.Is_Resolved === 'Yes') {
          cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF2E7D32' } };
        } else {
          cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFC62828' } };
        }
      }
    });
  });

  // Enable AutoFilter over headers
  worksheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: 11 }
  };

  const tempPath = path.join(DATA_DIR, `temp_${Date.now()}.xlsx`);
  await workbook.xlsx.writeFile(tempPath);
  fs.renameSync(tempPath, EXCEL_FILE);
}

function resetCleanExcel() {
  dbService.clearAll();
  return enqueueExcelSync();
}

module.exports = {
  enqueueExcelSync,
  rebuildExcelWorkbook,
  resetCleanExcel,
  EXCEL_FILE
};
