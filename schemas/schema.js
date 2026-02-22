import { gql } from 'graphql-tag';

const typeDefs = gql`
  type User {
    _id: ID
    username: String
    email: String
    created_at: String
    updated_at: String
  }

  type AuthPayload {
    token: String
    user: User
    message: String
  }

  type Employee {
    _id: ID
    first_name: String
    last_name: String
    email: String
    gender: String
    designation: String
    salary: Float
    date_of_joining: String
    department: String
    employee_photo: String
    created_at: String
    updated_at: String
  }

  type EmployeeResponse {
    message: String
    employee: Employee
  }

  type DeleteResponse {
    message: String
    success: Boolean
  }

  type Query {
    # User login - accepts username or email
    login(username_or_email: String!, password: String!): AuthPayload

    # Get all employees
    getAllEmployees: [Employee]

    # Search employee by employee id
    searchEmployeeById(eid: ID!): Employee

    # Search employee by designation or department
    searchEmployeeByDesignationOrDepartment(
      designation: String
      department: String
    ): [Employee]
  }

  type Mutation {
    # User signup
    signup(username: String!, email: String!, password: String!): AuthPayload

    # Add new employee with photo
    addEmployee(
      first_name: String!
      last_name: String!
      email: String!
      gender: String
      designation: String!
      salary: Float!
      date_of_joining: String!
      department: String!
      employee_photo: String
    ): EmployeeResponse

    # Update employee by eid
    updateEmployee(
      eid: ID!
      first_name: String
      last_name: String
      email: String
      gender: String
      designation: String
      salary: Float
      date_of_joining: String
      department: String
      employee_photo: String
    ): EmployeeResponse

    # Delete employee by eid
    deleteEmployee(eid: ID!): DeleteResponse
  }
`;

export default typeDefs;
