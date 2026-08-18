const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const JSON_FILE = path.join(DATA_DIR, 'submissions.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Ensure clean empty JSON file exists initially
function initCleanDb() {
  fs.writeFileSync(JSON_FILE, JSON.stringify([], null, 2));
}

if (!fs.existsSync(JSON_FILE)) {
  initCleanDb();
}

function readAllRows() {
  try {
    const raw = fs.readFileSync(JSON_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading JSON db:', err);
    return [];
  }
}

function writeAllRows(rows) {
  fs.writeFileSync(JSON_FILE, JSON.stringify(rows, null, 2));
}

/**
 * Process a submission payload containing 1 or multiple issues
 * into individual flattened row records.
 */
function processSubmission(payload) {
  const existingRows = readAllRows();
  
  // Calculate Submission_ID counter (e.g. SUB001, SUB002)
  const existingSubmissionIds = new Set(existingRows.map(r => r.Submission_ID));
  const submissionNum = existingSubmissionIds.size + 1;
  const submissionId = `SUB${String(submissionNum).padStart(3, '0')}`;
  
  const submittedAt = new Date().toISOString().replace('T', ' ').substring(0, 19);

  const { employeeName, department, floor, issues } = payload;

  if (!employeeName || !department || !floor || !Array.isArray(issues) || issues.length === 0) {
    throw new Error('Invalid submission payload structure');
  }

  let currentIssueNum = existingRows.length;

  const flattenedRows = issues.map((issue) => {
    currentIssueNum++;
    const issueId = `ISS${String(currentIssueNum).padStart(3, '0')}`;

    return {
      Issue_ID: issueId,
      Submission_ID: submissionId,
      Employee_Name: employeeName.trim(),
      Employee_Department: department.trim(),
      Floor: floor.trim(),
      Issue_Description: (issue.issueDescription || '').trim(),
      Issue_Category: (issue.issueCategory || '').trim(),
      Suggested_Solution: (issue.suggestedSolution || '').trim(),
      Frequency: (issue.frequency || '').trim(),
      Is_Resolved: (issue.isResolved || '').trim(),
      Submitted_At: submittedAt
    };
  });

  const updatedRows = [...existingRows, ...flattenedRows];
  writeAllRows(updatedRows);

  return {
    submissionId,
    submittedAt,
    rowsAdded: flattenedRows.length,
    flattenedRows
  };
}

function clearAll() {
  writeAllRows([]);
}

module.exports = {
  processSubmission,
  readAllRows,
  writeAllRows,
  clearAll,
  initCleanDb
};
