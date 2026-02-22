import User from '../models/User.js';
import Employee from '../models/Employee.js';
import jwt from 'jsonwebtoken';
import cloudinary from '../config/cloudinary.js';
import dotenv from 'dotenv';
dotenv.config();

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

const resolvers = {
  Query: {
    // Login - accepts username or email
    login: async (_, { username_or_email, password }) => {
      try {
        // Find user by username or email
        const user = await User.findOne({
          $or: [{ username: username_or_email }, { email: username_or_email }],
        });

        if (!user) {
          throw new Error('Invalid credentials. User not found.');
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
          throw new Error('Invalid credentials. Incorrect password.');
        }

        const token = generateToken(user._id);

        return {
          token,
          user,
          message: 'Login successful!',
        };
      } catch (error) {
        throw new Error(error.message);
      }
    },

    // Get all employees
    getAllEmployees: async () => {
      try {
        const employees = await Employee.find();
        if (!employees || employees.length === 0) {
          throw new Error('No employees found.');
        }
        return employees;
      } catch (error) {
        throw new Error(error.message);
      }
    },

    // Search employee by ID
    searchEmployeeById: async (_, { eid }) => {
      try {
        const employee = await Employee.findById(eid);
        if (!employee) {
          throw new Error(`Employee with ID ${eid} not found.`);
        }
        return employee;
      } catch (error) {
        throw new Error(error.message);
      }
    },

    // Search employee by designation or department
    searchEmployeeByDesignationOrDepartment: async (_, { designation, department }) => {
      try {
        if (!designation && !department) {
          throw new Error('Please provide either designation or department to search.');
        }

        let employees = [];

        if (designation && department) {
          employees = await Employee.find({
            $or: [
              { designation: new RegExp(designation, 'i') },
              { department: new RegExp(department, 'i') },
            ],
          });
        } else if (designation) {
          employees = await Employee.findByDesignation(designation);
        } else if (department) {
          employees = await Employee.findByDepartment(department);
        }

        if (!employees || employees.length === 0) {
          throw new Error('No employees found matching the criteria.');
        }

        return employees;
      } catch (error) {
        throw new Error(error.message);
      }
    },
  },

  Mutation: {
    // Signup
    signup: async (_, { username, email, password }) => {
      try {
        // Check if username already exists
        const existingUsername = await User.findOne({ username });
        if (existingUsername) {
          throw new Error('Username already taken. Please choose a different username.');
        }

        // Check if email already exists
        const existingEmail = await User.findOne({ email });
        if (existingEmail) {
          throw new Error('Email already registered. Please use a different email.');
        }

        // Validate email format
        const emailRegex = /^\S+@\S+\.\S+$/;
        if (!emailRegex.test(email)) {
          throw new Error('Invalid email format.');
        }

        // Validate password length
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters long.');
        }

        const user = new User({ username, email, password });
        await user.save();

        const token = generateToken(user._id);

        return {
          token,
          user,
          message: 'Account created successfully!',
        };
      } catch (error) {
        throw new Error(error.message);
      }
    },

    // Add new employee
    addEmployee: async (_, {
      first_name, last_name, email, gender,
      designation, salary, date_of_joining, department, employee_photo
    }) => {
      try {
        // Check if email already exists
        const existingEmployee = await Employee.findOne({ email });
        if (existingEmployee) {
          throw new Error('An employee with this email already exists.');
        }

        // Validate salary
        if (salary < 1000) {
          throw new Error('Salary must be at least 1000.');
        }

        // Validate gender
        if (gender && !['Male', 'Female', 'Other'].includes(gender)) {
          throw new Error('Gender must be Male, Female, or Other.');
        }

        let photoUrl = null;

        // Upload photo to Cloudinary if provided
        if (employee_photo) {
          try {
            const uploadResult = await cloudinary.uploader.upload(employee_photo, {
              folder: 'comp3133_employees',
              transformation: [{ width: 300, height: 300, crop: 'fill' }],
            });
            photoUrl = uploadResult.secure_url;
          } catch (uploadError) {
            throw new Error('Failed to upload employee photo: ' + uploadError.message);
          }
        }

        const employee = new Employee({
          first_name,
          last_name,
          email,
          gender,
          designation,
          salary,
          date_of_joining: new Date(date_of_joining),
          department,
          employee_photo: photoUrl,
        });

        await employee.save();

        return {
          message: 'Employee added successfully!',
          employee,
        };
      } catch (error) {
        throw new Error(error.message);
      }
    },

    // Update employee by ID
    updateEmployee: async (_, { eid, ...updateData }) => {
      try {
        const employee = await Employee.findById(eid);
        if (!employee) {
          throw new Error(`Employee with ID ${eid} not found.`);
        }

        // Validate salary if provided
        if (updateData.salary && updateData.salary < 1000) {
          throw new Error('Salary must be at least 1000.');
        }

        // Validate gender if provided
        if (updateData.gender && !['Male', 'Female', 'Other'].includes(updateData.gender)) {
          throw new Error('Gender must be Male, Female, or Other.');
        }

        // Upload new photo to Cloudinary if provided
        if (updateData.employee_photo) {
          try {
            const uploadResult = await cloudinary.uploader.upload(updateData.employee_photo, {
              folder: 'comp3133_employees',
              transformation: [{ width: 300, height: 300, crop: 'fill' }],
            });
            updateData.employee_photo = uploadResult.secure_url;
          } catch (uploadError) {
            throw new Error('Failed to upload employee photo: ' + uploadError.message);
          }
        }

        // Convert date if provided
        if (updateData.date_of_joining) {
          updateData.date_of_joining = new Date(updateData.date_of_joining);
        }

        const updatedEmployee = await Employee.findByIdAndUpdate(
          eid,
          { ...updateData },
          { new: true, runValidators: true }
        );

        return {
          message: 'Employee updated successfully!',
          employee: updatedEmployee,
        };
      } catch (error) {
        throw new Error(error.message);
      }
    },

    // Delete employee by ID
    deleteEmployee: async (_, { eid }) => {
      try {
        const employee = await Employee.findById(eid);
        if (!employee) {
          throw new Error(`Employee with ID ${eid} not found.`);
        }

        await Employee.findByIdAndDelete(eid);

        return {
          message: `Employee ${employee.first_name} ${employee.last_name} deleted successfully!`,
          success: true,
        };
      } catch (error) {
        throw new Error(error.message);
      }
    },
  },
};

export default resolvers;
