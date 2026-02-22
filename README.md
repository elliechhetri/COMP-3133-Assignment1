# COMP3133 - Assignment 1
## Employee Management System
**Student ID:** 101514070  
**Course:** COMP 3133 - Full Stack Development II

---

## 🚀 Tech Stack
- Node.js + Express
- GraphQL (Apollo Server)
- MongoDB Atlas (Mongoose)
- Cloudinary (Employee Photo Storage)
- JWT Authentication
- bcryptjs (Password Encryption)

---

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/elliechhetri/COMP3133_101514070_Assignment1.git

# Navigate to project directory
cd COMP3133_101514070_Assignment1

# Install dependencies
npm install

# Create .env file and add your credentials (see .env.example)
# Start the server
npm start
```

---

## ⚙️ Environment Variables
Create a `.env` file in the root directory:
```
PORT=4000
DB_USER_NAME=your_mongodb_username
DB_PASSWORD=your_mongodb_password
CLUSTER_ID=your_cluster_id
DB_NAME=comp3133_101514070_Assignment1
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

---

## 📡 GraphQL API Endpoints

### Mutations
| Operation | Description |
|-----------|-------------|
| `signup` | Create a new user account |
| `addEmployee` | Add a new employee with photo |
| `updateEmployee` | Update employee details |
| `deleteEmployee` | Delete employee by ID |

### Queries
| Operation | Description |
|-----------|-------------|
| `login` | Login with username/email and password |
| `getAllEmployees` | Get all employees |
| `searchEmployeeById` | Search employee by ID |
| `searchEmployeeByDesignationOrDepartment` | Search by designation or department |

---

## 🧪 Sample Test Credentials
```
Username: testuser
Email: testuser@comp3133.com
Password: test123
```

---

## 🔗 GraphQL Playground
After starting the server, visit: `http://localhost:4000/graphql`
