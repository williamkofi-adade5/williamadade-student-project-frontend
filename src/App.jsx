import { Outlet } from "react-router-dom";
import WarningBanner from "./components/WarningBanner";
import FooterDisclaimer from "./components/FooterDisclaimer";

function App() {
  return (
    <div className="flex flex-col min-h-screen">
      <WarningBanner />
      <div className="flex-grow">
        <Outlet />
      </div>
      <FooterDisclaimer />
    </div>
  );
}

export default App;
