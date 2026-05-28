export const mapNameTier = {
    BRONZE: 'Đồng',
    SILVER: 'Bạc',
    GOLD: 'Vàng',
    PLATINUM: 'Bạch Kim',
    DIAMOND: 'Kim Cương',
};
export const getTierColor = (code: string) => {
    const c = code.toUpperCase();
    if (c.includes('BRONZE')) return { color: '#b45309', bg: '#fef3c7', text: 'Đồng' };
    if (c.includes('SILVER')) return { color: '#4b5563', bg: '#f3f4f6', text: 'Bạc' };
    if (c.includes('GOLD')) return { color: '#ca8a04', bg: '#fef9c3', text: 'Vàng' };
    if (c.includes('PLATINUM')) return { color: '#0891b2', bg: '#ecfeff', text: 'Bạch Kim' };
    if (c.includes('DIAMOND')) return { color: '#7c3aed', bg: '#f5f3ff', text: 'Kim Cương' };
    return { color: '#4f46e5', bg: '#e0e7ff', text: code };
};