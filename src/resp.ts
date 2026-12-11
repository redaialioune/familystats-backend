import { Response } from "express"

export class ResponseError {  
  public static custom(res: Response, status: number, error: string, message: string) {
    res.status(status).json({ status: "error", error, message });
  }

  public static unauthorized(res: Response, message: string = "no credentials.") {
    res.status(401).json({
      status: "error",
      error: "unauthorized",
      message: message
    });
  }

  public static not_found(res: Response) {
    res.status(404).json({
      status: "error",
      error: "not_found",
      message: "this link does not exist."
    });
  }

	public static invalid_url_params(res: Response, message: string = "invalid request") {
		res.status(400).json({
			status: "error",
			error: "invalid_url_params",
			message: message
		});
	}

  public static no_access(res: Response, message: string = "no access") {
    res.status(403).json({
      status: "error",
      error: "no_access",
      message: message
    });
  }

  public static missing_fields(res: Response, message: string = "missing fields") {
    res.status(400).json({ 
      status: "error",
      error: "missing_fields",
      message: message
    });
  }

  public static bad_fields(res: Response, message: string = "bad fields") {
    res.status(400).json({ 
      status: "error",
      error: "bad_fields",
      message: message
    });
  }

  public static conflict(res: Response, message: string = "conflict") {
    res.status(409).json({
      status: "error",
      error: "conflict",
      message: message
    });
  }

  public static ratelimit = {
    status: "error",
    error: "ratelimit",
    message: "Too many requests, please try again later." 
  };
}

export class ResponseSuccess {
  public static object<T extends Record<string, any>>(res: Response, status: number, data?: T) {
    const obj: T = (data ?? {}) as T;
    res.status(status).send({ status: "ok", data: obj });
  }

  public static array<T extends Array<any>>(res: Response, status: number, data: T) {
    res.status(status).send({ status: "ok", data: data });
  }
}