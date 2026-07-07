import axios from 'axios';

// Cria uma instância do Axios apontando para a URL base da nossa API C#
export const api = axios.create({
  baseURL: 'http://localhost:5074/api',
});