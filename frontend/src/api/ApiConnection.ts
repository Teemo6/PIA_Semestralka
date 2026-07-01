import axios, { AxiosInstance } from 'axios';
import { MyConstants } from '../MyConstants.ts';

export const ApiConnection: AxiosInstance = axios.create({
  baseURL: MyConstants.BASE_URL,
  headers: {
    ['Content-Type']: 'application/json',
    Accept: 'application/json',
  },
});
