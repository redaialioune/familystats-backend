import { Response } from "express"

export class ResponseError {
  public static custom(res: Response, status: number, error: string, message: string) {
    res.status(status).json({ status: "error", error, message });
  }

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
  // DISCLAIMER: it automatically spreads the object
  // TODO: just returns the object in a "data" field like .array
  public static object<T extends Record<string, any>>(res: Response, status: number, data?: T) {
    const obj: T = (data ?? {}) as T;
    res.status(status).send({ status: "ok", ...obj });
  }

  public static array<T extends Array<any>>(res: Response, status: number, data: T) {
    res.status(status).send({ status: "ok", data: data });
  }
}