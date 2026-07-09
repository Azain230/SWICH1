# SWICH Merchant Onboarding

A polished, multi-step merchant onboarding experience built with plain HTML, CSS, and vanilla JavaScript. The form runs locally by opening the index.html file and can be connected to Google Apps Script for file uploads, Google Drive storage, and Google Sheets logging.

## Features

- Multi-step onboarding flow
- Form validation with inline errors and field focus
- Drag-and-drop document uploads with preview and rename support
- Local autosave and resume later workflow
- Review screen before submission
- Google Apps Script-ready submission pipeline

## Folder Structure

- index.html – Main application shell
- css/ – Stylesheets for layout, responsiveness, and animations
- js/ – Modularity for validation, uploads, autosave, navigation, UI, and integration
- assets/ – Company logo and onboarding markdown content
- apps-script/ – Google Apps Script backend templates

## Local Setup

1. Open the workspace folder in a browser directly.
2. Open index.html in your browser.
3. Fill in the form and submit.

## Google Apps Script Setup

1. Open the Apps Script editor.
2. Create a new project.
3. Paste the contents of apps-script/Code.gs into the script file.
4. The script is already configured with your Google Sheet ID and Drive folder ID.
5. Deploy the project as a web app with access set to "Anyone, even anonymous" (or appropriate Google account access).
6. Paste the generated web app URL into `js/google.js` under the `config.scriptUrl` value.

## Drive and Sheets Configuration

- Create a Google Sheet for storing the submission rows.
- Set the spreadsheet ID in apps-script/Code.gs.
- The script will create folders under the merchant name and store uploaded files in Drive.

## Troubleshooting

- If the page does not load, ensure that the browser can read the local files and that the assets/logo.png file exists.
- If Google integration is not configured, the form will simulate a successful submission locally and show how to connect the backend.
- If uploads fail, verify that the file types and sizes are within the allowed range.
