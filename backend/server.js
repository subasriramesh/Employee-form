const express = require('express');
const cors = require('cors');
const path = require('path');

const dbService = require('./dbService');
const excelService = require('./excelService');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

/**
 * POST /api/submit-issues
 * Employee submission endpoint
 */
app.post('/api/submit-issues', async (req, res) => {
  try {
    const payload = req.body;
    
    // Server-side validation
    if (!payload.employeeName || !payload.department || !payload.floor) {
      return res.status(400).json({
        success: false,
        error: 'Employee details (Name, Department, Floor) are required.'
      });
    }

    if (!Array.isArray(payload.issues) || payload.issues.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'At least one issue section is required.'
      });
    }

    for (let i = 0; i < payload.issues.length; i++) {
      const issue = payload.issues[i];
      if (!issue.issueDescription || !issue.issueCategory || !issue.suggestedSolution || !issue.frequency || !issue.isResolved) {
        return res.status(400).json({
          success: false,
          error: `All required fields in Issue #${i + 1} must be filled.`
        });
      }
    }

    // Process submission into db rows
    dbService.processSubmission(payload);

    // Queue Excel sync behind the scenes
    excelService.enqueueExcelSync();

    // Simple success response without exposing internal data/records
    return res.status(201).json({
      success: true,
      message: 'Thank you! Your workplace issue(s) have been submitted successfully.'
    });
  } catch (error) {
    console.error('Submission Error:', error);
    return res.status(500).json({
      success: false,
      error: 'An internal server error occurred while processing your submission.'
    });
  }
});

// Fallback index.html for static frontend serving
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Start server
app.listen(PORT, async () => {
  console.log(`====================================================`);
  console.log(`  Employee Workplace Issue Reporting Form Server    `);
  console.log(`  URL: http://localhost:${PORT}                      `);
  console.log(`====================================================`);
});
