# 🚗 SparkleWash - Admin Access Guide

## 🔒 Hidden Admin Panel
To improve security, the admin panel button is hidden from regular users. It can only be accessed via specific "Secret URLs".

### 1. How to Login
Add one of the following "Hashes" to the end of your website URL in the browser address bar:

- `/#/admin-portal` (Recommended)
- `/#/manage`
- `/#/sparklewash-admin`

**Example:**
If your website is at `http://localhost:5173`, type:
`http://localhost:5173/#/admin-portal`

### 2. Credentials

| Role | Username | Password | Permissions |
|------|----------|----------|-------------|
| **Super Admin** | `admin` | `admin@2024` | Full Access (Delete, Edit, Manage) |
| **Manager** | `manager` | `manager@2024` | Standard Access |

### 3. Troubleshooting
- If the login modal doesn't appear, refresh the page and try typing the URL again.
- Ensure you include the `#` symbol.
