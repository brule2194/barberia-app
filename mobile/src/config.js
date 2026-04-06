const API_IP = '192.168.0.25';
const API_PORT = '8000';

export const BASE_URL = `http://${API_IP}:${API_PORT}`;
export const API_URLS = {
  services: `${BASE_URL}/services`,
  appointments: `${BASE_URL}/appointments`,
  login: `${BASE_URL}/login`,
};
