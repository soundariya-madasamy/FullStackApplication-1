# Simultaneous File Upload with Invoice Create/Update

## Overview
The application now supports **simultaneous file upload and invoice creation/update** in a single operation. Users can:
- Create a new invoice AND attach a document in one step
- Update an existing invoice AND attach/replace a document in one step
- Skip file attachment if not needed (optional)

## Architecture Changes

### Backend Changes

#### 1. **Updated Invoice Controller** (`backEnd/src/controllers/invoice.controller.ts`)
- Modified `createInvoice()` to handle optional file upload
- Modified `editInvoice()` to handle optional file upload
- Both functions now:
  - Accept multipart form data with invoice fields and optional file
  - Save the invoice first
  - If file is present, save it to `invoice_documents` table
  - Return file metadata in response if uploaded
  - Clean up files if any error occurs

#### 2. **Updated Invoice Routes** (`backEnd/src/routes/invoice.routes.ts`)
- Added `upload.single("file")` middleware to POST and PUT routes
- Allows optional file attachment during invoice creation and update

#### 3. **File Handling**
- Uses existing multer middleware configuration
- Supports: PDF, JPG, PNG files (max 5MB)
- Automatic cleanup on validation failure or errors

### Frontend Changes

#### 1. **Updated API Service** (`frontEnd/src/api/invoiceApi.ts`)
- Modified `createInvoice()` to accept optional `File` parameter
- Modified `updateInvoice()` to accept optional `File` parameter
- Both now:
  - Use `FormData` for multipart/form-data encoding
  - Append invoice fields and file (if present)
  - Send to backend with proper headers

#### 2. **Updated Invoice Form** (`frontEnd/src/components/InvoiceForm.tsx`)
- Added file input field for document attachment
- File selection is integrated into the main form
- Single form submission handles both invoice and file
- Shows selected file name before submission
- For edit mode: displays existing files and allows replacement

#### 3. **Removed Separate File Upload Step**
- Removed the separate `InvoiceFileUpload` component from form flow
- File upload is now part of the main form submission
- Simplified user experience - one click to create/update with file

## User Experience Flow

### Creating Invoice with File
1. User fills in invoice details (number, vendor, amount, dates)
2. User optionally selects a file to attach
3. User clicks "Create Invoice" button
4. Both invoice and file are uploaded simultaneously
5. Success message confirms both operations

### Updating Invoice with File
1. User clicks edit on an existing invoice
2. User can see existing files (if any)
3. User modifies invoice details and/or selects new file
4. User clicks "Update Invoice" button
5. Invoice and file (if selected) are updated simultaneously

## API Endpoints

### Create Invoice with Optional File
```
POST /api/invoices
Content-Type: multipart/form-data

Body:
- invoice_number: string
- vendor_name: string
- amount: number
- invoice_date: string (ISO format)
- due_date: string (ISO format)
- file: File (optional)

Response:
{
  "success": true,
  "message": "Invoice created and document uploaded successfully" | "Invoice created successfully",
  "data": {
    "id": number,
    "file": { id, originalName, mimeType, fileSize } (if file uploaded)
  },
  "invoiceId": number
}
```

### Update Invoice with Optional File
```
PUT /api/invoices/:id
Content-Type: multipart/form-data

Body:
- invoice_number: string
- vendor_name: string
- amount: number
- invoice_date: string (ISO format)
- due_date: string (ISO format)
- file: File (optional)

Response:
{
  "success": true,
  "message": "Invoice updated and document uploaded successfully" | "Invoice updated successfully",
  "data": {
    "file": { id, originalName, mimeType, fileSize } (if file uploaded)
  }
}
```

## Technical Implementation Details

### Database Operations
- Invoice creation/update and file save happen in the same request
- If invoice creation fails, file is not saved
- If file save fails, invoice is still created but file cleanup occurs
- ON DUPLICATE KEY UPDATE ensures file replacement on update

### Error Handling
- File cleanup on validation failures
- File cleanup on database errors
- Proper error messages returned to frontend
- Transaction-like behavior (if one fails, cleanup occurs)

### File Storage
- Files stored in `uploads/invoices/` directory
- Unique filenames generated using UUID
- Original filename preserved in database
- File metadata stored in `invoice_documents` table

## Benefits

1. **Improved User Experience**
   - Single form submission instead of two-step process
   - Faster workflow for users
   - Clear visual feedback of file selection

2. **Data Consistency**
   - File and invoice data saved together
   - Reduces orphaned files or invoices
   - Atomic-like operations

3. **Simplified Frontend**
   - Removed separate file upload component from form
   - Unified form handling
   - Less component complexity

4. **Backward Compatible**
   - File attachment remains optional
   - Existing invoice-only endpoints still work
   - File upload can be skipped

## Testing Scenarios

### Scenario 1: Create Invoice with File
1. Fill in all invoice fields
2. Select a PDF/JPG/PNG file
3. Click "Create Invoice"
4. Verify invoice created with file attached

### Scenario 2: Create Invoice without File
1. Fill in all invoice fields
2. Skip file selection
3. Click "Create Invoice"
4. Verify invoice created without file

### Scenario 3: Update Invoice and Replace File
1. Open existing invoice
2. Modify some fields
3. Select new file
4. Click "Update Invoice"
5. Verify invoice updated and file replaced

### Scenario 4: Update Invoice without File
1. Open existing invoice
2. Modify some fields
3. Skip file selection
4. Click "Update Invoice"
5. Verify invoice updated, existing file unchanged

## Files Modified

1. `backEnd/src/controllers/invoice.controller.ts` - Added file handling to create/update
2. `backEnd/src/routes/invoice.routes.ts` - Added upload middleware
3. `backEnd/src/config/db.ts` - Fixed TypeScript types for environment variables
4. `frontEnd/src/api/invoiceApi.ts` - Updated API methods to support file parameter
5. `frontEnd/src/components/InvoiceForm.tsx` - Integrated file input into main form
6. `frontEnd/src/components/InvoiceManager.tsx` - Cleaned up unused functions

## Future Enhancements

1. **Multiple File Support**
   - Allow attaching multiple files per invoice
   - Change from single file to multiple files array

2. **File Management**
   - Delete/remove individual files
   - Replace specific file without re-uploading all

3. **Progress Tracking**
   - Show upload progress for large files
   - Real-time feedback during upload

4. **File Preview**
   - Preview files before submission
   - Drag-and-drop file upload

5. **Validation**
   - Client-side file validation
   - File size warnings before upload
