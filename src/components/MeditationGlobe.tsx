import { useEffect, useRef, useState } from 'react';
import Globe from 'react-globe.gl';

interface Meditator {
  id: string;
  name: string;
  location: string;
  latitude: number;
  longitude: number;
  start_time: string;
}

interface MeditationGlobeProps {
  meditators: Meditator[];
}

export const MeditationGlobe = ({ meditators }: MeditationGlobeProps) => {
  const globeEl = useRef<any>();
  const [globeSize, setGlobeSize] = useState({ width: 600, height: 600 });

  useEffect(() => {
    const updateSize = () => {
      const width = Math.min(window.innerWidth - 40, 800);
      const height = Math.min(window.innerHeight * 0.5, 600);
      setGlobeSize({ width, height });
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  useEffect(() => {
    if (globeEl.current) {
      globeEl.current.controls().autoRotate = true;
      globeEl.current.controls().autoRotateSpeed = 0.5;
    }
  }, []);

  const pointsData = meditators.map((m) => ({
    lat: m.latitude,
    lng: m.longitude,
    size: 0.5,
    color: '#a855f7',
    name: m.name,
    location: m.location,
    startTime: m.start_time,
  }));

  return (
    <div className="flex justify-center items-center">
      <Globe
        ref={globeEl}
        width={globeSize.width}
        height={globeSize.height}
        backgroundColor="rgba(0,0,0,0)"
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
        pointsData={pointsData}
        pointAltitude={0.01}
        pointRadius="size"
        pointColor="color"
        pointLabel={(d: any) => `
          <div style="background: rgba(0,0,0,0.8); padding: 8px; border-radius: 8px; color: white;">
            <strong>${d.name || 'Anonymous'}</strong><br/>
            ${d.location}<br/>
            <small>Meditating since ${new Date(d.startTime).toLocaleTimeString()}</small>
          </div>
        `}
        atmosphereColor="#a855f7"
        atmosphereAltitude={0.15}
        animateIn={true}
      />
    </div>
  );
};
