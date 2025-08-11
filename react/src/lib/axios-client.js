import axios from "axios";
// import { useStateContext } from "./context/ContextProvider.jsx";
import moment from 'moment'

// eslint-disable-next-line no-extend-native
Date.prototype.toJSON = function () {
  return moment(this).format();
}

const axiosClient = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL}/api`, 
 
  // headers: {
  //   'Content-Type': 'application/json',
  //   'Accept': 'application/json',
  //   'Access-Control-Allow-Origin': '*', // Usually controlled by the server, but added here if needed
  //   'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  //   'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  // },
})

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('ACCESS_TOKEN');
  const tenantId = localStorage.getItem("TENANT_ID");
  config.headers.Authorization = `Bearer ${token}`
  if (tenantId) config.headers["X-Tenant-ID"] = tenantId;
  return config;
})

axiosClient.interceptors.response.use((response) => {
  return response
}, (error) => {
  const { response } = error;
  if (response.status === 401 && localStorage.getItem('ACCESS_TOKEN')) {
    localStorage.removeItem('ACCESS_TOKEN')
    localStorage.removeItem('SESSION_EMAIL')
    localStorage.removeItem('USERID')
    if (localStorage.getItem("USERTYPE") === "ADMIN" || localStorage.getItem("USERTYPE") === "BU" || localStorage.getItem("USERTYPE") === "C-LEVEL" || localStorage.getItem("USERTYPE") === "SUPERADMIN") {
      alert("Session expired, please login.");
      window.location.href = "/login";
    } else {
      alert("Session expired, please login.");
      window.location.href = "/userlogin";
    }
    // alert("Session expired, please login.");
    // window.location.href = "/login";
  } else if (response.status === 404) {
    alert('Invalid request');
  }

  throw error;
})

export const axiosClientDev = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL_DEV}/api`
})

axiosClientDev.interceptors.request.use((config) => {
  const token = localStorage.getItem('ACCESS_TOKEN');
  config.headers.Authorization = `Bearer ${token}`
  return config;
})

axiosClientDev.interceptors.response.use((response) => {
  return response
}, (error) => {
  const { response } = error;
  if (response.status === 401 && localStorage.getItem('ACCESS_TOKEN')) {
    localStorage.removeItem('ACCESS_TOKEN')
    alert("Session expired, please login.");
    window.location.href = "/login";
  } else if (response.status === 404) {
    alert('Invalid request');
  }

  throw error;
})

export default axiosClient
