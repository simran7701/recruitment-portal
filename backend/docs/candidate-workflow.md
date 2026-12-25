# Candidate Workflow – Recruitment Portal

## 1. Overview
The Recruitment Portal manages candidate job applications and their selection status.

## 2. Workflow

1. Candidate submits an application.
2. System validates candidate name and job title.
3. If valid, a new application is created.
4. New applications receive the default status: Pending.
5. Recruiter reviews the application.
6. Recruiter can select or reject a pending application.
7. Selected and Rejected are final statuses.

## 3. Application Status

| Status | Description |
|---|---|
| Pending | Application waiting for review |
| Selected | Candidate selected |
| Rejected | Candidate rejected |

## 4. Status Transitions

- Pending → Selected
- Pending → Rejected

Other status transitions are not allowed.

## 5. Permissions

- Candidate: Submit an application.
- Recruiter: Review and update application status.
- System: Validate application data and enforce status rules.

Note: Role-based authentication and authorization are planned; they are not implemented in the current API.

## 6. Validation Rules

- Candidate name is required.
- Job title is required.
- Only Pending applications can be updated.
- Allowed final statuses are Selected and Rejected.
- Application ID must exist.