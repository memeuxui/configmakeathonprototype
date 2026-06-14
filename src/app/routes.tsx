import { createBrowserRouter } from "react-router";
import { Home } from "./screens/Home";
import { CreateSession } from "./screens/CreateSession";
import { JoinScreen } from "./screens/JoinScreen";
import { Room } from "./screens/Room";
import { Results } from "./screens/Results";
import { Backoffice } from "./screens/Backoffice";
import { LanguageProvider } from "./LanguageContext";
import { Layout } from "./components/Layout";
import { Outlet } from "react-router";

import { FeedbackFab } from "./components/FeedbackFab";

const Root = () => (
  <LanguageProvider>
    <Layout>
      <Outlet />
      <FeedbackFab />
    </Layout>
  </LanguageProvider>
);

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: "create", Component: CreateSession },
      { path: "join", Component: JoinScreen },
      { path: "room/:code", Component: Room },
      { path: "results/:code", Component: Results },
      { path: "backoffice", Component: Backoffice },
    ],
  },
]);
