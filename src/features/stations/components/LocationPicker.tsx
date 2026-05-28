import React, { useState, useEffect, useRef } from 'react';
import { AutoComplete, Input, Select, Row, Col } from 'antd';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { reverseGeocode, searchAddress, getProvinces, getDistrictsByProvince, getWardsByDistrict } from '../services/map.services';

// Fix Leaflet marker icon issue
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

interface LocationPickerProps {
    lat?: number;
    lng?: number;
    onLocationSelect: (lat: number, lng: number, address: string) => void;
}

export const LocationPicker: React.FC<LocationPickerProps> = ({ lat, lng, onLocationSelect }) => {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<L.Map | null>(null);
    const markerRef = useRef<L.Marker | null>(null);

    const [options, setOptions] = useState<{ value: string; label: string; lat: number; lng: number }[]>([]);
    const [searching, setSearching] = useState(false);
    const [searchTimeout, setSearchTimeout] = useState<ReturnType<typeof setTimeout> | null>(null);

    const [provinces, setProvinces] = useState<any[]>([]);
    const [districts, setDistricts] = useState<any[]>([]);
    const [wards, setWards] = useState<any[]>([]);

    const [selectedProvince, setSelectedProvince] = useState<any>(null);
    const [selectedDistrict, setSelectedDistrict] = useState<any>(null);
    const [selectedWard, setSelectedWard] = useState<any>(null);

    useEffect(() => {
        getProvinces().then(setProvinces);
    }, []);

    const handleProvinceChange = async (value: number, option: any) => {
        setSelectedProvince(option);
        setSelectedDistrict(null);
        setSelectedWard(null);
        setDistricts([]);
        setWards([]);

        if (value) {
            const data = await getDistrictsByProvince(value);
            setDistricts(data);
        }
    };

    const handleDistrictChange = async (value: number, option: any) => {
        setSelectedDistrict(option);
        setSelectedWard(null);
        setWards([]);

        if (value) {
            const data = await getWardsByDistrict(value);
            setWards(data);
        }
    };

    const handleWardChange = (_value: number, option: any) => {
        setSelectedWard(option);
    };

    // Initialize map
    useEffect(() => {
        if (!mapRef.current || mapInstanceRef.current) return;

        const initialLat = lat || 21.028511;
        const initialLng = lng || 105.804817;

        // Create map
        const map = L.map(mapRef.current).setView([initialLat, initialLng], lat && lng ? 15 : 12);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(map);

        mapInstanceRef.current = map;

        // Add initial marker if lat and lng exist
        if (lat && lng) {
            markerRef.current = L.marker([lat, lng], { icon: DefaultIcon }).addTo(map);
        }

        // Handle map click
        map.on('click', async (e: L.LeafletMouseEvent) => {
            const { lat, lng } = e.latlng;

            updateMarkerAndMap(lat, lng);

            // Reverse geocoding
            const address = await reverseGeocode(lat, lng);
            onLocationSelect(lat, lng, address);
        });

        return () => {
            map.remove();
            mapInstanceRef.current = null;
            markerRef.current = null;
        };
    }, []);

    // Function to update marker and map view safely
    const updateMarkerAndMap = (newLat: number, newLng: number) => {
        if (!mapInstanceRef.current) return;

        if (markerRef.current) {
            markerRef.current.setLatLng([newLat, newLng]);
        } else {
            markerRef.current = L.marker([newLat, newLng], { icon: DefaultIcon }).addTo(mapInstanceRef.current);
        }

        mapInstanceRef.current.flyTo([newLat, newLng], mapInstanceRef.current.getZoom() > 13 ? mapInstanceRef.current.getZoom() : 15);
    };

    // Listen to props change (if it changes from outside)
    useEffect(() => {
        if (lat && lng && mapInstanceRef.current) {
            // Check if marker position is different to prevent infinite loops
            const currentMarkerPos = markerRef.current?.getLatLng();
            if (!currentMarkerPos || currentMarkerPos.lat !== lat || currentMarkerPos.lng !== lng) {
                updateMarkerAndMap(lat, lng);
            }
        }
    }, [lat, lng]);

    const cleanPrefix = (name?: string) => {
        if (!name) return '';
        return name.replace(/^(Thành phố|Tỉnh|Quận|Huyện|Thị xã|Phường|Xã|Thị trấn)\s+/i, '');
    };

    const handleSearch = (value: string) => {
        if (searchTimeout) clearTimeout(searchTimeout);
        if (!value) {
            setOptions([]);
            return;
        }

        setSearching(true);
        const timeoutId = setTimeout(async () => {
            const parts = [
                value,
                cleanPrefix(selectedWard?.label),
                cleanPrefix(selectedDistrict?.label),
                cleanPrefix(selectedProvince?.label)
            ].filter(Boolean);
            const fullQuery = parts.join(', ');
            const results = await searchAddress(fullQuery);
            setOptions(results);
            setSearching(false);
        }, 800);

        setSearchTimeout(timeoutId);
    };

    const handleSelect = (_value: string, option: any) => {
        updateMarkerAndMap(option.lat, option.lng);
        onLocationSelect(option.lat, option.lng, option.value);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
            <label style={{ fontWeight: 500 }}>Chọn vị trí trên bản đồ</label>
            <Row gutter={[10, 10]}>
                <Col span={8}>
                    <Select
                        showSearch
                        allowClear
                        placeholder="Tỉnh/Thành phố"
                        options={provinces.map(p => ({ label: p.name, value: p.code }))}
                        onChange={handleProvinceChange}
                        filterOption={(input, option) => (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase())}
                        style={{ width: '100%' }}
                    />
                </Col>
                <Col span={8}>
                    <Select
                        showSearch
                        allowClear
                        placeholder="Quận/Huyện"
                        options={districts.map(d => ({ label: d.name, value: d.code }))}
                        onChange={handleDistrictChange}
                        disabled={!selectedProvince}
                        filterOption={(input, option) => (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase())}
                        style={{ width: '100%' }}
                    />
                </Col>
                <Col span={8}>
                    <Select
                        showSearch
                        allowClear
                        placeholder="Phường/Xã"
                        options={wards.map(w => ({ label: w.name, value: w.code }))}
                        onChange={handleWardChange}
                        disabled={!selectedDistrict}
                        filterOption={(input, option) => (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase())}
                        style={{ width: '100%' }}
                    />
                </Col>
            </Row>
            <AutoComplete
                options={options}
                onSearch={handleSearch}
                onSelect={handleSelect}
                filterOption={false}
                placeholder="Nhập địa chỉ cụ thể"
                style={{ width: '100%' }}
            >
                <Input.Search loading={searching} />
            </AutoComplete>
            <div
                ref={mapRef}
                style={{ height: '300px', width: '100%', borderRadius: '8px', overflow: 'hidden', border: '1px solid #d9d9d9', zIndex: 1 }}
            />
        </div>
    );
};
