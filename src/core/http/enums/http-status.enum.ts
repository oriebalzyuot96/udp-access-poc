/** The status codes the simulated services answer with. 0 means no answer reached the browser. */
export enum HttpStatus {
  NoResponse = 0,
  Ok = 200,
  Created = 201,
  Accepted = 202,
  NoContent = 204,
  BadRequest = 400,
  Unauthorized = 401,
  Forbidden = 403,
  NotFound = 404,
  Conflict = 409,
  TooManyRequests = 429,
  ServerError = 500,
  Unavailable = 503,
  GatewayTimeout = 504,
}
