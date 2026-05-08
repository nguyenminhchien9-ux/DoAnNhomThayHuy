import axios from 'axios';

export const getPayroll = () =>
  axios.get('http://localhost:3001/api/payroll');