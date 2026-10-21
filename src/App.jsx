import { Link, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { useApp } from "./AppContext";
import BannerMaker from "./pages/BannerMaker";
import BlockNumber from "./pages/BlockNumber";
import ContactUs from "./pages/ContactUs";
import History from "./pages/History";
import HomePage from "./pages/HomePage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import SendMessage from "./pages/SendMessage";
import Settings from "./pages/Settings";
import ShareApp from "./pages/ShareApp";
import Templates from "./pages/Templates";
import Page from "./components/Page";

const LoggedIn = () => (useApp().user ? <Outlet /> : <Navigate to="/" replace />);
const LoggedOut = () => (useApp().user ? <Navigate to="/home" replace /> : <Outlet />);

export default function App() {
  return (
    <Routes>
      <Route element={<LoggedOut />}>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/singleuser" element={<Register key="single" type="single" />} />
        <Route path="/corporateuser" element={<Register key="corporate" type="corporate" />} />
      </Route>

      <Route element={<LoggedIn />}>
        <Route path="/home" element={<HomePage />} />
        <Route path="/autocall" element={<SendMessage />} />
        <Route path="/setmedia" element={<Templates />} />
        <Route path="/history" element={<History />} />
        <Route path="/blocknumber" element={<BlockNumber />} />
        <Route path="/dailybanner" element={<BannerMaker />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/shareapp" element={<ShareApp />} />
        <Route path="/contactus" element={<ContactUs />} />
      </Route>

      <Route path="*" element={<Page title="Page not found"><Link to="/" className="underline">Go to the start</Link></Page>} />
    </Routes>
  );
}
