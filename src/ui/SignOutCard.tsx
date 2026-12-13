import { navigate } from "../router";
import { logOut } from "../store";
import { Button } from "./Button";
import { Card } from "./Cards";

/** Log out of this browser. Progress stays here; logging in again with the matric number brings it back. */
export function SignOutCard() {
  return (
    <Card>
      <h2 class="card-title">Log out</h2>
      <p>Your progress stays saved on this browser. Log in again with your matric number to carry on.</p>
      <div class="row"><Button onClick={() => { logOut(); navigate({ name: "register" }); }}>Log out</Button></div>
    </Card>
  );
}
