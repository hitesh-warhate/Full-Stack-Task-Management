# Task Management System API Documentation

Base URL: `/api`

## Authentication

### Register User
Register a new account.
- **URL:** `/auth/register`
- **Method:** `POST`
- **Auth Required:** No
- **Request Body:**
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "confirmPassword": "password123"
  }
  ```
- **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "data": { "id": 1, "name": "John Doe", "email": "john@example.com", "token": "jwt..." }
  }
  ```

### Login User
Authenticate and get a token.
- **URL:** `/auth/login`
- **Method:** `POST`
- **Auth Required:** No
- **Request Body:**
  ```json
  {
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": { "id": 1, "name": "John Doe", "email": "john@example.com", "token": "jwt..." }
  }
  ```

### Get Current User
Get profile of currently logged-in user.
- **URL:** `/auth/me`
- **Method:** `GET`
- **Auth Required:** Yes (Bearer Token)
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "User retrieved successfully",
    "data": { "id": 1, "name": "John Doe", "email": "john@example.com", "created_at": "..." }
  }
  ```

---

## Tasks

All task routes require Authentication (Bearer Token).

### Get All Tasks
Retrieve all tasks for the logged-in user.
- **URL:** `/tasks`
- **Method:** `GET`
- **Auth Required:** Yes
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Tasks retrieved successfully",
    "data": [
      {
        "id": 1,
        "title": "Buy groceries",
        "description": "Milk, eggs, bread",
        "status": "pending",
        "priority": "medium",
        "due_date": "2023-12-01",
        "user_id": 1,
        "created_at": "...",
        "updated_at": "..."
      }
    ]
  }
  ```

### Get Task By ID
Retrieve a specific task.
- **URL:** `/tasks/:id`
- **Method:** `GET`
- **Auth Required:** Yes
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Task retrieved successfully",
    "data": { "id": 1, ... }
  }
  ```

### Create Task
Create a new task.
- **URL:** `/tasks`
- **Method:** `POST`
- **Auth Required:** Yes
- **Request Body:**
  ```json
  {
    "title": "New Task",
    "description": "Task description",
    "status": "pending",
    "priority": "high",
    "due_date": "2023-12-31"
  }
  ```
- **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "Task created successfully",
    "data": { "id": 2, ... }
  }
  ```

### Update Task
Update full task details.
- **URL:** `/tasks/:id`
- **Method:** `PUT`
- **Auth Required:** Yes
- **Request Body:**
  ```json
  {
    "title": "Updated Task Title",
    "description": "Updated description",
    "status": "in-progress",
    "priority": "low",
    "due_date": "2023-12-31"
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Task updated successfully",
    "data": { ... }
  }
  ```

### Update Task Status
Quickly update a task's status.
- **URL:** `/tasks/:id/status`
- **Method:** `PATCH`
- **Auth Required:** Yes
- **Request Body:**
  ```json
  {
    "status": "completed"
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Task status updated successfully",
    "data": { ... }
  }
  ```

### Delete Task
Delete a task.
- **URL:** `/tasks/:id`
- **Method:** `DELETE`
- **Auth Required:** Yes
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Task deleted successfully",
    "data": null
  }
  ```

---

## Error Responses
Standard error format for any failed request (400, 401, 403, 404, 500):
```json
{
  "success": false,
  "message": "Error description here"
}
```
