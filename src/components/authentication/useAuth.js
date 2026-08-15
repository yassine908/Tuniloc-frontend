import { useContext } from "react";
import { Authcontext } from "./Auth";

export const useAuth = () => useContext(Authcontext);