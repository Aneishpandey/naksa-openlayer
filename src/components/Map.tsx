


// import React, { useEffect, useRef, useState } from 'react';
// import Map from 'ol/Map';
// import View from 'ol/View';
// import TileLayer from 'ol/layer/Tile';
// import OSM from 'ol/source/OSM';
// import 'ol/ol.css';
// import VectorSource from 'ol/source/Vector';
// import VectorLayer from 'ol/layer/Vector';
// // import Style from 'ol/style/Style';

// import GeoJSON from 'ol/format/GeoJSON';

// import { Style, Circle as CircleStyle, Fill, Stroke } from 'ol/style';
// import type { Feature } from 'ol';
// import type { Point } from 'ol/geom';

//  const geojsonObject = {
//     type: 'FeatureCollection',
//     features: [
//       {
//         type: 'Feature',
//         geometry: {
//           type: 'Point',
//           coordinates: [85.1679752772959, 27.79755371949], // New York
//         },
//         properties: {
//           name: 'Kathmandu',
//         },
//       },
//       {
//         type: 'Feature',
//         geometry: {
//           type: 'Point',
//           coordinates: [2.3522, 48.8566], // Paris
//         },
//         properties: {
//           name: 'Paris',
//         },
//       },
//       {
//         type: 'Feature',
//         geometry: {
//           type: 'Point',
//           coordinates: [139.6917, 35.6895], // Tokyo
//         },
//         properties: {
//           name: 'Tokyo',
//         },
//       },
//     ],
//   };


// function MapComponent() {
//   const mapRef = useRef(null); 
//   const [mapElement, setMapELement] = useState();

//   useEffect(() => {
//    if (!mapRef.current) return;
//       const map = new Map({
//         target: mapRef.current, 
//         layers: [
//           new TileLayer({
//             source: new OSM(),
//           }),
//         ],
//         view: new View({
//           center: [84.32, 27.5],
//           zoom: 5,
//         }),
//       });
//       setMapELement(map);
//     //   mapInstance.current = map;


//       return () => {
//         map.setTarget(undefined); 
//       };
    
//   }, []);
  
//   useEffect(() => {
//       if (!mapRef.current || !mapElement) return;

//     const vectorSource = new VectorSource({
//       features: new GeoJSON().readFeatures(geojsonObject, {
//         featureProjection: 'EPSG:3857',
//       }) as Feature<Point>[],
//     });

//     const vectorLayer = new VectorLayer({
//       source: vectorSource,
//       style: new Style({
//         image: new CircleStyle({
//           radius: 6,
//           fill: new Fill({ color: 'red' }),
//           stroke: new Stroke({ color: 'white', width: 2 }),
//         }),
//       }),
//     });
//     mapElement.addLayer(vectorLayer);
//   }, [mapRef, mapElement])

//   return <div ref={mapRef} style={{ width: '100%', height: '100%' }} />;
// }

// export default MapComponent;





// import React, { useEffect } from "react";
// import "ol/ol.css";
// import Map from "ol/Map";
// import View from "ol/View";
// import TileLayer from "ol/layer/Tile";
// import OSM from "ol/source/OSM";


// function MapView() {
//   useEffect(() => {
//     const map = new Map({
      
//       target: "map",
//       layers: [
//         new TileLayer({
//           source: new OSM(),
//         }),
//       ],
//       view: new View({
//         center: [0, 0],
//         zoom: 2,
//       }),
//     });

//     return () => {
//       map.setTarget(null);
//     };
//   }, []);
// return <div id="map" style={{width: "100%", height: "400px"}}/>;
// }

// export default MapView


// src/components/MapComponent.tsx
import React, { useEffect, useRef, useState } from "react";
import Map from "ol/Map";
import View from "ol/View";
import TileLayer from "ol/layer/Tile";
import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector";
import OSM from "ol/source/OSM";
import Draw from "ol/interaction/Draw";

const MapComponent: React.FC = () => {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const [map, setMap] = useState<Map | null>(null);
  const [draw, setDraw] = useState<Draw | null>(null);
  const [type, setType] = useState<"Point" | "LineString" | "Polygon" | "Circle" | "None">("Point");

  const vectorSource = useRef(new VectorSource({ wrapX: false }));
  const vectorLayer = useRef(new VectorLayer({ source: vectorSource.current }));

  useEffect(() => {
    if (!mapRef.current) return;

    const olMap = new Map({
      target: mapRef.current,
      layers: [
        new TileLayer({ source: new OSM() }),
        vectorLayer.current,
      ],
      view: new View({
        center: [0, 0], // Center on [lon, lat] in EPSG:3857
        zoom: 2,
        projection: 'EPSG:3857',
      }),
    });

    setMap(olMap);

    // Ensure correct sizing
    setTimeout(() => {
      olMap.updateSize();
    }, 200);

    return () => {
      olMap.setTarget(undefined);
    };
  }, []);

  useEffect(() => {
    if (!map) return;

    // Remove previous draw interaction
    if (draw) {
      map.removeInteraction(draw);
    }

    if (type !== "None") {
      const newDraw = new Draw({
        source: vectorSource.current,
        type: type,
      });

      map.addInteraction(newDraw);
      setDraw(newDraw);
    }
  }, [type, map]);

  const handleUndo = () => {
    draw?.removeLastPoint();
  };

  return (
    <div className="w-screen h-screen relative">
      <div ref={mapRef} className="absolute inset-0 z-0" />

      {/* Control Panel */}
      <div className="absolute top-4 left-4 z-10 bg-white bg-opacity-90 p-4 rounded shadow space-y-2">
        <div className="flex items-center gap-2">
          <label htmlFor="type" className="text-sm font-medium">Geometry:</label>
          <select
            id="type"
            className="border border-gray-300 px-2 py-1 rounded text-sm"
            value={type}
            onChange={(e) => setType(e.target.value as any)}
          >
            <option value="Point">Point</option>
            <option value="LineString">LineString</option>
            <option value="Polygon">Polygon</option>
            <option value="Circle">Circle</option>
            <option value="None">None</option>
          </select>
        </div>
        <button
          onClick={handleUndo}
          className="w-full bg-blue-600 text-white text-sm px-3 py-1 rounded hover:bg-blue-700"
        >
          Undo
        </button>
      </div>
    </div>
  );
};

export default MapComponent;
