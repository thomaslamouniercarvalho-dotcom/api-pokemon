import { sendError } from './http.js';

const DATABASE_ERRORS = {
  ER_NO_REFERENCED_ROW_2: { status: 400, message: 'Related type not found' },
  ER_ROW_IS_REFERENCED_2: { status: 409, message: 'Record is in use and cannot be deleted' },
  ER_DUP_ENTRY: { status: 409, message: 'Duplicate value' },
};

export function handleError(response, error) {
  if (response.headersSent) return response.end();
  if (error.status) return sendError(response, error.status, error.message);
  const known = DATABASE_ERRORS[error.code];
  if (known) return sendError(response, known.status, known.message);
  console.error(error);
  return sendError(response, 500, 'Internal server error');
}
