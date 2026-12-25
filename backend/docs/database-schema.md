# Database Schema - Recruitment Portal

## Database and collections

- **Database:** MongoDB Atlas
- **Candidate collection:** `candidates` (Mongoose model `Candidate`)
- **Counter collection:** `counters` (stores the numeric ID sequence)

MongoDB's default `_id` remains the internal document identifier. The separate numeric `id` is used by the existing API routes and responses.

## Candidate model

| Field | Data type | Required | Description |
|---|---|---|---|
| `id` | Number | Yes | Unique, increasing numeric API ID. A MongoDB unique index prevents duplicates. |
| `candidateName` | String | Yes | Candidate's name; trimmed and required. |
| `email` | String | No | Optional candidate email; trimmed when provided. |
| `role` | String | Yes | Applied position; the existing API's `jobTitle` field is stored here. |
| `status` | String | Yes | Application status. |
| `createdAt` | Date | Yes | Automatically set when the document is created. |
| `updatedAt` | Date | Yes | Automatically updated when the document changes. |

## Defaults and allowed values

- `status` defaults to `Pending`.
- `status` accepts only `Pending`, `Selected`, or `Rejected`.
- New records are created as `Pending`; only pending candidates can be updated through the API.

## Numeric ID counter

The `counters` collection stores a `seq` value under the `_id` value `candidate`. Candidate creation atomically increments this value, so concurrent requests receive distinct IDs. At startup, the counter is synchronized to at least the highest candidate `id` already stored. Deleting a candidate does not decrement the counter, so a previously used ID is not reused.

## API field mapping

For compatibility, clients continue to send and receive `jobTitle`. The server maps this to the model's `role` field in MongoDB. The model's optional `email` is accepted during creation and returned when present.

## Validation

- Candidate name and job title must be strings with non-whitespace values.
- Mongoose also requires `candidateName`, numeric `id`, and `role`.
- Status values are restricted by the schema enum and the API's transition checks.