// Our "database" is just two arrays in memory.
// Restarting the server, or the resetData mutation, brings the samples back.

export const companies = [
  { id: '1', name: 'Apple', description: 'iPhone' },
  { id: '2', name: 'Google', description: 'Search engine' },
];

const sampleUsers = [
  { id: '23', firstName: 'Pavan', age: 26, companyId: '1' },
  { id: '24', firstName: 'Teja', age: 27, companyId: '2' },
  { id: '25', firstName: 'Satya', age: 27, companyId: '2' },
];

// A copy, so that changing users never changes the samples.
export const users = sampleUsers.map((user) => ({ ...user }));

export function resetUsers() {
  users.splice(0, users.length, ...sampleUsers.map((user) => ({ ...user })));
}
