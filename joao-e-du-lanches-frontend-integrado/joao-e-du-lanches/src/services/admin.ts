import { request } from "./http";

export const getDashboard = (signal?: AbortSignal) => request<any>("/admin/dashboard", { signal });
export const getCustomers = (params: { search?: string; page?: number; limit?: number }, signal?: AbortSignal) => {
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  return request<any>(`/admin/customers${query.size ? `?${query}` : ""}`, { signal });
};
export const getCustomerDetail = (phone: string, signal?: AbortSignal) =>
  request<any>(`/admin/customers/${encodeURIComponent(phone)}`, { signal });
export const getReport = (dateFrom?: string, dateTo?: string, signal?: AbortSignal) => {
  const query = new URLSearchParams();
  if (dateFrom) query.set("dateFrom", dateFrom);
  if (dateTo) query.set("dateTo", dateTo);
  return request<any>(`/admin/reports${query.size ? `?${query}` : ""}`, { signal });
};

export const listAdminOrders = (params: Record<string, string | number | undefined>, signal?: AbortSignal) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => { if (value !== undefined && value !== "") query.set(key, String(value)); });
  return request<any>(`/orders${query.size ? `?${query}` : ""}`, { signal });
};
export const getAdminOrder = (id: string, signal?: AbortSignal) => request<any>(`/orders/detail/${id}`, { signal });
export const updateOrderStatus = (id: string, status: string) => request<any>(`/orders/${id}/status`, { method: "PATCH", body: { status } });

export const createProduct = (body: any) => request<any>("/products", { method: "POST", body });
export const updateProduct = (id: string, body: any) => request<any>(`/products/${id}`, { method: "PATCH", body });
export const setProductAvailability = (id: string, available: boolean) => request<any>(`/products/${id}/availability`, { method: "PATCH", body: { available } });
export const deleteProduct = (id: string) => request<void>(`/products/${id}`, { method: "DELETE" });

export const createCategory = (body: any) => request<any>("/categories", { method: "POST", body });
export const updateCategory = (id: string, body: any) => request<any>(`/categories/${id}`, { method: "PATCH", body });
export const deleteCategory = (id: string) => request<void>(`/categories/${id}`, { method: "DELETE" });

export const getSettings = (signal?: AbortSignal) => request<any>("/establishment", { signal });
export const updateSettings = (body: any) => request<any>("/establishment", { method: "PATCH", body });
