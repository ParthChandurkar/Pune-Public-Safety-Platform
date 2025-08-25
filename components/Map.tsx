
import React, { useMemo } from 'react';
import { CrimeData, Region } from '../types';

interface CrimeHeatmapProps {
    crimeData: CrimeData[];
}

const MAP_CONFIG = {
    [Region.Pune]: { src: 'pune.png', aspectRatio: 3 },
    [Region.Katraj]: { src: 'katraj.png', aspectRatio: 1.5 },
    [Region.Hadapsar]: { src: 'Hadapsar.png', aspectRatio: 1.5 },
    [Region.Alandi]: { src: 'alandi.png', aspectRatio: 1.5 },
    [Region.ALL]: { src: '', aspectRatio: 1.5 },
};

export const CrimeHeatmap: React.FC<CrimeHeatmapProps> = ({ crimeData }) => {
    const region = crimeData[0]?.region || Region.Pune;
    const config = MAP_CONFIG[region];

    const hotspots = useMemo(() => {
        if (!crimeData || crimeData.length === 0) return [];
        
        const totalCrime = crimeData.reduce((sum, month) => sum + Object.values(month.category_counts).reduce((a, b) => a + b, 0), 0);
        const avgMonthlyCrime = totalCrime / crimeData.length;

        const numHotspots = Math.max(3, Math.min(15, Math.floor(avgMonthlyCrime / 10)));
        
        return Array.from({ length: numHotspots }).map((_, i) => {
            const intensity = Math.random();
            return {
                id: i,
                x: `${Math.random() * 80 + 10}%`, // Avoid edges
                y: `${Math.random() * 80 + 10}%`,
                size: `${(intensity * 15) + 5}%`, // 5% to 20% size
                opacity: intensity * 0.6 + 0.1, // 0.1 to 0.7 opacity
            };
        });
    }, [crimeData]);

    return (
        <div className="relative w-full bg-gray-200 rounded-lg overflow-hidden" style={{ aspectRatio: `${config.aspectRatio}` }}>
            <img src={config.src} alt={`${region} Map`} className="w-full h-full object-cover" />
            <div className="absolute inset-0">
                {hotspots.map(spot => (
                    <div
                        key={spot.id}
                        className="absolute rounded-full"
                        style={{
                            left: spot.x,
                            top: spot.y,
                            width: spot.size,
                            paddingBottom: spot.size, // Maintain aspect ratio
                            transform: 'translate(-50%, -50%)',
                            background: `radial-gradient(circle, rgba(255,0,0,${spot.opacity}) 0%, rgba(255,100,0,${spot.opacity * 0.5}) 30%, rgba(255,255,0,0) 70%)`,
                        }}
                    />
                ))}
            </div>
        </div>
    );
};
