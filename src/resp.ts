import { Response } from "express"

export class ResponseError {
	public static invalid_url_params(res: Response, message: string) {
		res.status(400).json({
			status: "error",
			error: "invalid_url_params",
			message: message
		});
	}

  public static no_access(res: Response, message: string) {
    res.status(403).json({
      status: "error",
      error: "no_access",
      message: message
    });
  }

  public static missing_fields(res: Response, message: string) {
    res.status(400).json({ 
      status: "error",
      error: "missing_fields",
      message: message
    });
  }
}

export class ResponseSuccess {
  public static json<T extends Record<string, unknown>>(res: Response, status: number, data?: T) {
    const obj: T = (data ?? {}) as T;
    res.status(status).send({ status: "ok", ...obj });
  }
}