/** Enveloppe renvoyée par certains endpoints Spring (MyApiResponse<T>). */
export interface ApiResponse<T> {
  status: 'success' | 'error';
  message: string;
  data: T;
  errors: string[];
}
