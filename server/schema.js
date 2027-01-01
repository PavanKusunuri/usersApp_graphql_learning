import { GraphQLError } from 'graphql';
import { createSchema } from 'graphql-yoga';
import { companies, resetUsers, users } from './data.js';

// 1. SCHEMA: what data exists, and what clients can do with it.
//    "!" means the value is never null.
const typeDefs = /* GraphQL */ `
  type Company {
    id: ID!
    name: String!
    description: String!
    users: [User!]!
  }

  type User {
    id: ID!
    firstName: String!
    age: Int!
    company: Company!
  }

  # Queries READ data
  type Query {
    users: [User!]!
    user(id: ID!): User
    companies: [Company!]!
  }

  # Mutations CHANGE data
  type Mutation {
    addUser(firstName: String!, age: Int!, companyId: ID!): User!
    updateUser(id: ID!, firstName: String, age: Int): User!
    deleteUser(id: ID!): User!
    resetData: [User!]!
  }
`;

let nextId = 26;

function findUser(id) {
  const user = users.find((u) => u.id === id);
  if (!user) throw new GraphQLError(`No user with id ${id}`);
  return user;
}

// The schema checks the types. Your own rules go in code like this.
function validate({ firstName, age }) {
  if (firstName != null && (!firstName.trim() || firstName.length > 30)) {
    throw new GraphQLError('firstName must be 1 to 30 characters');
  }
  if (age != null && (age < 0 || age > 120)) {
    throw new GraphQLError('age must be between 0 and 120');
  }
}

// 2. RESOLVERS: the functions that get or change the data.
//    In a real app, replace the array code with database or REST calls.
const resolvers = {
  Query: {
    users: () => users,
    user: (parent, { id }) => users.find((u) => u.id === id),
    companies: () => companies,
  },

  Mutation: {
    addUser: (parent, { firstName, age, companyId }) => {
      validate({ firstName, age });
      if (!companies.some((c) => c.id === companyId)) {
        throw new GraphQLError(`No company with id ${companyId}`);
      }
      if (users.length >= 50) {
        throw new GraphQLError('This demo holds 50 users. Delete one first.');
      }
      const user = { id: String(nextId++), firstName, age, companyId };
      users.push(user);
      return user;
    },

    updateUser: (parent, { id, firstName, age }) => {
      const user = findUser(id);
      validate({ firstName, age });
      if (firstName != null) user.firstName = firstName;
      if (age != null) user.age = age;
      return user;
    },

    deleteUser: (parent, { id }) => {
      const user = findUser(id);
      users.splice(users.indexOf(user), 1);
      return user;
    },

    resetData: () => {
      resetUsers();
      return users;
    },
  },

  // Relationships: these run only when a query asks for the field.
  User: {
    company: (user) => companies.find((c) => c.id === user.companyId),
  },
  Company: {
    users: (company) => users.filter((u) => u.companyId === company.id),
  },
};

export const schema = createSchema({ typeDefs, resolvers });
