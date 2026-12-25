# SWYNEX Recruitment Portal - Task 1
## Validation Evidence

This document records the three API validation results supplied for the Recruitment Portal Candidate Workflow. The screenshot areas are placeholders only; no screenshots are included or represented as captured evidence.

## Test 1: Empty candidate name

**Purpose:** Confirm that the API rejects an application when `candidateName` is empty.

**Request example**

```http
POST /applications
Content-Type: application/json
```

```json
{
  "candidateName": "",
  "jobTitle": "Full Stack Developer"
}
```

**Expected result:** `400 Bad Request`

**Observed result:** `400 Bad Request`

**Result:** **PASS**

**Evidence screenshot:**  
`[Screenshot placeholder - add an actual screenshot of this test result here.]`

## Test 2: Invalid application status

**Purpose:** Confirm that the API rejects a status value that is not an allowed final status.

**Request example**

```http
PUT /applications/1
Content-Type: application/json
```

```json
{
  "status": "On Hold"
}
```

**Expected result:** `400 Bad Request`

**Observed result:** `400 Bad Request`

**Result:** **PASS**

**Evidence screenshot:**  
`[Screenshot placeholder - add an actual screenshot of this test result here.]`

## Test 3: Update a non-existing application

**Purpose:** Confirm that the API reports an error when an update targets an application ID that does not exist.

**Request example**

```http
PUT /applications/999
Content-Type: application/json
```

```json
{
  "status": "Selected"
}
```

**Expected result:** `404 Not Found`

**Observed result:** `404 Not Found`

**Result:** **PASS**

**Evidence screenshot:**  
`[Screenshot placeholder - add an actual screenshot of this test result here.]`

## Summary

| Test | Scenario | Result |
|---|---|---|
| 1 | POST with an empty candidate name | PASS |
| 2 | PUT with invalid status `On Hold` | PASS |
| 3 | PUT for non-existing ID `999` | PASS |

Add genuine screenshots to the placeholders when available. Do not treat the placeholders in this document as captured screenshots.

## MongoDB CRUD and persistence verification

The following integration checks were performed against the updated backend using temporary dummy records. The records were removed after the restart check. No screenshots were captured for these checks.

| Check | Observed result |
|---|---|
| `GET /` and `GET /applications` | Both returned `200 OK`. |
| `POST /applications` with `jobTitle` and optional `email` | Returned `201 Created`; stored the role mapping, email, default `Pending` status, and sequential numeric IDs. |
| `POST /applications` with an empty candidate name | Returned `400 Bad Request`. |
| `PUT /applications/:id` with status `On Hold` | Returned `400 Bad Request`. |
| `PUT /applications/not-a-number` | Returned `400 Bad Request`. |
| `PUT /applications/:id` for a valid but missing numeric ID | Returned `404 Not Found`. |
| `PUT /applications/:id` with status `Selected` | Returned `200 OK`. |
| Restart backend, then fetch the test candidates | Both records, the updated status, and optional email were still present in MongoDB. |
| `DELETE /applications/:id` for both test candidates | Returned `200 OK`; a subsequent list confirmed they were removed. |
| `DELETE /applications/:id` for a missing numeric ID | Returned `404 Not Found`. |

The numeric counter is intentionally not decremented during cleanup; the next generated ID continues above the IDs used in this verification.
