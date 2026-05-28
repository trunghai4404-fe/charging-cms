import axios from 'axios';

export const reverseGeocode = async (lat: number, lng: number): Promise<string> => {
    try {
        const res = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=vi`);
        if (res.data && res.data.display_name) {
            return res.data.display_name.replace(/,\s*Việt Nam$/i, '');
        }
        return '';
    } catch (error) {
        console.error("Error fetching address:", error);
        return '';
    }
};

export const searchAddress = async (query: string) => {
    try {
        const res = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=vn&accept-language=vi`);
        
        const uniqueResults: any[] = [];
        const seenNames = new Set();
        
        for (const item of res.data) {
            const cleanName = item.display_name.replace(/,\s*Việt Nam$/i, '');
            if (!seenNames.has(cleanName)) {
                seenNames.add(cleanName);
                uniqueResults.push({
                    key: item.place_id,
                    value: cleanName,
                    label: cleanName,
                    lat: parseFloat(item.lat),
                    lng: parseFloat(item.lon)
                });
            }
        }
        return uniqueResults;
    } catch (error) {
        console.error("Search error", error);
        return [];
    }
};

export const getProvinces = async () => {
    try {
        const res = await axios.get('https://provinces.open-api.vn/api/p/');
        return res.data;
    } catch (error) {
        console.error('Error fetching provinces:', error);
        return [];
    }
};

export const getDistrictsByProvince = async (provinceCode: number) => {
    try {
        const res = await axios.get(`https://provinces.open-api.vn/api/p/${provinceCode}?depth=2`);
        return res.data.districts || [];
    } catch (error) {
        console.error('Error fetching districts:', error);
        return [];
    }
};

export const getWardsByDistrict = async (districtCode: number) => {
    try {
        const res = await axios.get(`https://provinces.open-api.vn/api/d/${districtCode}?depth=2`);
        return res.data.wards || [];
    } catch (error) {
        console.error('Error fetching wards:', error);
        return [];
    }
};
