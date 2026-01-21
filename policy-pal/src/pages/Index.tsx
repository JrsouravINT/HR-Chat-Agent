import { Navigate } from "react-router-dom";
import { ROUTES } from "@/config/routes";

const Index = () => {
  return <Navigate to={ROUTES.CHAT} replace />;
};

export default Index;
