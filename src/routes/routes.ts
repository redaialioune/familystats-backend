import googleAuth from "./googleAuth";
import accountRoute from "./account";
import memberRoute from "./member";
import mischiefRoute from "./mischief"
import defaultAuth from "./defaultAuth"

export class Routes {
  public static account = accountRoute;
  public static member = memberRoute;
  public static mischief = mischiefRoute;
  
  // AUTH //
  public static googleAuth = googleAuth;
  public static defaultAuth = defaultAuth;
}