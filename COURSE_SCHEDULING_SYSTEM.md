# Teacher Course Scheduling, Enrollment & Student Calendar System

## Overview

This is a comprehensive role-based education platform feature that enables:
- **Teachers** to create courses, schedule live classes with multiple meeting platforms, and manage student enrollments
- **Students** to browse courses, enroll, view their class schedules via an interactive calendar system
- **Access control** ensuring only enrolled students can access class content and meeting links

## Features Implemented

### 1. Teacher Dashboard
**Location**: `/teacher`

Teachers (users with `creator` or `admin` role) can:

#### Course Management
- ✅ Create new courses with title, description, and thumbnail
- ✅ Edit existing courses
- ✅ Delete courses
- ✅ View all their courses in a grid layout

#### Class Scheduling
- ✅ Schedule live classes under specific courses
- ✅ Set class details:
  - Title
  - Description/agenda
  - Start and end times
  - Time zone selection
  - Meeting platform (Google Meet, Microsoft Teams, Zoom, Custom Link)
  - Meeting URL
  - Optional recurring schedule (weekly, bi-weekly)
- ✅ Edit scheduled classes
- ✅ Cancel classes
- ✅ View all scheduled classes

#### Student Management
- ✅ View list of enrolled students per course
- ✅ See enrollment status (pending, approved, rejected)

### 2. Student Enrollment System
**Location**: `/courses/:id` (Enrollment page)

#### Public Course Browse
- ✅ Students can view course details without enrollment
- ✅ See enrolled student count
- ✅ View course description and thumbnail

#### Enrollment Methods
- ✅ Open enrollment (no code required)
- ✅ Enrollment via course code (if teacher requires)
- ✅ Automatic approval or pending status based on teacher settings

#### Enrollment Data
- ✅ Stores student ID, course ID
- ✅ Tracks enrollment status: pending, approved, rejected
- ✅ Timestamp of enrollment

### 3. Access Control
- ✅ Backend enforcement of access control (not just frontend)
- ✅ Only enrolled students can see class schedules
- ✅ Only enrolled students can access meeting links
- ✅ Meeting URLs hidden from non-enrolled users
- ✅ Class schedules only visible if student has approved enrollment

### 4. Student Dashboard & Calendar
**Location**: `/dashboard`

#### Calendar Views
- ✅ **Month View**: Overview of all classes with visual indicators
- ✅ **Week View**: Detailed 7-day view with time slots
- ✅ **Day View**: Full details of classes on selected day

#### Calendar Features
- ✅ Displays all scheduled classes from enrolled courses
- ✅ Shows class title, course name, date, and time
- ✅ Correct timezone handling and display
- ✅ "Join Class" button linking to meeting URL
- ✅ Auto-updates when teachers add/edit/cancel classes
- ✅ Hides classes from non-enrolled courses
- ✅ Shows canceled classes with visual indicator
- ✅ Highlights ongoing classes

#### Class Information Display
- ✅ Class title and course name
- ✅ Date and time (with timezone)
- ✅ Meeting platform icon and name
- ✅ Meeting link
- ✅ Status indicators (upcoming, ongoing, canceled)

### 5. Navigation & UI
- ✅ Updated sidebar with new navigation links
- ✅ "Teach" button for teachers to access teacher dashboard
- ✅ "My Classes" link for students to view calendar
- ✅ "Manage Courses" button on courses page for teachers
- ✅ Conditional navigation based on user role

## Database Schema

### New Tables

#### `enrollments`
```sql
- id: serial PRIMARY KEY
- student_id: integer FOREIGN KEY → users
- course_id: integer FOREIGN KEY → courses
- status: text ('pending', 'approved', 'rejected')
- enrollment_code: text
- enrolled_at: timestamp
```

#### `class_schedules`
```sql
- id: serial PRIMARY KEY
- course_id: integer FOREIGN KEY → courses
- title: text
- description: text
- start_time: timestamp
- end_time: timestamp
- time_zone: text
- meeting_platform: text ('google_meet', 'ms_teams', 'zoom', 'custom')
- meeting_url: text
- is_recurring: boolean
- recurring_pattern: text ('weekly', 'bi-weekly')
- is_canceled: boolean
- canceled_at: timestamp
- created_at: timestamp
- updated_at: timestamp
```

#### Updated `courses` Table
```sql
- teacher_id: integer FOREIGN KEY → users (explicit teacher reference)
- course_code: text UNIQUE (for enrollment codes)
- requires_approval: boolean (teacher approval required)
- created_at: timestamp
- updated_at: timestamp
```

## API Endpoints

### Teacher Routes

#### Courses
- `GET /api/teacher/courses` - List teacher's courses
- `POST /api/teacher/courses` - Create new course
- `PATCH /api/teacher/courses/:id` - Update course
- `DELETE /api/teacher/courses/:id` - Delete course

#### Class Schedules
- `GET /api/courses/:courseId/classes` - List class schedules
- `POST /api/courses/:courseId/classes` - Create class schedule
- `PATCH /api/class-schedules/:id` - Update class schedule
- `POST /api/class-schedules/:id/cancel` - Cancel class

#### Students
- `GET /api/courses/:courseId/students` - List enrolled students

### Student Routes

#### Enrollments
- `GET /api/enrollments` - List student's enrollments
- `POST /api/enrollments` - Enroll in course

#### Classes
- `GET /api/my-classes` - Get all student's class schedules

### Public Routes

#### Browse
- `GET /api/public/courses/:id` - Get public course info

## Frontend Components

### Pages
- `TeacherDashboard.tsx` - Teacher course management interface
- `CourseEnrollment.tsx` - Course enrollment page
- `StudentCalendar.tsx` - Student calendar with multiple views

### Components
- `ClassScheduleDialog.tsx` - Create/manage class schedules
- `EnrolledStudentsDialog.tsx` - View enrolled students
- `StudentCalendar.tsx` - Calendar component with month/week/day views

## User Roles & Permissions

### Teacher (role: "creator" or "admin")
- Can create and manage courses
- Can schedule classes
- Can view enrolled students
- Can cancel classes
- Cannot enroll in courses as student

### Student (role: "user")
- Can browse all courses
- Can enroll in courses
- Can view their enrolled courses' class schedules
- Cannot create or manage courses

## Key Implementation Details

### Access Control
- Backend validation ensures students can only see their enrolled courses' classes
- Meeting URLs are only served to enrolled students
- Role-based middleware protects teacher-only endpoints

### Real-time Updates
- React Query handles cache invalidation and auto-updates
- Changes to class schedules immediately reflect in student calendars
- Enrollment status changes update student views

### Timezone Support
- Multiple timezone options available
- Server stores in UTC, displays in user's selected timezone
- Timezone information shown in all class views

### Meeting Platform Integration
- Support for:
  - Google Meet
  - Microsoft Teams
  - Zoom
  - Custom links
- Direct links to meeting URLs
- Platform icons and labels for easy identification

## Testing the System

### As a Teacher:
1. Sign up/login with a user account
2. Go to "Courses" page → Click "Manage Courses"
3. Create a course with title and description
4. Click the calendar icon to schedule classes
5. Add meeting details and times
6. View enrolled students with the users icon

### As a Student:
1. Sign up/login with a regular user account
2. Go to "Browse Courses"
3. Click "View & Enroll" on any course
4. Enroll (with or without code based on course settings)
5. Go to "My Classes" in the sidebar
6. View your calendar with multiple viewing options
7. Join classes when they're scheduled

## Technology Stack

- **Frontend**: React with TypeScript
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **UI Components**: Shadcn/UI
- **State Management**: React Query
- **Routing**: Wouter
- **Forms**: React Hook Form with Zod validation

## File Structure

```
client/src/
├── pages/
│   ├── TeacherDashboard.tsx
│   ├── CourseEnrollment.tsx
│   └── Dashboard.tsx (with StudentCalendar)
├── components/
│   ├── ClassScheduleDialog.tsx
│   ├── EnrolledStudentsDialog.tsx
│   ├── StudentCalendar.tsx
│   └── Layout.tsx (updated navigation)
└── hooks/
    └── use-auth.tsx

server/
├── routes/
│   ├── teacherRoutes.ts
│   └── enrollmentRoutes.ts
├── storage.ts (updated with new methods)
├── routes.ts (updated with new routes)
└── index.ts

shared/
├── schema.ts (new tables: enrollments, classSchedules)
└── routes.ts (new API route definitions)

migrations/
└── 0001_add_enrollments_and_class_schedules.sql
```

## Environment Setup

Ensure the following are configured:
- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Session encryption key
- Server running on port 5000 (configurable via PORT env var)

## Future Enhancements

- Email notifications for class scheduling
- Automatic recurring class generation
- Student attendance tracking
- Peer-to-peer messaging between students and teachers
- Certificate generation on course completion
- Payment integration for paid courses
- Class recordings and replays
- Discussion forums per course
- Assignment submission system
