/**
 * Standard API response format
 * { success, message, data, meta }
 */
export class ApiResponse {
  static success(res, { message = 'Success', data = null, meta = null, statusCode = 200 } = {}) {
    const payload = { success: true, message };
    if (data !== null)  payload.data = data;
    if (meta !== null)  payload.meta = meta;
    return res.status(statusCode).json(payload);
  }

  static created(res, { message = 'Created successfully', data = null } = {}) {
    return this.success(res, { message, data, statusCode: 201 });
  }

  static noContent(res) {
    return res.status(204).send();
  }

  static error(res, { message = 'Something went wrong', errors = null, statusCode = 500 } = {}) {
    const payload = { success: false, message };
    if (errors) payload.errors = errors;
    return res.status(statusCode).json(payload);
  }

  static paginated(res, { data, page, limit, total, message = 'Success' }) {
    return this.success(res, {
      message,
      data,
      meta: {
        page:        parseInt(page),
        limit:       parseInt(limit),
        total,
        totalPages:  Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    });
  }
}
