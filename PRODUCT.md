# CUBE — Employee Monitoring & Attendance

## Product Truth
CUBE is an internal Indonesian employee management, geofenced attendance, and daily task reporting web application built with Next.js, Tailwind CSS, and Supabase.

## Audience & Scene
- **Employees** clock in/out on mobile phones as they arrive at or leave the office, log daily tasks (including Markdown bulk paste with severity levels `[c]`, `[h]`, `[m]`, `[l]`), check team presence, and review personal attendance history.
- **HR Admins & Supervisors** operate from desktop monitors in a bright daytime office to monitor real-time daily attendance, verify geofence compliance, inspect employee task progress, export CSV attendance reports, manage employee roles/departments/office assignments, and configure office GPS coordinates and work schedules.

## Mode & Core Surface
- **Surface Mode**: Operate (working productivity software; clarity, scannability, data density, and familiar controls come first).
- **Lighting**: Light-first bright daytime office environment with crisp architectural paper/stone surfaces and optional dark mode toggle.

## Core Features (Must Always Be Preserved)
- Email/password login, employee registration, forgot password, and password update flows.
- Live WIB digital clock, browser geolocation geofence validation, Clock-In / Clock-Out with optional notes, and work duration calculation.
- Daily task sheet with Markdown bulk parser, severity sorting/watermarks, completion toggle, blocker toggle, and deletion.
- Team presence directory with search and status filters.
- Employee attendance history with monthly filter and expandable daily task logs.
- Admin Daily Monitor with date picker, search, status filters, Google Maps coordinate links, and expandable task logs.
- Admin Attendance Report with date range, employee, and department filters plus UTF-8 BOM CSV export.
- Admin Employee Manager (department, office placement, role, active status — editable by HR_ADMIN, read-only for SUPERVISOR).
- Admin Office & Geofence Manager (coordinates, GPS autofill, safe radius, work hours — editable by HR_ADMIN, read-only for SUPERVISOR).
