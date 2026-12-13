import { render } from "preact";
import { useEffect, useState } from "preact/hooks";
import "./styles/tokens.css";
import "./styles/app.css";
import { CONFIG } from "./config";
import { totals } from "./game";
import { useNow, useStore } from "./hooks";
import { AdminPage, setAdmin } from "./pages/Admin";
import { HomePage } from "./pages/Home";
import { LeaderboardPage } from "./pages/Leaderboard";
import { ProfilePage } from "./pages/Profile";
import { RegisterPage } from "./pages/Register";
import { RoomPage } from "./rooms/Room";
import { useRoute } from "./router";
import { getDay } from "./store";
import { flushQueue } from "./sync";
import { onSkewChange, startTimeChecks } from "./time";
import { availability, type DayStatus } from "./unlock";
import { Flashbar } from "./ui/Flashbar";
import { HelpPanel } from "./ui/HelpPanel";
import { SideNav } from "./ui/SideNav";
import { TopNav } from "./ui/TopNav";

function App() {
  const state = useStore();
  const route = useRoute();
  const t = useNow(15000);
  const [menu, setMenu] = useState(false);
  const [skewed, setSkewed] = useState(false);

  useEffect(() => onSkewChange(setSkewed), []);

  const days = Object.fromEntries(CONFIG.days.map((d) => [d.day, getDay(d.day)]));
  const statuses: Record<number, DayStatus> = Object.fromEntries(
    CONFIG.days.map((d) => [d.day, availability(d.day, days, t, state.admin).status]),
  );
  const tot = totals(t);
  const needsProfile = !state.profile && !state.admin && route.name !== "admin";
  // The side menu lists the rooms: not needed while signing up or on the executive dashboard.
  const showSideNav = !needsProfile && route.name !== "admin";

  let page;
  if (needsProfile) page = <RegisterPage />;
  else if (route.name === "day") page = <RoomPage key={route.day} state={state} day={route.day} tab={route.tab} />;
  else if (route.name === "leaderboard") page = <LeaderboardPage state={state} />;
  else if (route.name === "profile") page = <ProfilePage state={state} statuses={statuses} />;
  else if (route.name === "admin") page = <AdminPage state={state} />;
  else page = <HomePage state={state} statuses={statuses} />;

  return (
    <>
      <a class="skip" href="#main">Skip to content</a>
      <TopNav state={state} points={tot.totalPoints} streak={tot.streak} onMenu={showSideNav ? () => setMenu(true) : undefined} />
      {state.admin && (
        <div class="admin-banner" role="status">
          EXECUTIVE MODE: all rooms open for preview, nothing scores or syncs.{" "}
          <button type="button" class="btn-link" onClick={() => setAdmin(false)}>Turn off</button>
        </div>
      )}
      <div class="layout">
        {showSideNav && <SideNav statuses={statuses} activeDay={route.name === "day" ? route.day : undefined} open={menu} onClose={() => setMenu(false)} />}
        <main id="main" class="main" tabIndex={-1}>
          {skewed && (
            <Flashbar type="info" onDismiss={() => setSkewed(false)}>
              Your phone's clock looks wrong, so we are using the internet time instead. Unlocks still happen at midnight Lagos time.
            </Flashbar>
          )}
          {page}
          <footer class="footer">
            <span class="pixels" aria-hidden="true"><i /><i /><i /><i /><i /></span>{" "}Built by the AWS Student Builder Group, Covenant University. A student community project, not an official AWS training product.
          </footer>
        </main>
        <HelpPanel />
      </div>
    </>
  );
}

startTimeChecks();
void flushQueue();

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => void navigator.serviceWorker.register("./sw.js").catch(() => undefined));
}

const root = document.getElementById("app");
if (root) render(<App />, root);
