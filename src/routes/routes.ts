import accountRoute from "./account";
import memberRoute from "./member";
import mischiefRoute from "./mischief"
import googleAuth from "./auth/googleAuth";
import defaultAuth from "./auth/defaultAuth"

export class Routes {
  public static account = accountRoute;
  public static member = memberRoute;
  public static mischief = mischiefRoute;
  
  // AUTH //
  public static googleAuth = googleAuth;
  public static defaultAuth = defaultAuth;
}