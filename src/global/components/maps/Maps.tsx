import React, { useEffect, useRef, useState } from "react";
import { loadEsriModules } from "../../services/ersiLoaderWrapper";
import { Button } from "../ui";

export function MapComponent({
  coordenadas,
  coordenadasEstablecimiento,
}: {
  coordenadas?: string;
  coordenadasEstablecimiento: number[];
}) {
  const mapViewRef = useRef<HTMLDivElement | null>(null);
  const [mapView, setMapView] = useState<any>(null);
  const [GraphicModules, setGraphicModules] = useState<any>(null);
  const polygonGraphicRef = useRef<any>(null);

  useEffect(() => {
    if (!mapView || !coordenadas) return;

    const [lon, lat] = coordenadas.split(",").map((c) => parseFloat(c.trim()));
    if (isNaN(lon) || isNaN(lat)) return;

    let canceled = false;

    (async () => {
      try {
        await mapView.when();
        if (!canceled && !mapView.destroyed) {
          await mapView.goTo({ center: [lon, lat], zoom: 8 });
        }
      } catch (err) {
        if (!canceled) console.warn("goTo cancelado o mapa destruido");
      }
    })();

    return () => {
      canceled = true;
    };
  }, [coordenadas, mapView]);

  useEffect(() => {
    let view: any;

    const initMap = async () => {
      try {
        const [Map, MapView, Graphic, Polygon, SimpleFillSymbol, projection] =
          await loadEsriModules([
            "esri/Map",
            "esri/views/MapView",
            "esri/Graphic",
            "esri/geometry/Polygon",
            "esri/symbols/SimpleFillSymbol",
            "esri/geometry/projection",
          ]);

        await projection.load();

        const map = new Map({ basemap: "hybrid" });
        setGraphicModules({ Graphic, Polygon, SimpleFillSymbol, projection });

        const ubicacionDefectoSantiago = [-70.65907935, -33.46489487];
        const ubicacion = coordenadas
          ? coordenadas.split(",").map((c) => parseFloat(c.trim()))
          : ubicacionDefectoSantiago;

        if (!mapViewRef.current) return;

        view = new MapView({
          container: mapViewRef.current,
          map: map,
          center: ubicacion,
          zoom: 8,
        });

        await view.when();

        setMapView(view);
        addPoint(ubicacion[0], ubicacion[1]);
      } catch (error) {
        console.error("Error al inicializar el mapa:", error);
      }
    };

    initMap();

    return () => {
      if (view) {
        view.container = null;
        view.destroy();
      }
    };
  }, []);

  useEffect(() => {
    if (!mapView || !GraphicModules || !coordenadasEstablecimiento?.length)
      return;

    const { Graphic, Polygon, SimpleFillSymbol, projection } = GraphicModules;

    const polygon = new Polygon({
      rings: coordenadasEstablecimiento,
      spatialReference: { wkid: 4326 },
    });

    const polygon3857 = projection.project(polygon, { wkid: 3857 });

    const fillSymbol = new SimpleFillSymbol({
      color: [227, 139, 79, 0.3],
      outline: { color: [255, 255, 255], width: 1 },
    });

    if (polygonGraphicRef.current) {
      mapView.graphics.remove(polygonGraphicRef.current);
    }

    const graphic = new Graphic({
      geometry: polygon3857,
      symbol: fillSymbol,
    });

    polygonGraphicRef.current = graphic;
    mapView.graphics.add(graphic);

    mapView.goTo({ target: graphic.geometry.extent, zoom: 12 });
  }, [coordenadasEstablecimiento, mapView, GraphicModules]);

  const takeScreenShot = async () => {
    if (!mapView) return;
    try {
      const screenshot = await mapView.takeScreenshot({
        format: "png",
        width: 800,
        height: 600,
      });

      const imageUrl = screenshot.dataUrl.replace(
        /^data:image\/[^;]*/,
        "data:application/octet-stream",
      );

      const id = Date.now();
      const link = document.createElement("a");
      link.href = imageUrl;
      link.download = `Captura_Mapa_${id}.png`;
      link.click();
    } catch (error) {
      console.error("Error al tomar la captura de pantalla:", error);
    }
  };

  const addPoint = (lon: number, lat: number) => {
    if (!mapView || !GraphicModules) return;

    const { Graphic } = GraphicModules;

    const pointGraphic = new Graphic({
      geometry: {
        type: "point",
        longitude: lon,
        latitude: lat,
      },
      symbol: {
        type: "simple-marker",
        color: [255, 0, 0],
        outline: {
          color: [255, 255, 255],
          width: 2,
        },
      },
    });

    mapView.graphics.add(pointGraphic);
  };

  return (
    <div>
      <div
        ref={mapViewRef}
        style={{
          width: "100%",
          height: "500px",
          border: "1px solid #ccc",
          borderRadius: "8px",
        }}
      />
      <Button
        onClick={takeScreenShot}
        style={{
          marginTop: "10px",
          padding: "8px 16px",
          background: "#0078d4",
          color: "#fff",
          border: "none",
          borderRadius: "4px",
          cursor: "pointer",
        }}
      >
        Tomar Captura
      </Button>
    </div>
  );
}

export default MapComponent;
