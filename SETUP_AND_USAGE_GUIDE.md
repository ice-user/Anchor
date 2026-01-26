# Teacher Course Scheduling System - Setup & Usage Guide

## Quick Start

### Prerequisites
- Node.js (v18+)
- PostgreSQL database
- npm or yarn

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```
   DATABASE_URL=postgresql://user:password@localhost:5432/anchor
   SESSION_SECRET=your-secret-key-here
   PORT=5000
   NODE_ENV=development
   ```

3. **Initialize the database**
   ```bash
   npm run db:generate
   npm run db:push
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

The application will be available at `http://localhost:5000`

## User Roles

### Creating a Teacher Account
1. Register as a normal user
2. Go to your Dashboard
3. Look for a role selector to switch to "Teacher" (creator role)
4. Access the Teacher Dashboard from the sidebar

### Creating a Student Account
1. Register as a normal user
2. You're ready to enroll in courses

## Complete Workflow

### Teacher Workflow: Creating and Managing a Course

1. **Go to Teacher Dashboard**
   - Click "Teach" in the sidebar (visible to teachers only)

2. **Create a Course**
   - Click "Create Course" button
   - Fill in course title and description
   - Optional: Add a thumbnail URL
   - Click "Create Course"

3. **Schedule Classes**
   - In your course card, click the calendar icon
   - Click "Schedule New Class"
   - Fill in:
     - Class Title (e.g., "Week 1 Introduction")
     - Description (optional agenda)
     - Start Time and End Time (use datetime picker)
     - Time Zone
     - Meeting Platform (Google Meet, Teams, Zoom, or Custom)
     - Meeting URL
   - Click "Schedule Class"

4. **Manage Students**
   - Click the users icon on your course card
   - View all students enrolled with their status
   - Statuses: pending, approved, rejected

5. **Cancel Classes**
   - In the class schedules section, click "Cancel Class"
   - The class will be marked as canceled

### Student Workflow: Enrolling and Joining Classes

1. **Browse Courses**
   - Click "Browse Courses" in the sidebar
   - Search or scroll through available courses
   - Click "View & Enroll" on a course

2. **Enroll in a Course**
   - Review the course details
   - Click "Enroll Now" or "Enroll with Code" (if required)
   - If enrollment code is required, enter the code provided by the teacher
   - Click "Submit"

3. **View Your Classes**
   - After enrollment, click "My Classes" in the sidebar
   - You'll see an interactive calendar

4. **Calendar Views**
   - **Month View**: See all your classes in a monthly calendar
   - **Week View**: 7-day detailed view
   - **Day View**: Detailed view of a single day

5. **Join a Class**
   - Click on any class in the calendar
   - If the class is ongoing or hasn't started yet, you'll see a "Join Now" or "Open" button
   - Click it to open the meeting in a new tab

## Feature Details

### Class Scheduling Features

#### Time Zones
Available options:
- UTC
- EST (Eastern)
- CST (Central)
- MST (Mountain)
- PST (Pacific)
- IST (India)

#### Meeting Platforms
- **Google Meet**: Direct integration, paste the meet URL
- **Microsoft Teams**: Paste your Teams meeting URL
- **Zoom**: Paste your Zoom meeting URL
- **Custom Link**: Any other video conference platform

#### Recurring Classes (Future Enhancement)
Currently scheduled, select weekly or bi-weekly patterns

### Enrollment Methods

#### Open Enrollment
- Students can enroll without any code
- Teacher can set to require approval or auto-approve

#### Code-Based Enrollment
- Teacher sets a course code when creating a course
- Students must enter the code to enroll

#### Approval Workflow
- If "Requires Approval" is checked, enrollments go to "pending"
- Teacher manually reviews and approves/rejects
- Only approved students can see classes

### Calendar Features

#### Smart Indicators
- **Green**: Ongoing classes (in progress)
- **Blue**: Upcoming classes (not started)
- **Red**: Canceled classes
- Classes show platform icons for quick identification

#### Timezone Handling
- All times stored in UTC on server
- Displayed in selected timezone for each class
- Automatic conversion for accuracy

## Troubleshooting

### Issue: Cannot access Teacher Dashboard
**Solution**: 
- Ensure you've set your user role to "creator" or "admin"
- Refresh the page
- Check that you're logged in

### Issue: Meeting URL not showing for students
**Solution**:
- Ensure the student has approved enrollment status
- Check that the class hasn't been canceled
- Clear browser cache and reload

### Issue: Classes not appearing in calendar
**Solution**:
- Verify you're enrolled in the course with "approved" status
- Check the timezone is correctly set
- Ensure the class date/time is valid

### Issue: Cannot find enrollment code
**Solution**:
- Ask your teacher for the course code
- Check if the course requires a code (some have open enrollment)
- The course code is set by the teacher in course settings

## API Endpoints Summary

### For Teachers
```
POST   /api/teacher/courses                    Create course
GET    /api/teacher/courses                    List your courses
PATCH  /api/teacher/courses/:id                Update course
DELETE /api/teacher/courses/:id                Delete course

POST   /api/courses/:courseId/classes          Schedule class
GET    /api/courses/:courseId/classes          List classes
PATCH  /api/class-schedules/:id                Edit class
POST   /api/class-schedules/:id/cancel         Cancel class

GET    /api/courses/:courseId/students         View enrolled students
```

### For Students
```
GET    /api/enrollments                        View your enrollments
POST   /api/enrollments                        Enroll in course
GET    /api/my-classes                         Get your class schedule
```

### Public
```
GET    /api/public/courses/:id                 Get course info (public)
```

## Security Features

- ✅ Backend access control (not just frontend)
- ✅ Only authenticated users can enroll
- ✅ Only enrolled approved students see classes
- ✅ Only teachers can modify their own courses
- ✅ Role-based route protection
- ✅ Meeting URLs only served to enrolled students
- ✅ CSRF protection via session tokens

## Best Practices

### For Teachers
1. Always test meeting links before the class starts
2. Send reminder notifications to students (future feature)
3. Include clear agenda in class description
4. Use consistent timezones across all classes
5. Cancel classes in advance if needed

### For Students
1. Check "My Classes" calendar regularly
2. Join a few minutes early
3. Note the timezone of classes
4. Bookmark frequently used courses
5. Check enrollment status (pending/approved)

## Limitations & Future Enhancements

### Current Limitations
- Recurring classes are template-based (manual creation needed)
- No email notifications
- No attendance tracking
- No class recordings

### Planned Features
- Email notifications for class changes
- Automatic recurring class generation
- Student attendance tracking
- Class recording and replay
- Discussion forums
- Assignment system
- Certificate generation
- Advanced reporting

## Support & Feedback

For issues or feature requests:
1. Check the troubleshooting section above
2. Review the comprehensive documentation in `COURSE_SCHEDULING_SYSTEM.md`
3. Check browser console for error messages
4. Verify all environment variables are set correctly

## Database Schema Reference

See `COURSE_SCHEDULING_SYSTEM.md` for complete database schema including all tables and fields.
