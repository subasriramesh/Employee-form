# Microsoft Integration Guide: Power Automate & Microsoft Graph API

This guide explains how to connect the **Employee Workplace Issue Reporting Backend** to Microsoft cloud services so that submissions automatically append to an Excel table stored securely in **OneDrive for Business** or **SharePoint Online**.

---

## Method 1: Microsoft Power Automate Setup (Recommended)

Microsoft Power Automate receives submission payloads from the backend API and adds individual rows to an Excel table in SharePoint/OneDrive behind the scenes.

```
Employee Form
     ↓ (HTTP POST Payload)
Express Backend API
     ↓ (Webhook Relay)
Power Automate Flow ("When an HTTP request is received")
     ↓ (Apply to Each Issue in Submission)
Add a row into an Excel Table (SharePoint/OneDrive)
```

### Step 1: Prepare Excel Table in SharePoint / OneDrive
1. Create a new Excel file named `Workplace_Issues_Master.xlsx`.
2. Format a table named `IssuesTable` with these exact headers:
   `Issue_ID`, `Submission_ID`, `Employee_Name`, `Employee_Department`, `Floor`, `Issue_Description`, `Issue_Category`, `Suggested_Solution`, `Frequency`, `Is_Resolved`, `Submitted_At`.

### Step 2: Create Cloud Automated Flow in Power Automate
1. Go to [make.powerautomate.com](https://make.powerautomate.com) → **Create** → **Instant cloud flow**.
2. Trigger: **"When an HTTP request is received"**.
3. JSON Request Schema:
   ```json
   {
     "type": "object",
     "properties": {
       "submissionId": { "type": "string" },
       "employeeName": { "type": "string" },
       "department": { "type": "string" },
       "floor": { "type": "string" },
       "submittedAt": { "type": "string" },
       "issues": {
         "type": "array",
         "items": {
           "type": "object",
           "properties": {
             "issueId": { "type": "string" },
             "issueDescription": { "type": "string" },
             "issueCategory": { "type": "string" },
             "suggestedSolution": { "type": "string" },
             "frequency": { "type": "string" },
             "isResolved": { "type": "string" }
           }
         }
       }
     }
   }
   ```
4. Action: **Apply to each** (Output: `triggerBody()?['issues']`).
5. Inside loop: **Add a row into a table** (Excel Online Business):
   - `Issue_ID`: `items('Apply_to_each')?['issueId']`
   - `Submission_ID`: `triggerBody()?['submissionId']`
   - `Employee_Name`: `triggerBody()?['employeeName']`
   - `Employee_Department`: `triggerBody()?['department']`
   - `Floor`: `triggerBody()?['floor']`
   - `Issue_Description`: `items('Apply_to_each')?['issueDescription']`
   - `Issue_Category`: `items('Apply_to_each')?['issueCategory']`
   - `Suggested_Solution`: `items('Apply_to_each')?['suggestedSolution']`
   - `Frequency`: `items('Apply_to_each')?['frequency']`
   - `Is_Resolved`: `items('Apply_to_each')?['isResolved']`
   - `Submitted_At`: `triggerBody()?['submittedAt']`

---

## Method 2: Microsoft Graph API Setup

Use Azure Active Directory App Registration with `Files.ReadWrite.All` application permissions to programmatically append rows to the Excel file via Microsoft Graph REST API (`https://graph.microsoft.com/v1.0/drives/{drive-id}/items/{item-id}/workbook/tables/IssuesTable/rows/add`).
