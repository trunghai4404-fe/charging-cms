import { Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '@/redux/hooks';

interface ProtectedRouteProps {
    children: React.ReactNode;
    /** Danh sách role được phép truy cập trang này. Nếu không truyền = tất cả role hợp lệ (ADMIN, OPERATOR) đều được vào. */
    allowedRoles?: string[];
}

/**
 * Bọc các route cần phân quyền.
 * - Chưa xác thực → redirect /login
 * - Xác thực nhưng không đủ role → redirect /unauthorized
 */
const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
    const { isAuthenticated, user } = useAppSelector((state) => state.auth);
    const location = useLocation();

    // Chưa đăng nhập
    if (!isAuthenticated || !user) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    const userRoles = user.roles ?? [];

    // USER không được vào hệ thống quản lý
    const isCmsRole = userRoles.includes('ADMIN') || userRoles.includes('OPERATOR');
    if (!isCmsRole) {
        return <Navigate to="/login" replace />;
    }

    // Kiểm tra role cụ thể nếu có truyền allowedRoles
    if (allowedRoles && allowedRoles.length > 0) {
        const hasPermission = allowedRoles.some((role) => userRoles.includes(role));
        if (!hasPermission) {
            return <Navigate to="/unauthorized" replace />;
        }
    }

    return <>{children}</>;
};

export default ProtectedRoute;
