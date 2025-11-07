# API Documentation for Postman Testing

**Base URL:** `http://localhost:5000`

---

## 📋 Table of Contents
1. [Health Check](#1-health-check)
2. [Submit Candidate Information with Resume](#2-submit-candidate-information-with-resume)
3. [Submit Video and Create Final Candidate Record](#3-submit-video-and-create-final-candidate-record)
4. [Get Candidate by ID](#4-get-candidate-by-id)
5. [Get Resume File](#5-get-resume-file)
6. [Get Video File](#6-get-video-file)

---

## 1. Health Check

**Endpoint:** `GET /api/health`

**Description:** Check if the server is running

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:5000/api/health`
- **Headers:** None required

**Response:**
```json
{
  "status": "OK",
  "message": "Server is running"
}
```

**Status Code:** `200 OK`

---

## 2. Submit Candidate Information with Resume

**Endpoint:** `POST /api/candidates/submit-info`

**Description:** Submit candidate information along with a PDF resume file

**Request:**
- **Method:** `POST`
- **URL:** `http://localhost:5000/api/candidates/submit-info`
- **Headers:**
  - `Content-Type: multipart/form-data` (Postman will set this automatically)

**Body (form-data):**
| Key | Type | Value | Required |
|-----|------|-------|----------|
| `firstName` | Text | "John" | ✅ Yes |
| `lastName` | Text | "Doe" | ✅ Yes |
| `positionAppliedFor` | Text | "Software Engineer" | ✅ Yes |
| `currentPosition` | Text | "Junior Developer" | ✅ Yes |
| `experienceInYears` | Text | "2" | ✅ Yes |
| `resume` | File | Select a PDF file (≤ 5MB) | ✅ Yes |

**Postman Setup:**
1. Select **POST** method
2. Enter URL: `http://localhost:5000/api/candidates/submit-info`
3. Go to **Body** tab
4. Select **form-data**
5. Add the following fields:
   - `firstName` (Text): "John"
   - `lastName` (Text): "Doe"
   - `positionAppliedFor` (Text): "Software Engineer"
   - `currentPosition` (Text): "Junior Developer"
   - `experienceInYears` (Text): "2"
   - `resume` (File): Select a PDF file from your computer

**Success Response:**
```json
{
  "message": "Candidate information and resume uploaded successfully",
  "candidateId": null,
  "resumeFileId": "507f1f77bcf86cd799439011",
  "resumeFileName": "resume_1234567890_resume.pdf",
  "candidateData": {
    "firstName": "John",
    "lastName": "Doe",
    "positionAppliedFor": "Software Engineer",
    "currentPosition": "Junior Developer",
    "experienceInYears": 2,
    "resumeFileId": "507f1f77bcf86cd799439011",
    "resumeFileName": "resume_1234567890_resume.pdf"
  }
}
```

**Error Responses:**
- `400 Bad Request` - Missing fields or invalid file
- `500 Internal Server Error` - Server error

**Status Code:** `200 OK` (Success)

**Important Notes:**
- Resume file must be PDF format
- Resume file size must be ≤ 5MB
- Save the `resumeFileId` from response for later use

---

## 3. Submit Video and Create Final Candidate Record

**Endpoint:** `POST /api/candidates/submit-video`

**Description:** Submit video file and create the final candidate record in database

**Request:**
- **Method:** `POST`
- **URL:** `http://localhost:5000/api/candidates/submit-video`
- **Headers:**
  - `Content-Type: multipart/form-data` (Postman will set this automatically)

**Body (form-data):**
| Key | Type | Value | Required |
|-----|------|-------|----------|
| `video` | File | Select a video file (webm/mp4, ≤ 50MB) | ✅ Yes |
| `candidateData` | Text | JSON string (see example below) | ✅ Yes |

**candidateData JSON Structure:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "positionAppliedFor": "Software Engineer",
  "currentPosition": "Junior Developer",
  "experienceInYears": 2,
  "resumeFileId": "507f1f77bcf86cd799439011",
  "resumeFileName": "resume_1234567890_resume.pdf"
}
```

**Postman Setup:**
1. Select **POST** method
2. Enter URL: `http://localhost:5000/api/candidates/submit-video`
3. Go to **Body** tab
4. Select **form-data**
5. Add the following fields:
   - `video` (File): Select a video file (webm or mp4)
   - `candidateData` (Text): Paste the JSON string (use the data from step 2 response)

**Example candidateData (as text):**
```
{"firstName":"John","lastName":"Doe","positionAppliedFor":"Software Engineer","currentPosition":"Junior Developer","experienceInYears":2,"resumeFileId":"507f1f77bcf86cd799439011","resumeFileName":"resume_1234567890_resume.pdf"}
```

**Success Response:**
```json
{
  "message": "Candidate submission completed successfully",
  "candidateId": "507f1f77bcf86cd799439012",
  "candidate": {
    "_id": "507f1f77bcf86cd799439012",
    "firstName": "John",
    "lastName": "Doe",
    "positionAppliedFor": "Software Engineer",
    "currentPosition": "Junior Developer",
    "experienceInYears": 2,
    "resumeFileId": "507f1f77bcf86cd799439011",
    "resumeFileName": "resume_1234567890_resume.pdf",
    "videoFileId": "507f1f77bcf86cd799439013",
    "videoFileName": "video_1234567890_video.webm",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Error Responses:**
- `400 Bad Request` - Missing video or invalid candidateData
- `500 Internal Server Error` - Server error

**Status Code:** `200 OK` (Success)

**Important Notes:**
- Video file must be webm or mp4 format
- Video file size must be ≤ 50MB
- Save the `candidateId` from response for later use
- The `resumeFileId` and `resumeFileName` should come from step 2 response

---

## 4. Get Candidate by ID

**Endpoint:** `GET /api/candidates/:id`

**Description:** Retrieve candidate information by candidate ID

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:5000/api/candidates/{candidateId}`
- **Headers:** None required

**URL Parameters:**
| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `id` | String | Candidate MongoDB ObjectId | `507f1f77bcf86cd799439012` |

**Postman Setup:**
1. Select **GET** method
2. Enter URL: `http://localhost:5000/api/candidates/507f1f77bcf86cd799439012`
   - Replace `507f1f77bcf86cd799439012` with actual candidate ID from step 3

**Success Response:**
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "firstName": "John",
  "lastName": "Doe",
  "positionAppliedFor": "Software Engineer",
  "currentPosition": "Junior Developer",
  "experienceInYears": 2,
  "resumeFileId": "507f1f77bcf86cd799439011",
  "resumeFileName": "resume_1234567890_resume.pdf",
  "videoFileId": "507f1f77bcf86cd799439013",
  "videoFileName": "video_1234567890_video.webm",
  "createdAt": "2024-01-15T10:30:00.000Z"
}
```

**Error Responses:**
- `404 Not Found` - Candidate not found
- `500 Internal Server Error` - Server error

**Status Code:** `200 OK` (Success)

---

## 5. Get Resume File

**Endpoint:** `GET /api/candidates/resume/:id`

**Description:** Download the resume PDF file

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:5000/api/candidates/resume/{resumeFileId}`
- **Headers:** None required

**URL Parameters:**
| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `id` | String | Resume file MongoDB ObjectId | `507f1f77bcf86cd799439011` |

**Postman Setup:**
1. Select **GET** method
2. Enter URL: `http://localhost:5000/api/candidates/resume/507f1f77bcf86cd799439011`
   - Replace `507f1f77bcf86cd799439011` with actual resumeFileId from step 2 or step 4

**Success Response:**
- **Content-Type:** `application/pdf`
- **Body:** PDF file binary data
- Postman will show "Save Response" option to download the PDF

**Error Responses:**
- `404 Not Found` - Resume file not found
- `500 Internal Server Error` - Server error

**Status Code:** `200 OK` (Success)

**Note:** In Postman, you can click "Save Response" to download the PDF file.

---

## 6. Get Video File

**Endpoint:** `GET /api/candidates/video/:id`

**Description:** Stream the video file

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:5000/api/candidates/video/{videoFileId}`
- **Headers:** None required

**URL Parameters:**
| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `id` | String | Video file MongoDB ObjectId | `507f1f77bcf86cd799439013` |

**Postman Setup:**
1. Select **GET** method
2. Enter URL: `http://localhost:5000/api/candidates/video/507f1f77bcf86cd799439013`
   - Replace `507f1f77bcf86cd799439013` with actual videoFileId from step 3 or step 4

**Success Response:**
- **Content-Type:** `video/webm` or `video/mp4`
- **Body:** Video file binary data
- Postman will show "Save Response" option to download the video

**Error Responses:**
- `404 Not Found` - Video file not found
- `500 Internal Server Error` - Server error

**Status Code:** `200 OK` (Success)

**Note:** In Postman, you can click "Save Response" to download the video file.

---

## 🔄 Complete Testing Flow

### Step-by-Step Testing Process:

1. **Health Check**
   - `GET http://localhost:5000/api/health`
   - Verify server is running

2. **Submit Candidate Info + Resume**
   - `POST http://localhost:5000/api/candidates/submit-info`
   - Use form-data with all fields + PDF file
   - **Save the `resumeFileId` from response**

3. **Submit Video**
   - `POST http://localhost:5000/api/candidates/submit-video`
   - Use form-data with video file + candidateData JSON
   - **Save the `candidateId` from response**

4. **Get Candidate Details**
   - `GET http://localhost:5000/api/candidates/{candidateId}`
   - Verify all data is stored correctly
   - **Note the `resumeFileId` and `videoFileId`**

5. **Download Resume**
   - `GET http://localhost:5000/api/candidates/resume/{resumeFileId}`
   - Verify PDF downloads correctly

6. **Stream Video**
   - `GET http://localhost:5000/api/candidates/video/{videoFileId}`
   - Verify video streams/downloads correctly

---

## 📝 Postman Collection Variables

You can set up environment variables in Postman:

| Variable | Example Value | Description |
|----------|---------------|-------------|
| `base_url` | `http://localhost:5000` | Base API URL |
| `candidateId` | `507f1f77bcf86cd799439012` | Candidate ID from step 3 |
| `resumeFileId` | `507f1f77bcf86cd799439011` | Resume file ID from step 2 |
| `videoFileId` | `507f1f77bcf86cd799439013` | Video file ID from step 3 |

Then use them in URLs like: `{{base_url}}/api/candidates/{{candidateId}}`

---

## ⚠️ Important Notes

1. **File Size Limits:**
   - Resume: Maximum 5MB
   - Video: Maximum 50MB

2. **File Types:**
   - Resume: PDF only (`application/pdf`)
   - Video: WebM or MP4 (`video/webm`, `video/mp4`)

3. **Order of Operations:**
   - Must complete Step 2 (submit-info) before Step 3 (submit-video)
   - Step 2 returns `resumeFileId` needed for Step 3
   - Step 3 returns `candidateId` needed for Steps 4, 5, 6

4. **MongoDB ObjectId Format:**
   - All IDs are 24-character hexadecimal strings
   - Example: `507f1f77bcf86cd799439011`

5. **Error Handling:**
   - All errors return JSON with `error` field
   - Check status codes: 200 (success), 400 (bad request), 404 (not found), 500 (server error)

---

## 🧪 Quick Test Checklist

- [ ] Health check returns 200 OK
- [ ] Submit candidate info with valid PDF (≤ 5MB) - returns 200
- [ ] Submit candidate info without file - returns 400
- [ ] Submit candidate info with non-PDF file - returns 400
- [ ] Submit candidate info with PDF > 5MB - returns 400
- [ ] Submit video with valid video file - returns 200
- [ ] Submit video without file - returns 400
- [ ] Get candidate by valid ID - returns 200 with candidate data
- [ ] Get candidate by invalid ID - returns 404
- [ ] Download resume by valid ID - returns 200 with PDF
- [ ] Download resume by invalid ID - returns 404
- [ ] Stream video by valid ID - returns 200 with video
- [ ] Stream video by invalid ID - returns 404

---

**Happy Testing! 🚀**

