import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../errors/ApiError';
import {
  ProductSearchQuery,
  ProductSearchQueryLocals,
} from '../types/ProductRequest';

export function validateProductSearch(
  request: Request,
  response: Response<unknown, ProductSearchQueryLocals>,
  next: NextFunction,
): void {
  const unsupportedParameters = Object.keys(request.query).filter(
    (parameter) => parameter !== 'search',
  );

  if (unsupportedParameters.length > 0) {
    throw new ApiError(
      400,
      'UNSUPPORTED_QUERY_PARAMETER',
      'A listagem aceita somente o parâmetro search.',
      { parameters: unsupportedParameters },
    );
  }

  const search = request.query.search;

  if (search !== undefined && typeof search !== 'string') {
    throw new ApiError(400, 'INVALID_SEARCH', 'O parâmetro search deve ser um texto.');
  }

  const normalizedSearch = typeof search === 'string' ? search.trim() : '';

  if (normalizedSearch.length > 100) {
    throw new ApiError(400, 'INVALID_SEARCH', 'A busca deve ter no máximo 100 caracteres.');
  }

  const productSearchQuery: ProductSearchQuery = normalizedSearch
    ? { search: normalizedSearch }
    : {};

  response.locals.productSearchQuery = productSearchQuery;
  next();
}
