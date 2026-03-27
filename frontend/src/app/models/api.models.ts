export interface PaginationMeta {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
}

export interface DepartmentSummary {
  id: number;
  name: string;
  user_count: number;
}

export interface UserDepartment {
  id: number;
  name: string;
}

export interface UserAddress {
  house_no: string;
  street: string | null;
  district: string;
  province: string;
  postal_code: string;
}

export interface User {
  id: number;
  first_name: string;
  last_name: string;
  age: number;
  gender: 'male' | 'female' | 'unspecified';
  email: string;
  phone: string | null;
  department: UserDepartment | null;
  address: UserAddress | null;
  created_at: string;
  updated_at: string;
}

export interface UserListResponse {
  success: boolean;
  data: {
    users: User[];
    pagination: PaginationMeta;
  };
}

export interface UserDetailResponse {
  success: boolean;
  data: User;
}

export interface DepartmentListResponse {
  success: boolean;
  data: DepartmentSummary[];
}

export interface DepartmentDetail extends DepartmentSummary {
  users: Array<Pick<User, 'id' | 'first_name' | 'last_name' | 'age' | 'gender' | 'email' | 'phone'>>;
}

export interface DepartmentDetailResponse {
  success: boolean;
  data: DepartmentDetail;
}

export interface ApiValidationError {
  field: string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: ApiValidationError[];
}

export interface UserListQuery {
  page: number;
  limit: number;
  search: string;
  gender: string;
  department_id: string;
  sort: string;
  order: 'ASC' | 'DESC';
}

export interface UserPayload {
  first_name: string;
  last_name: string;
  age: number;
  gender: 'male' | 'female' | 'unspecified';
  email: string;
  phone: string | null;
  department_id: number | null;
  address?: UserAddress | null;
}

export const DEFAULT_USER_QUERY: UserListQuery = {
  page: 1,
  limit: 10,
  search: '',
  gender: '',
  department_id: '',
  sort: 'u.created_at',
  order: 'DESC',
};
