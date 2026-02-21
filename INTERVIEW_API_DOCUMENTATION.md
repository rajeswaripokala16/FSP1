# Interview Scheduling API Documentation

## Base URL
```
/api/interviews
```

## Authentication
All endpoints require Bearer token in Authorization header:
```
Authorization: Bearer <token>
```

---

## Endpoints

### 1. Get Available Time Slots

**GET** `/interviews/slots/:jobId`

Schedule an interview for a specific job on a given date.

**Query Parameters:**
- `date` (required): Date in YYYY-MM-DD format

**Response (200):**
```json
{
  "date": "2026-01-27",
  "availableSlots": [
    { "time": "09:00", "available": true },
    { "time": "09:30", "available": true },
    { "time": "10:00", "available": true }
  ],
  "bookedCount": 2
}
```

**Error Cases:**
- 400: Invalid job ID or date format
- 403: Not authorized (not job recruiter)
- 404: Job not found

---

### 2. Schedule Interview

**POST** `/interviews/schedule`

Create a new interview appointment for an application.

**Request Body:**
```json
{
  "applicationId": "507f1f77bcf86cd799439011",
  "date": "2026-01-27",
  "time": "14:00",
  "meetingLink": "https://zoom.us/j/123456789",
  "interviewerNotes": "Phone interview to assess technical skills"
}
```

**Response (201):**
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "jobId": { "title": "Senior Developer", "company": "Tech Corp" },
  "seekerId": { "name": "John Doe", "email": "john@example.com" },
  "status": "Interview Scheduled",
  "interview": {
    "scheduled": true,
    "date": "2026-01-27T00:00:00Z",
    "time": "14:00",
    "meetingLink": "https://zoom.us/j/123456789",
    "interviewerNotes": "Phone interview to assess technical skills",
    "scheduledAt": "2026-01-25T10:30:00Z"
  }
}
```

**Error Cases:**
- 400: Missing required fields or invalid format
- 403: Not authorized
- 404: Application not found
- 409: Time slot already booked

---

### 3. Reschedule Interview

**PUT** `/interviews/reschedule/:applicationId`

Change the date and time of an existing interview.

**Request Body:**
```json
{
  "date": "2026-01-28",
  "time": "15:00"
}
```

**Response (200):**
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "interview": {
    "scheduled": true,
    "date": "2026-01-28T00:00:00Z",
    "time": "15:00",
    "rescheduleCount": 1
  },
  "status": "Interview Scheduled"
}
```

**Error Cases:**
- 400: Missing fields or invalid format, no interview scheduled
- 403: Not authorized
- 404: Application not found

---

### 4. Complete Interview

**POST** `/interviews/complete/:applicationId`

Mark an interview as completed and add feedback.

**Request Body:**
```json
{
  "feedback": "Strong technical knowledge, good communication",
  "rating": 4,
  "notes": "Ask follow-up questions about architecture experience",
  "result": "approved"
}
```

**Response (200):**
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "interview": {
    "scheduled": true,
    "completed": true,
    "completedAt": "2026-01-27T14:30:00Z",
    "feedback": "Strong technical knowledge, good communication",
    "rating": 4,
    "result": "approved"
  },
  "status": "Accepted"
}
```

**Parameters:**
- `rating`: 0-5 (clamped automatically)
- `result`: "approved" | "rejected" | "pending"

**Error Cases:**
- 400: Invalid format, no interview scheduled, or invalid result
- 403: Not authorized
- 404: Application not found

---

### 5. Cancel Interview

**POST** `/interviews/cancel/:applicationId`

Cancel a scheduled interview.

**Request Body:**
```json
{
  "reason": "Duplicate position filled by another candidate"
}
```

**Response (200):**
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "interview": {
    "scheduled": false,
    "cancelledAt": "2026-01-26T09:00:00Z",
    "cancellationReason": "Duplicate position filled by another candidate"
  },
  "status": "Under Review"
}
```

**Error Cases:**
- 400: No interview scheduled or already completed
- 403: Not authorized
- 404: Application not found

---

### 6. Get Interview Details

**GET** `/interviews/details/:applicationId`

Get detailed information about an interview.

**Response (200):**
```json
{
  "applicationId": "507f1f77bcf86cd799439012",
  "jobTitle": "Senior Developer",
  "company": "Tech Corp",
  "candidateName": "John Doe",
  "candidateEmail": "john@example.com",
  "interview": {
    "scheduled": true,
    "date": "2026-01-27T00:00:00Z",
    "time": "14:00",
    "meetingLink": "https://zoom.us/j/123456789",
    "feedback": "Strong candidate",
    "rating": 4,
    "completed": true
  },
  "status": "Accepted"
}
```

**Access Control:**
- Recruiter who posted the job
- Candidate who applied

**Error Cases:**
- 403: Not authorized to view this interview
- 404: Application not found

---

### 7. Get Recruiter Interview Calendar

**GET** `/interviews/calendar/recruiter`

Get all scheduled interviews for a month.

**Query Parameters:**
- `month` (required): 1-12
- `year` (required): YYYY

**Response (200):**
```json
{
  "month": 1,
  "year": 2026,
  "interviews": {
    "2026-01-27": [
      {
        "applicationId": "507f1f77bcf86cd799439012",
        "candidateName": "John Doe",
        "jobTitle": "Senior Developer",
        "time": "14:00",
        "meetingLink": "https://zoom.us/j/123456789",
        "completed": false
      },
      {
        "applicationId": "507f1f77bcf86cd799439013",
        "candidateName": "Jane Smith",
        "jobTitle": "Senior Developer",
        "time": "15:00",
        "meetingLink": "https://meet.google.com/abc",
        "completed": true
      }
    ],
    "2026-01-28": [
      {
        "applicationId": "507f1f77bcf86cd799439014",
        "candidateName": "Bob Johnson",
        "jobTitle": "Junior Developer",
        "time": "10:00",
        "meetingLink": "https://zoom.us/j/987654321",
        "completed": false
      }
    ]
  },
  "totalInterviews": 3
}
```

**Error Cases:**
- 400: Missing month or year parameter

---

## Time Slot Format

- **Date**: YYYY-MM-DD (ISO 8601)
- **Time**: HH:MM (24-hour format)
- **Slots**: Generated in 30-minute intervals from 09:00 to 17:00

**Example Valid Times:**
- 09:00, 09:30, 10:00, 10:30, 11:00, 11:30, 12:00, 12:30, 13:00, 13:30, 14:00, 14:30, 15:00, 15:30, 16:00, 16:30, 17:00

---

## Interview Status Flow

```
Application Created
         ↓
    Applied
         ↓
  (Recruiter decides)
         ↓
Under Review / Shortlisted
         ↓
  Interview Scheduled
         ↓
Interview Scheduled (with date/time/link)
         ↓
    (Interview takes place)
         ↓
Interview Completed
         ↓
   (Recruiter provides feedback)
         ↓
  Accepted / Rejected
```

---

## Notification Events

Automatic notifications are sent to candidates for:

- **Interview Scheduled**: When recruiter schedules an interview
- **Interview Rescheduled**: When recruiter changes the date/time
- **Interview Cancelled**: When recruiter cancels the interview
- **Interview Completed**: When recruiter submits feedback with result

Each notification includes an action URL: `/interview/:applicationId`

---

## Error Codes & Messages

| Code | Message | Cause |
|------|---------|-------|
| 400 | Invalid [field] format | Bad request format |
| 400 | [Field] is required | Missing required field |
| 400 | No interview scheduled | Action requires scheduled interview |
| 400 | Already completed | Cannot modify completed interview |
| 403 | Not authorized | User doesn't have permission |
| 404 | [Resource] not found | Application/Job not found |
| 409 | Time slot already booked | Conflict with existing interview |
| 500 | Failed to [action] | Server error |

---

## Best Practices

1. **Always check available slots** before scheduling
2. **Include meeting links** for remote interviews
3. **Provide detailed notes** for future reference
4. **Use standard video platforms** (Zoom, Google Meet, etc.)
5. **Cancel promptly** if interview needs to be cancelled
6. **Complete interviews** with feedback for candidates

---

## Example Workflow

```javascript
// 1. Get available slots
GET /api/interviews/slots/[jobId]?date=2026-01-27

// 2. Schedule interview
POST /api/interviews/schedule
{
  "applicationId": "[appId]",
  "date": "2026-01-27",
  "time": "14:00",
  "meetingLink": "https://zoom.us/j/123456789"
}

// 3. (Optional) Reschedule if needed
PUT /api/interviews/reschedule/[appId]
{
  "date": "2026-01-28",
  "time": "15:00"
}

// 4. Complete after interview
POST /api/interviews/complete/[appId]
{
  "feedback": "Great candidate",
  "rating": 4,
  "result": "approved"
}

// 5. View calendar
GET /api/interviews/calendar/recruiter?month=1&year=2026
```

---

## Rate Limiting

No specific rate limits for interview endpoints. General API rate limits apply (see main API documentation).

---

*Last Updated: January 25, 2026*
*Version: 1.0*
