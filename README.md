# Employee Workplace Issue Reporting Application

A responsive, secure web application designed strictly as an **employee-facing workplace issue submission form**. Employees can report one or multiple workplace issues in a single submission. All data is processed behind the scenes by a Node.js Express backend and saved directly into a structured **Microsoft Excel (`.xlsx`)** table on the server (or synchronized via Power Automate / Graph API).

---

## Key Principles & Security Rules

1. **Submission Form Only**: The employee interface contains NO records viewer, data dashboard, download buttons, or historical view.
2. **Backend-Only Excel Storage**: Employees never see or interact with the Excel file directly. The file path is hidden behind the backend server API.
3. **Clean Slate Dataset**: Starts with an empty dataset containing only column headers and zero sample/seed rows.
4. **Structured Excel Schema**: Each submitted issue becomes a distinct row with a unique `Issue_ID` and a shared `Submission_ID`.

---

## Data Flow Architecture

```
Employee (Browser Form)
   ↓
HTTP POST Payload (/api/submit-issues)
   ↓
Node.js Express Backend
   ↓ (Row Flattening: 1 Submission with N issues → N Excel Rows)
Secure Server Excel File (workplace_issues.xlsx) & Optional Microsoft Power Automate
   ↓
Admin / Operations Data Analytics & Visualization
```

---

## 1. Project Folder Structure

```
FORM/
├── backend/
│   ├── package.json          # Node.js dependencies (express, cors, exceljs)
│   ├── server.js            # Express API server (POST /api/submit-issues)
│   ├── dbService.js           # Submissions data engine & row flattening logic
│   ├── excelService.js        # ExcelJS table writer with write-queue lock
│   └── data/
│       ├── workplace_issues.xlsx # Server Excel storage (empty initially with headers)
│       └── submissions.json       # JSON persistence log
├── frontend/
│   ├── index.html            # Clean employee-facing submission form
│   ├── css/
│   │   └── styles.css        # Responsive modern glassmorphism styling
│   └── js/
│       └── app.js            # Form handling, dynamic issue cards & submit handler
├── README.md                 # Project documentation
└── integration_guide.md      # Power Automate & Microsoft Graph API setup guide
```

---

## 2. How to Run the Application

### Prerequisites
- Node.js (v16+ recommended)
- npm

### Step-by-Step Launch
1. Open a terminal in the `backend/` directory:
   ```bash
   cd /home/finstein-emp/Documents/FORM/backend
   ```
2. Start the server:
   ```bash
   npm start
   ```
3. Open the employee form in your browser:
   ```
   http://localhost:3000
   ```

---

## 3. Data Structure & Row Flattening Example

When an employee submits $N$ issues in a single form submission:
- A single `Submission_ID` (e.g. `SUB001`) is generated for the entire submission.
- A unique `Issue_ID` (e.g. `ISS001`, `ISS002`, `ISS003`) is generated for each issue.

### Excel Table Schema (11 Columns)

| Issue_ID | Submission_ID | Employee_Name | Employee_Department | Floor | Issue_Description | Issue_Category | Suggested_Solution | Frequency | Is_Resolved | Submitted_At |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| ISS001 | SUB001 | Employee A | IT | 2nd Floor | AC problem | Infrastructure | Service AC | Weekly | No | 2026-08-15 22:10:00 |
| ISS002 | SUB001 | Employee A | IT | 2nd Floor | Lift problem | Infrastructure | Regular maintenance | Occasionally | No | 2026-08-15 22:10:00 |
| ISS003 | SUB001 | Employee A | IT | 2nd Floor | WiFi problem | IT/Technology | Improve network | Daily | Yes | 2026-08-15 22:10:00 |

---

## 4. Microsoft Power Automate & Graph API

For detailed step-by-step instructions on connecting the backend to **Microsoft Power Automate** or **Microsoft Graph API** for OneDrive/SharePoint Excel storage, view [integration_guide.md](./integration_guide.md).

---

## 5. How to Test the Submission Flow

1. Start the server (`npm start`) and open `http://localhost:3000`.
2. Fill Employee Name (`Subasri`), Department (`IT`), Floor (`2nd Floor`).
3. Describe Issue 1.
4. Click **"+ Add Another Issue"** and describe Issue 2.
5. Click **"Submit"**.
6. Verify that the employee sees only the success message:
   `"Thank you! Your workplace issue(s) have been submitted successfully."`
7. The form clears automatically for the next user.
