const SPREADSHEET_ID = '1qJPjqNVT_SVSsk-HH5HJfLWbAsuiwK1wmBQrQbxPxuw';
const DRIVE_FOLDER_ID = '1FcB-B14I5Hzbp1ZlgBruSb3Auwp2PHcm';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.getDataAsString());
    const payload = data.payload || {};
    const files = data.files || {};

    const spreadsheetId = SPREADSHEET_ID || PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
    const driveFolderId = DRIVE_FOLDER_ID || PropertiesService.getScriptProperties().getProperty('DRIVE_FOLDER_ID');

    if (!spreadsheetId) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: 'Spreadsheet ID is not configured.'
      })).setMimeType(ContentService.MimeType.JSON);
    }

    if (!driveFolderId) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: 'Drive folder ID is not configured.'
      })).setMimeType(ContentService.MimeType.JSON);
    }

    const rootFolder = DriveApp.getFolderById(driveFolderId);
    const folder = rootFolder;
    const merchantFolder = createFolderIfMissing(payload.ownerName || 'Merchant', folder);
    const identityFolder = createFolderIfMissing('Identity', merchantFolder);
    const businessFolder = createFolderIfMissing('Business', merchantFolder);
    const photosFolder = createFolderIfMissing('Photos', merchantFolder);
    const documentsFolder = createFolderIfMissing('Documents', merchantFolder);

    const driveUrls = {
      identity: [],
      business: [],
      photos: [],
      documents: []
    };

    const uploadFiles = [];
    Object.entries(files).forEach(([fieldName, fileList]) => {
      (fileList || []).forEach((file) => {
        // file.content is a data URL: "data:image/png;base64,iVBORw0KGgo..."
        // Extract the base64 part
        let fileData = file.content || '';
        if (fileData.includes('base64,')) {
          fileData = fileData.split('base64,')[1];
        }
        let blob;
        try {
          blob = Utilities.newBlob(Utilities.base64Decode(fileData), file.type || 'application/octet-stream', file.name);
        } catch (b64Error) {
          // Fallback if not valid base64
          blob = Utilities.newBlob(file.content || '', file.type || 'application/octet-stream', file.name);
        }
        
        const targetFolder = fieldName.includes('cnic') || fieldName.includes('selfie') || fieldName.includes('ownerPhoto')
          ? identityFolder
          : fieldName.includes('shop') || fieldName.includes('license') || fieldName.includes('tax') || fieldName.includes('bank')
            ? businessFolder
            : fieldName.includes('photo') || fieldName.includes('selfie')
              ? photosFolder
              : documentsFolder;
        const uploadedFile = targetFolder.createFile(blob);
        uploadFiles.push(uploadedFile.getUrl());
      });
    });

    const sheet = SpreadsheetApp.openById(spreadsheetId).getActiveSheet();
    const lastColumn = sheet.getLastColumn();
    let headers = [];
    
    if (lastColumn > 0) {
      headers = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
    }

    if (headers.length === 0) {
      headers = ['submissionId', 'timestamp', 'status', 'driveUrls'];
    }

    Object.keys(payload).forEach(key => {
      if (!headers.includes(key)) {
        headers.push(key);
      }
    });

    if (!headers.includes('driveUrls')) {
      headers.push('driveUrls');
    }

    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

    const row = headers.map(header => {
      if (header === 'driveUrls') return JSON.stringify(uploadFiles);
      if (header === 'consentAccepted') return payload[header] ? 'Yes' : 'No';
      if (payload[header] !== undefined) return String(payload[header]);
      return '';
    });

    sheet.appendRow(row);

    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      submissionId: payload.submissionId || '',
      status: 'Submitted to Google',
      driveUrls: uploadFiles,
      message: 'The submission was stored in Google Sheets and uploaded to Google Drive.'
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function createFolderIfMissing(name, parent) {
  const root = parent || DriveApp.getRootFolder();
  const existing = root.getFoldersByName(name);
  if (existing.hasNext()) {
    return existing.next();
  }
  return root.createFolder(name);
}
