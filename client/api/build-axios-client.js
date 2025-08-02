import axios from 'axios';

// Builds an Axios call based on the environment
const buildAxiosClient = ({ req }) => {
  // Environment ==> Server
  if (typeof window === 'undefined') {
    // Axios call to execute on the server side
    return axios.create({
      // Use for local dev
      baseURL: 'http://ingress-nginx-controller.ingress-nginx.svc.cluster.local',
      // Replace with public domain name for production
      // baseURL: 'http://www.tickethund.shop',
      headers: req.headers
    });
  }
  // Environment ==> Client
  else {
    // Axios call to execute on the client side
    return axios.create({
      baseURL: '/'
    });
  }
};  

export default buildAxiosClient;