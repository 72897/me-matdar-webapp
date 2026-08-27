import React, { createContext, useContext, useMemo, useState } from "react";
import { createStore } from "./store";

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export default function AppProvider({ children }) {
  const store = useMemo(() => createStore(), []);
  const [user, setUser] = useState(() => store.currentUser());
  const [data, setData] = useState(() => (user ? store.getData(user.userId) : null));

  const enter = (next) => {
    setData(store.getData(next.userId));
    setUser(next);
    return next;
  };
  const leave = () => {
    setUser(null);
    setData(null);
  };

  const value = {
    user,
    data,
    register: async (form) => enter(await store.register(form)),
    login: async (name, password) => enter(await store.login(name, password)),
    logout: () => {
      store.logout();
      leave();
    },
    deleteAccount: () => {
      store.deleteAccount(user.userId);
      leave();
    },
    save: (change) => {
      const next = { ...data, ...change };
      store.setData(user.userId, next);
      setData(next);
    },
  };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
