import googleAuth from "./googleAuth";
import accountRoute from "./account";
import memberRoute from "./member";
import mischiefRoute from "./mischief"
import mainRoute from "./main"

export class Routes {
  public static account = accountRoute;
  public static member = memberRoute;
  public static mischief = mischiefRoute;
  public static main = mainRoute;
  
  // AUTH //
  public static googleAuth = googleAuth;
}