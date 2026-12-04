export function success(data: any = null) {
  return { success: true, data };
}

export function error(code: string, message: string) {
  return { success: false, error: { code, message } };
}

export function paginated(data: any[], page: number, limit: number, total: number) {
  return {
    success: true,
    data,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}
