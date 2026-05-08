import axios from 'axios';

export const getEmployees = () =>
  axios.get('http://localhost:3001/api/employees');