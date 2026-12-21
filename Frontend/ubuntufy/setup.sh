#!/bin/bash

mkdir -p src/{api,assets/{images,icons,logos},components/{common,layout,auth,students,attendance,marks,notes,dashboard},contexts,hooks,layouts,pages/{public,teacher,parent,admin},routes,services,types,utils}

touch src/api/{authApi.ts,studentApi.ts,marksApi.ts,attendanceApi.ts,notesApi.ts,notificationApi.ts,axios.ts}

touch src/components/common/{Button.tsx,Input.tsx,Modal.tsx,Loader.tsx,EmptyState.tsx,ErrorState.tsx,PageHeader.tsx,ProtectedRoute.tsx}

touch src/components/layout/{Navbar.tsx,Sidebar.tsx,TeacherSidebar.tsx,ParentSidebar.tsx,AdminSidebar.tsx,DashboardLayout.tsx,PublicLayout.tsx}

touch src/components/auth/{PhoneInputForm.tsx,OTPForm.tsx,AuthGuard.tsx}

touch src/components/students/{StudentCard.tsx,StudentTable.tsx,StudentProfile.tsx,StudentAttendance.tsx,StudentMarks.tsx,StudentNotes.tsx}

touch src/components/attendance/{AttendanceGrid.tsx,AttendanceRow.tsx,AttendanceCalendar.tsx,AttendanceStatusBadge.tsx}

touch src/components/marks/{MarksTable.tsx,MarkForm.tsx,MarkCard.tsx,PerformanceChart.tsx}

touch src/components/notes/{NoteForm.tsx,NotesFeed.tsx,NoteCard.tsx,CategoryBadge.tsx}

touch src/components/dashboard/{StatsCard.tsx,QuickActions.tsx,RecentActivity.tsx,NotificationPanel.tsx}

touch src/contexts/{AuthContext.tsx,ThemeContext.tsx}

touch src/hooks/{useAuth.ts,useStudents.ts,useMarks.ts,useAttendance.ts,useNotes.ts}

touch src/layouts/{TeacherLayout.tsx,ParentLayout.tsx,AdminLayout.tsx,AuthLayout.tsx}

touch src/pages/public/{Home.tsx,Login.tsx,VerifyOTP.tsx,Unauthorized.tsx,NotFound.tsx}

touch src/pages/teacher/{TeacherDashboard.tsx,Students.tsx,StudentDetails.tsx,Attendance.tsx,Marks.tsx,NewMark.tsx,Notes.tsx,NewNote.tsx}

touch src/pages/parent/{ParentDashboard.tsx,ChildSummary.tsx,Notifications.tsx}

touch src/pages/admin/{AdminDashboard.tsx,ManageStudents.tsx,NewStudent.tsx,EditStudent.tsx,NotificationLogs.tsx}

touch src/routes/{AppRoutes.tsx,TeacherRoutes.tsx,ParentRoutes.tsx,AdminRoutes.tsx}

touch src/services/{authService.ts,tokenService.ts,timezoneService.ts}

touch src/types/{auth.types.ts,student.types.ts,marks.types.ts,attendance.types.ts,notes.types.ts,api.types.ts}

touch src/utils/{constants.ts,formatDate.ts,validatePhone.ts,roleHelpers.ts,toastMessages.ts}

echo "✅ TypeScript Ubuntufy structure created successfully."
