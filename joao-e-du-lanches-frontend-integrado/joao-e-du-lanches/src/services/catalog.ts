import type { Category, Product } from "../types";
import { request } from "./http";

export const getCategories = (signal?: AbortSignal) => request<Category[]>("/categories", { signal });

export const getProducts = (signal?: AbortSignal) => request<Product[]>("/products", { signal });
