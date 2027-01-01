// Every GraphQL operation this app sends.
// Names starting with $ are variables. Their values travel separately in
// "variables", so you never glue user input into the query string.

// This query is built from the checkboxes, to show that you only get
// back the fields you ask for.
export function getUsersQuery({ firstName, age, companyName, companyDescription }) {
  const company = [companyName && 'name', companyDescription && 'description'].filter(Boolean);
  const fields = [
    'id',
    firstName && 'firstName',
    age && 'age',
    company.length > 0 && `company {\n      ${company.join('\n      ')}\n    }`,
  ].filter(Boolean);

  return `query GetUsers {
  users {
    ${fields.join('\n    ')}
  }
}`;
}

export const GET_COMPANIES = `query GetCompanies {
  companies {
    id
    name
  }
}`;

// One request returns the user, their company AND their coworkers.
export const GET_USER = `query GetUser($id: ID!) {
  user(id: $id) {
    id
    firstName
    age
    company {
      name
      description
      users {
        id
        firstName
      }
    }
  }
}`;

export const ADD_USER = `mutation AddUser($firstName: String!, $age: Int!, $companyId: ID!) {
  addUser(firstName: $firstName, age: $age, companyId: $companyId) {
    id
    firstName
  }
}`;

export const UPDATE_USER = `mutation UpdateUser($id: ID!, $firstName: String, $age: Int) {
  updateUser(id: $id, firstName: $firstName, age: $age) {
    id
    firstName
    age
  }
}`;

export const DELETE_USER = `mutation DeleteUser($id: ID!) {
  deleteUser(id: $id) {
    id
    firstName
  }
}`;

// A mutation needs no variables if it takes no arguments.
export const RESET_DATA = `mutation ResetData {
  resetData {
    id
    firstName
  }
}`;

// "salary" is not in the schema, so the server answers with an error.
export const BROKEN_QUERY = `query AskForMissingField {
  users {
    salary
  }
}`;
