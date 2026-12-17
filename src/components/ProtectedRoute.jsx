import { Navigate, Outlet } from 'react-router-dom';
import { useWelfora } from '../context/WelforaContext';

export default function ProtectedRoute() {
  const { authSession } = useWelfora();

  if (!authSession) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
