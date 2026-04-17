"use client";

import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";


export default function MapPicker({ onSelect, open }) {
    const mapContainer = useRef<any>(null);
    const mapRef = useRef<any>(null);
    const markerRef = useRef<any>(null);

    const BEN_THANH = [106.6980, 10.7720]; // ✅ UPDATED: center coordinate

    useEffect(() => {
        if (!mapContainer.current) return;

        // ✅ INIT ONLY ONCE
        if (!mapRef.current) {
            const map = new mapboxgl.Map({
                container: mapContainer.current,
                style: "mapbox://styles/mapbox/streets-v11",
                center: BEN_THANH, // ✅ UPDATED: initial center
                zoom: 13, // ✅ UPDATED: better zoom level
            });

            mapRef.current = map;

            map.on("load", () => {
                map.resize();
            });

            // ✅ CLICK HANDLER
            map.on("click", (e) => {
                const lngLat = e.lngLat;

                onSelect(lngLat);

                if (markerRef.current) {
                    markerRef.current.setLngLat(lngLat);
                } else {
                    markerRef.current = new mapboxgl.Marker()
                        .setLngLat(lngLat)
                        .addTo(map);
                }
            });
        }
    }, []);

    // ✅ HANDLE MODAL OPEN → RECENTER MAP
    useEffect(() => {
        if (open && mapRef.current) {
            setTimeout(() => {
                mapRef.current.resize();

                // ✅ UPDATED: always center to Ben Thanh Market
                mapRef.current.flyTo({
                    center: BEN_THANH,
                    zoom: 14,
                    essential: true,
                });

                // ✅ UPDATED: clear marker when reopening (optional but clean)
                if (markerRef.current) {
                    markerRef.current.remove();
                    markerRef.current = null;
                }
            }, 300); // wait for modal animation
        }
    }, [open]);

    // ✅ HANDLE MODAL CLOSE
    useEffect(() => {
        if (!open) {
            if (markerRef.current) {
                markerRef.current.remove();
                markerRef.current = null;
            }

            if (mapRef.current) {
                setTimeout(() => {
                    mapRef.current.triggerRepaint();
                }, 0);
            }
        }
    }, [open]);

    return (
        <div
            ref={mapContainer}
            style={{
                width: "100%",
                height: "100%",
            }}
        />
    );
}