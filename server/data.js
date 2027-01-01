// Our "database" is just two arrays in memory.
// Restart the server and everything goes back to this.

export const companies = [
  { id: '1', name: 'Apple', description: 'iPhone' },
  { id: '2', name: 'Google', description: 'Search engine' },
];

export const users = [
  { id: '23', firstName: 'Pavan', age: 26, companyId: '1' },
  { id: '24', firstName: 'Teja', age: 27, companyId: '2' },
  { id: '25', firstName: 'Satya', age: 27, companyId: '2' },
];
