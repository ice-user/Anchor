# Quick Reference Guide

## URLs

| Page | URL | Role |
|------|-----|------|
| Home | `/` | All |
| Login | `/login` | All |
| Register | `/register` | All |
| Take Quiz | `/quiz` | All |
| Browse Courses | `/courses` | All |
| Course Detail | `/courses/:id` | All |
| Teacher Dashboard | `/teacher` | Teacher Only |
| My Classes Calendar | `/dashboard` | Student |

## Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| (Future: Add class) | N/A |
| (Future: Quick search) | N/A |

## Database Tables

### enrollments
- For student course enrollment tracking
- Statuses: pending, approved, rejected

### class_schedules  
- For scheduled classes/meetings
- Includes platform (google_meet, ms_teams, zoom, custom)
- Tracks if canceled

### courses (enhanced)
- Added: teacher_id, course_code, requires_approval
- Added: createdAt, updatedAt

## Common API Calls

### Enroll in Course
```javascript
POST /api/enrollments
{
  "courseId": 1,
  "enrollmentCode": "optional-code"
}
```

### Create Class
```javascript
POST /api/courses/:courseId/classes
{
  "title": "Class Title",
  "description": "Optional",
  "startTime": "2024-02-01T10:00:00",
  "endTime": "2024-02-01T11:00:00",
  "timeZone": "EST",
  "meetingPlatform": "google_meet",
  "meetingUrl": "https://meet.google.com/..."
}
```

### Get My Classes
```javascript
GET /api/my-classes
```

## Navigation Map

```
Home (Dashboard)
├── Take Quiz
├── Browse Courses
│   ├── View Course Details
│   └── Enroll
├── My Classes (Calendar)
│   ├── Month View
│   ├── Week View
│   └── Day View
└── Teach (Teachers only)
    ├── Create Course
    ├── Manage Classes
    └── View Students
```

## Status Indicators

### Enrollment Status
- 🟡 Pending - Awaiting teacher approval
- 🟢 Approved - Can access classes
- 🔴 Rejected - Cannot access

### Class Status
- 🔵 Upcoming - Not started
- 🟢 Ongoing - Currently happening
- ❌ Canceled - Will not occur

## Meeting Platforms

| Platform | Icon | URL Format |
|----------|------|-----------|
| Google Meet | 🔴 | https://meet.google.com/... |
| Microsoft Teams | 📱 | https://teams.microsoft.com/... |
| Zoom | 🎥 | https://zoom.us/j/... |
| Custom | 🔗 | Any URL |

## Time Zones

Supported:
- UTC
- EST (Eastern Standard)
- CST (Central Standard)
- MST (Mountain Standard)
- PST (Pacific Standard)
- IST (Indian Standard)

## Validation Rules

### Course
- Title: Required, min 1 char
- Description: Required, min 1 char
- Thumbnail: Optional URL

### Class Schedule
- Title: Required
- Start Time: Required, valid datetime
- End Time: Required, must be after start
- Meeting URL: Required
- Platform: Required

### Enrollment
- Course ID: Required
- Code: Optional (required if course has one)

## Role Permissions

### Teacher (creator/admin)
- ✅ Create courses
- ✅ Schedule classes
- ✅ Edit/delete own courses
- ✅ Cancel classes
- ✅ View enrolled students
- ❌ Cannot enroll as student

### Student (user)
- ✅ View all courses
- ✅ Enroll in courses
- ✅ View own classes
- ✅ View calendar
- ❌ Cannot manage courses

## Environment Variables

```
DATABASE_URL=postgresql://user:password@host:5432/dbname
SESSION_SECRET=your-secret-key
PORT=5000
NODE_ENV=development
```

## Error Codes

| Code | Meaning |
|------|---------|
| 400 | Bad request (validation error) |
| 401 | Not authenticated |
| 403 | Not authorized (insufficient permissions) |
| 404 | Not found |
| 409 | Conflict (e.g., already enrolled) |
| 500 | Server error |

## Common Issues & Quick Fixes

| Issue | Fix |
|-------|-----|
| Can't see Teacher option | Switch to creator role first |
| Classes not showing | Check enrollment status is "approved" |
| Can't enroll | Sign in first, or check if code is needed |
| Meeting link not working | Check URL is valid and course is enrolled |
| Calendar empty | Make sure you're on the right date |

## File Locations

### New Features
- Teacher Dashboard: `client/src/pages/TeacherDashboard.tsx`
- Student Calendar: `client/src/components/StudentCalendar.tsx`
- Course Enrollment: `client/src/pages/CourseEnrollment.tsx`

### API Routes
- Teacher APIs: `server/routes/teacherRoutes.ts`
- Student APIs: `server/routes/enrollmentRoutes.ts`

### Database
- Schema: `shared/schema.ts`
- Storage Methods: `server/storage.ts`
- Routes Definition: `shared/routes.ts`

## Development Commands

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Type check
npm run check

# Database commands
npm run db:generate
npm run db:push
npm run db:studio
```

## Testing Checklist

### Teacher Test
- [ ] Create course
- [ ] Edit course
- [ ] Delete course
- [ ] Schedule class
- [ ] Edit class
- [ ] Cancel class
- [ ] View enrolled students

### Student Test
- [ ] Browse courses
- [ ] Enroll in course
- [ ] View my enrollments
- [ ] View my classes calendar
- [ ] Switch between month/week/day
- [ ] Click join class link

### Access Control Test
- [ ] Try to access other student's classes (should fail)
- [ ] Try to join unenrolled course (should fail)
- [ ] View class without enrollment (should fail)

## Performance Tips

- Use correct indexes in database
- Cache queries with React Query
- Minimize re-renders in calendar
- Lazy load calendar components
- Optimize images with thumbnails

## Future Enhancements Roadmap

1. **Q1 2026**: Email notifications
2. **Q2 2026**: Attendance tracking
3. **Q3 2026**: Class recordings
4. **Q4 2026**: Discussion forums
5. **2027**: Certificates & reporting

## Support Resources

- Full docs: `COURSE_SCHEDULING_SYSTEM.md`
- Setup guide: `SETUP_AND_USAGE_GUIDE.md`
- Implementation details: `IMPLEMENTATION_SUMMARY.md`
- Code comments: Throughout codebase

## Contact & Feedback

For questions or issues:
1. Check the documentation
2. Review code comments
3. Check browser console for errors
4. Verify environment setup
