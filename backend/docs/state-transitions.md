# State Transitions and Permissions

## 1. Initial State

Every new application starts with the Pending status.

## 2. Allowed Transitions

| Current Status | New Status | Allowed |
|---|---|---|
| Pending | Selected | Yes |
| Pending | Rejected | Yes |
| Selected | Rejected | No |
| Selected | Selected | No |
| Rejected | Selected | No |
| Rejected | Rejected | No |

## 3. Permission Rules

| User Role | Permission |
|---|---|
| Candidate | Create application |
| Recruiter | Review and update Pending applications |
| System | Validate status transitions |

Note: Authentication and role-based authorization are not implemented in the current version.

## 4. Business Rules

1. Every application starts as Pending.
2. Only Pending applications can be updated.
3. Recruiter can select or reject a Pending application.
4. Selected and Rejected are final states.
5. Invalid transitions return an error.

## 5. API Response Rules

- Successful update: 200 OK
- Invalid status: 400 Bad Request
- Non-existing application: 404 Not Found