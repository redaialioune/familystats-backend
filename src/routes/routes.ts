import accountRoute from "./account";
import memberRoute from "./member";
import mischiefRoute from "./mischief"
import googleAuthRoute from "./auth/googleAuth";
import localAuthRoute from "./auth/localAuth";
import refreshRoute from "./auth/refresh";

export class Routes {
  public static account = accountRoute;
  public static member = memberRoute;
  public static mischief = mischiefRoute;
  
  // AUTH //
  public static googleAuth = googleAuthRoute;
  public static localAuth = localAuthRoute;
  public static refresh = refreshRoute;
}