# SWYNEX Technologies
## Full Stack Development Internship - Task 1
### Design Candidate Workflow

## 1. Project introduction and objective

The Recruitment Portal Candidate Workflow is a backend project developed for SWYNEX Technologies' Full Stack Development Internship, Task 1. Its objective is to provide a simple API for creating and managing candidate applications, validating submitted details, and recording a recruiter's decision.

The current implementation persists candidate records in MongoDB Atlas through Mongoose. The API preserves the existing numeric ID and `jobTitle` contract while storing the applied position in the model's `role` field. This report distinguishes implemented database behavior from planned access-control design.

## 2. Candidate workflow

1. A candidate submits an application with a candidate name and job title.
2. The API validates both values and creates a valid application with `Pending` status.
3. Applications can be listed for review.
4. A recruiter may decide a pending application by changing its status to `Selected` or `Rejected`.
5. Selected and rejected applications are treated as final; the current API does not allow their status to be updated again.
6. An application can be deleted by its ID.

The candidate and recruiter roles describe the intended workflow. Login, identity verification, and role-based permissions are not implemented.

## 3. Candidate statuses

| Status | Meaning | Current implementation |
|---|---|---|
| `Pending` | Application is awaiting review. | Assigned to every newly created application. |
| `Selected` | Candidate has been selected. | Allowed as an update from `Pending`. |
| `Rejected` | Candidate has been rejected. | Allowed as an update from `Pending`. |

## 4. Implemented API endpoints

The Express backend listens on port `5000` after a successful MongoDB connection.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Returns a simple API-running message. |
| GET | `/applications` | Returns MongoDB-backed applications sorted by numeric ID. |
| POST | `/applications` | Validates and creates a candidate application. |
| PUT | `/applications/:id` | Changes the status of an existing pending application. |
| DELETE | `/applications/:id` | Removes an application by ID. |

## 5. Validation rules and error handling

- `candidateName` and `jobTitle` must be strings with non-empty values after trimming whitespace.
- Invalid or missing candidate details return `400 Bad Request`.
- New applications receive a unique, increasing numeric ID and start with `Pending` status.
- Only a pending application can be updated.
- The only accepted update statuses are `Selected` and `Rejected`; invalid statuses return `400 Bad Request`.
- Updating or deleting an application that does not exist returns `404 Not Found`.
- Malformed, non-positive, or non-integer IDs return `400 Bad Request`.
- Attempts to update a non-pending application return `400 Bad Request`.

## 6. Implemented database schema

The Mongoose `Candidate` model persists documents in MongoDB Atlas's `candidates` collection.

| Field | Type | Required | Purpose |
|---|---|---|---|
| `id` | Number | Yes | Unique numeric ID used by existing API routes; protected by a unique index. |
| `candidateName` | String | Yes | Candidate's trimmed name. |
| `email` | String | No | Optional, trimmed email address. |
| `role` | String | Yes | Applied position, mapped from the API's `jobTitle` field. |
| `status` | String | Yes | Enum: `Pending`, `Selected`, or `Rejected`; defaults to `Pending`. |
| `createdAt`, `updatedAt` | Date | Yes | Managed by Mongoose timestamps. |

MongoDB's default `_id` remains internal. A separate atomic counter in the `counters` collection allocates numeric IDs and is synchronized to the maximum stored ID at startup. The sequence is not decremented after deletion, preventing reuse.

## 7. State transitions and permissions

### Designed status transitions

| Current status | Requested status | Designed outcome |
|---|---|---|
| `Pending` | `Selected` | Allowed |
| `Pending` | `Rejected` | Allowed |
| `Selected` or `Rejected` | Any status update | Not allowed |

The current API enforces that only pending applications can be updated and accepts only `Selected` or `Rejected` as the new status.

### Designed roles (not enforced)

| Role | Intended responsibility |
|---|---|
| Candidate | Submit an application. |
| Recruiter | Review applications and decide pending applications. |
| System | Validate application input and status transitions. |

Authentication and role-based authorization are not implemented; current API routes do not verify a caller's role.

## 8. Validation testing summary

The results are recorded in [`validation-evidence.md`](./validation-evidence.md). The three original validation results were supplied for the project; additional GET/POST/PUT/DELETE and restart-persistence checks were run against the updated backend. Screenshot areas remain placeholders; no screenshots are included.

| Test | Scenario | Expected | Observed | Result |
|---|---|---|---|---|
| 1 | POST an application with an empty `candidateName`. | `400 Bad Request` | `400 Bad Request` | PASS |
| 2 | PUT an application with status `On Hold`. | `400 Bad Request` | `400 Bad Request` | PASS |
| 3 | PUT an application with non-existing ID `999`. | `404 Not Found` | `404 Not Found` | PASS |

The MongoDB integration checks also confirmed that numeric IDs increment, accepted status changes and optional email persist after a server restart, and test records can be deleted. Temporary verification records were removed afterward.

## 9. Technologies used

- **Node.js** - JavaScript runtime for the backend.
- **Express.js** - Web framework used to define middleware and API routes.
- **JavaScript** - Language used for the backend and API logic.
- **Mongoose** - Candidate model, schema validation, and MongoDB CRUD operations.
- **dotenv** - Loads backend configuration from `backend/.env`.
- **MongoDB Atlas** - Connected cloud database for persistent candidate data.

## 10. Challenges faced

An earlier integration attempt was blocked by Atlas authentication (`MongoServerError: bad auth : authentication failed`). After the Atlas configuration was corrected, the backend connected successfully. The implementation also needed to preserve the former numeric API IDs while storing documents with MongoDB's internal `_id`; a database counter and unique index address that requirement.

Credentials are intentionally not included in this report. The updated backend connected to Atlas, and a restart-persistence check confirmed that candidate data is stored and retrieved successfully.

## 11. Current limitations

- **Email format is not validated.** Email is optional and stored when supplied.
- **Role-based authentication is not implemented.** Candidate and recruiter responsibilities are workflow design only, not protected permissions.
- **No automated test command is configured.** The package test script remains a placeholder, although the documented API checks were run manually.

## 12. Future improvements

1. Add authentication and role-based authorization for candidates and recruiters.
2. Add email-format validation and any additional business rules required by the portal.
3. Add automated unit and integration tests for API validation, ID allocation, status transitions, and MongoDB persistence.
4. Capture genuine test screenshots and replace the placeholders in the validation evidence document.

## 13. Conclusion

Task 1 now provides an Express API backed by MongoDB Atlas, with a Mongoose Candidate model, unique numeric API IDs, validation, and the candidate status workflow. Manual integration checks confirmed CRUD behavior and persistence across a server restart. Role-based access and automated tests remain future work.
