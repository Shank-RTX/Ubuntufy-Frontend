#!/bin/bash

missing=0

check_file () {
  if [ ! -f "$1" ]; then
    echo "❌ Missing file: $1"
    missing=1
  else
    echo "✅ Found file: $1"
  fi
}

check_dir () {
  if [ ! -d "$1" ]; then
    echo "❌ Missing directory: $1"
    missing=1
  else
    echo "✅ Found directory: $1"
  fi
}

echo "🔍 Checking Ubuntufy TypeScript structure..."
echo ""

# DIRECTORIES
check_dir src/api
check_dir src/assets
check_dir src/components
check_dir src/contexts
check_dir src/hooks
check_dir src/layouts
check_dir src/pages
check_dir src/routes
check_dir src/services
check_dir src/types
check_dir src/utils

echo ""

# CORE FILES
check_file src/main.tsx
check_file src/App.tsx
check_file src/index.css
check_file vite.config.ts
check_file tsconfig.json

echo ""

# PUBLIC PAGES
check_file src/pages/public/Home.tsx
check_file src/pages/public/Login.tsx
check_file src/pages/public/VerifyOTP.tsx

echo ""

# TEACHER PAGES
check_file src/pages/teacher/TeacherDashboard.tsx
check_file src/pages/teacher/Students.tsx
check_file src/pages/teacher/Attendance.tsx
check_file src/pages/teacher/Marks.tsx

echo ""

# PARENT PAGES
check_file src/pages/parent/ParentDashboard.tsx
check_file src/pages/parent/ChildSummary.tsx

echo ""

# ADMIN PAGES
check_file src/pages/admin/AdminDashboard.tsx
check_file src/pages/admin/ManageStudents.tsx

echo ""

# API FILES
check_file src/api/authApi.ts
check_file src/api/studentApi.ts
check_file src/api/marksApi.ts
check_file src/api/attendanceApi.ts

echo ""

# TYPE FILES
check_file src/types/auth.types.ts
check_file src/types/student.types.ts
check_file src/types/api.types.ts

echo ""

if [ $missing -eq 0 ]; then
  echo "🎉 All required files and folders exist."
else
  echo "⚠️ Some files or folders are missing."
fi
