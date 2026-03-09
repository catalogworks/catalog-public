import { useContext } from "react";
import { useRouter } from "next/router";
import { UserContext } from "@/store/UserContext";

const ALWAYS_PROTECTED = ["/notifications", "/tags", "/schemas", "/d"];

const ARTIST_ONLY = ["/press", "/upload"];

const PROTECTED_ROUTES_LOGGED_OUT = [
  ...ALWAYS_PROTECTED,
  "/settings",
  "/upload",
  "/press",
  "/verify",
  "/splits",
];

const PROTECTED_ROUTES_LOGGED_IN = [...ALWAYS_PROTECTED, "/signup"];

const ProtectRoute = ({ children }) => {
  const router = useRouter();
  const [userState] = useContext(UserContext);
  const {
    authenticated,
    loading,
    user: { isArtist },
  } = userState;

  // TODO - refactor to block /spaces/new&edit when logged in

  // Given a loaded user and their login status, reroute to home if they access a forbidden route
  if (
    (!loading &&
      !authenticated &&
      (PROTECTED_ROUTES_LOGGED_OUT.includes(window.location.pathname) ||
        window.location.pathname.startsWith("/spaces/new") ||
        window.location.pathname.startsWith("/spaces/edit"))) ||
    (authenticated &&
      PROTECTED_ROUTES_LOGGED_IN.includes(window.location.pathname)) ||
    (authenticated &&
      !isArtist &&
      ARTIST_ONLY.includes(window.location.pathname))
  ) {
    router.push("/");
    return <></>;
  }

  return children;
};

export default ProtectRoute;
