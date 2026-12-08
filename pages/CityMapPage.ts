import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class CityMapPage extends BasePage {
  readonly mapContainer: Locator;
  readonly mapCanvas: Locator;
  readonly zoomInButton: Locator;
  readonly zoomOutButton: Locator;
  readonly fullScreenButton: Locator;
  readonly policeBoundaryButton: Locator;
  readonly keyLocationsButton: Locator;
  readonly cmrlButton: Locator;
  readonly layersButton: Locator;
  readonly expandFullScreenButton: Locator;
  readonly exitFullScreenButton: Locator;

  constructor(page: Page) {
    super(page);

    this.mapContainer = page.locator('#touristLocations_map_id');
    this.mapCanvas = this.mapContainer.locator('canvas').first();
    this.zoomInButton = page.getByRole('button', { name: /zoom in/i })
      .or(page.getByTitle(/zoom in/i)).first();
    this.zoomOutButton = page.getByRole('button', { name: /zoom out/i })
      .or(page.getByTitle(/zoom out/i)).first();
    this.fullScreenButton = page.getByRole('button', { name: /full.?screen/i })
      .or(page.getByTitle(/full.?screen/i)).first();
    this.expandFullScreenButton = page.getByRole('button', { name: /full.?screen/i })
      .or(page.getByTitle(/full.?screen/i)).first();
    this.exitFullScreenButton = this.mapContainer.getByRole('button', { name: /exit full.?screen/i })
      .or(this.mapContainer.getByTitle(/exit full.?screen/i))
      .or(this.mapContainer.getByRole('button', { name: '×', exact: true }))
      .first();
    this.policeBoundaryButton = page.getByRole('button', { name: 'Traffic Police Boundry' });
    this.keyLocationsButton = page.getByRole('button', { name: 'Key Locations' });
    this.cmrlButton = page.getByRole('button', { name: 'CMRL' });
    this.layersButton = page.getByRole('button', { name: /layers/i })
      .or(page.getByRole('button').filter({ has: page.getByTestId('LayersIcon') })).first();
  }

  async openCityMap() {
    try {
      await this.navigate('https://gctp.in/chennai_map');
      await this.closeAnyPopup();
      await expect(this.mapContainer).toBeVisible({ timeout: 15000 });
    } catch (error) {
      throw new Error("openCityMap failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openCityMapFromHomePage() {
    try {
      await this.navigate('https://gctp.in/');
      await this.navigate('https://gctp.in/chennai-home');
      await this.page.getByRole('link', { name: 'City Map' }).click();
      await this.closeAnyPopup();
      await expect(this.mapContainer).toBeVisible({ timeout: 15000 });
      await expect(this.mapCanvas).toBeVisible();
    } catch (error) {
      throw new Error("openCityMapFromHomePage failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async clickMapCanvas(position?: { x: number; y: number }) {
    try {
      await this.mapCanvas.click(position ? { position } : {});
    } catch (error) {
      throw new Error("clickMapCanvas failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async clickZoomIn() {
    try {
      await this.zoomInButton.click();
    } catch (error) {
      throw new Error("clickZoomIn failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async clickZoomOut() {
    try {
      await this.zoomOutButton.click();
    } catch (error) {
      throw new Error("clickZoomOut failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async toggleFullScreen() {
    try {
      await this.fullScreenButton.click();
    } catch (error) {
      throw new Error("toggleFullScreen failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async toggleLayerButton(buttonLocator: Locator) {
    try {
      await buttonLocator.click();
    } catch (error) {
      throw new Error("toggleLayerButton failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async togglePoliceBoundary() {
    try {
      await this.toggleLayerButton(this.policeBoundaryButton);
    } catch (error) {
      throw new Error("togglePoliceBoundary failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async toggleKeyLocations() {
    try {
      await this.toggleLayerButton(this.keyLocationsButton);
    } catch (error) {
      throw new Error("toggleKeyLocations failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async toggleCmrl() {
    try {
      await this.toggleLayerButton(this.cmrlButton);
    } catch (error) {
      throw new Error("toggleCmrl failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async clickLayersButton() {
    try {
      await this.layersButton.click();
    } catch (error) {
      throw new Error("clickLayersButton failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getMapZoom(): Promise<number> {
    try {
      const result = await this.mapContainer.evaluate((mapDiv) => {
        const fiberKey = Object.keys(mapDiv).find(k => k.startsWith('__reactFiber'));
        if (!fiberKey) return { error: 'React Fiber key not found on map container element' };
        let current = (mapDiv as any)[fiberKey];
        let depth = 0;
        while (current && depth < 30) {
          let state = current.memoizedState;
          let stateDepth = 0;
          while (state && stateDepth < 15) {
            if (state.memoizedState && typeof state.memoizedState.getView === 'function') {
              const view = state.memoizedState.getView();
              if (view && typeof view.getZoom === 'function') {
                return { zoom: view.getZoom() };
              }
            }
            state = state.next;
            stateDepth++;
          }
          current = current.return;
          depth++;
        }
        return { error: 'Map view or zoom not found in React Fiber tree' };
      });

      if (result && 'error' in result) {
        throw new Error(`[React Fiber Introspection Error] ${result.error}`);
      }
      if (!result || typeof result.zoom !== 'number') {
        throw new Error('[React Fiber Introspection Error] Retrieved map zoom is invalid or missing');
      }
      return await (result.zoom);
    } catch (error) {
      throw new Error("getMapZoom failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getMinZoom(): Promise<number> {
    try {
      const result = await this.mapContainer.evaluate((mapDiv) => {
        const fiberKey = Object.keys(mapDiv).find(k => k.startsWith('__reactFiber'));
        if (!fiberKey) return { error: 'React Fiber key not found on map container element' };
        let current = (mapDiv as any)[fiberKey];
        let depth = 0;
        while (current && depth < 30) {
          let state = current.memoizedState;
          let stateDepth = 0;
          while (state && stateDepth < 15) {
            if (state.memoizedState && typeof state.memoizedState.getView === 'function') {
              const view = state.memoizedState.getView();
              if (view && typeof view.getMinZoom === 'function') {
                return { minZoom: view.getMinZoom() };
              }
            }
            state = state.next;
            stateDepth++;
          }
          current = current.return;
          depth++;
        }
        return { error: 'Map view or minZoom not found in React Fiber tree' };
      });

      if (result && 'error' in result) {
        throw new Error(`[React Fiber Introspection Error] ${result.error}`);
      }
      if (!result || typeof result.minZoom !== 'number') {
        throw new Error('[React Fiber Introspection Error] Retrieved min zoom is invalid or missing');
      }
      return await (result.minZoom);
    } catch (error) {
      throw new Error("getMinZoom failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getMaxZoom(): Promise<number> {
    try {
      const result = await this.mapContainer.evaluate((mapDiv) => {
        const fiberKey = Object.keys(mapDiv).find(k => k.startsWith('__reactFiber'));
        if (!fiberKey) return { error: 'React Fiber key not found on map container element' };
        let current = (mapDiv as any)[fiberKey];
        let depth = 0;
        while (current && depth < 30) {
          let state = current.memoizedState;
          let stateDepth = 0;
          while (state && stateDepth < 15) {
            if (state.memoizedState && typeof state.memoizedState.getView === 'function') {
              const view = state.memoizedState.getView();
              if (view && typeof view.getMaxZoom === 'function') {
                return { maxZoom: view.getMaxZoom() };
              }
            }
            state = state.next;
            stateDepth++;
          }
          current = current.return;
          depth++;
        }
        return { error: 'Map view or maxZoom not found in React Fiber tree' };
      });

      if (result && 'error' in result) {
        throw new Error(`[React Fiber Introspection Error] ${result.error}`);
      }
      if (!result || typeof result.maxZoom !== 'number') {
        throw new Error('[React Fiber Introspection Error] Retrieved max zoom is invalid or missing');
      }
      return await (result.maxZoom);
    } catch (error) {
      throw new Error("getMaxZoom failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getAllLayerInfo(): Promise<{ title: string; visible: boolean }[]> {
    try {
      const result = await this.mapContainer.evaluate((mapDiv) => {
        const fiberKey = Object.keys(mapDiv).find(k => k.startsWith('__reactFiber'));
        if (!fiberKey) return { error: 'React Fiber key not found on map container element' };
        let current = (mapDiv as any)[fiberKey];
        let depth = 0;
        while (current && depth < 30) {
          let state = current.memoizedState;
          let stateDepth = 0;
          while (state && stateDepth < 15) {
            if (state.memoizedState && typeof state.memoizedState.getLayers === 'function') {
              const map = state.memoizedState;
              const layers = map.getLayers().getArray();
              return {
                layers: layers.map((l: any) => ({
                  title: l.get('title') || 'Untitled',
                  visible: l.getVisible()
                }))
              };
            }
            state = state.next;
            stateDepth++;
          }
          current = current.return;
          depth++;
        }
        return { error: 'Map layers not found in React Fiber tree' };
      });

      if (result && 'error' in result) {
        throw new Error(`[React Fiber Introspection Error] ${result.error}`);
      }
      if (!result || !result.layers) {
        throw new Error('[React Fiber Introspection Error] Retrieved layers list is missing or invalid');
      }
      return await (result.layers);
    } catch (error) {
      throw new Error("getAllLayerInfo failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getLayerVisibility(layerTitle: string): Promise<boolean> {
    try {
      const result = await this.mapContainer.evaluate((mapDiv, title) => {
        const fiberKey = Object.keys(mapDiv).find(k => k.startsWith('__reactFiber'));
        if (!fiberKey) return { error: 'React Fiber key not found on map container element' };
        let current = (mapDiv as any)[fiberKey];
        let depth = 0;
        while (current && depth < 30) {
          let state = current.memoizedState;
          let stateDepth = 0;
          while (state && stateDepth < 15) {
            if (state.memoizedState && typeof (state.memoizedState as any).getLayers === 'function') {
              const mapObj = state.memoizedState;
              const layers = mapObj.getLayers().getArray();
              const targetLayer = layers.find((l: any) => l.get('title') === title);
              if (targetLayer) {
                return { visible: targetLayer.getVisible() };
              } else {
                const availableTitles = layers.map((l: any) => l.get('title') || 'Untitled').join(', ');
                return { error: `Required layer "${title}" not found in OpenLayers map instance. Available layers: [${availableTitles}]` };
              }
            }
            state = state.next;
            stateDepth++;
          }
          current = current.return;
          depth++;
        }
        return { error: 'Map object not found in React Fiber tree while querying layer visibility' };
      }, layerTitle);

      if (result && 'error' in result) {
        throw new Error(`[React Fiber Introspection Error] ${result.error}`);
      }
      if (!result || typeof result.visible !== 'boolean') {
        throw new Error(`[React Fiber Introspection Error] Retrieved visibility for layer "${layerTitle}" is invalid or missing`);
      }
      return await (result.visible);
    } catch (error) {
      throw new Error("getLayerVisibility failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async isFullScreenActive(): Promise<boolean> {
    try {
      const browserFullscreenActive = await this.page.evaluate(() => {
        return !!(
          document.fullscreenElement ||
          (document as any).webkitFullscreenElement ||
          (document as any).mozFullScreenElement ||
          (document as any).msFullscreenElement
        );
      });
      return browserFullscreenActive || await this.exitFullScreenButton.isVisible();
    } catch (error) {
      throw new Error("isFullScreenActive failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getTouristLayerFeatureCounts(): Promise<{ total: number; parkingCount: number; touristCount: number; typeBreakdown: Record<string, number> }> {
    try {
      return await this.mapContainer.evaluate((mapDiv) => {
        const fiberKey = Object.keys(mapDiv).find(k => k.startsWith('__reactFiber'));
        if (!fiberKey) throw new Error('React Fiber key not found');
        let current = (mapDiv as any)[fiberKey];
        let mapObj: any = null;
        while (current) {
          let state = current.memoizedState;
          while (state) {
            if (state.memoizedState && typeof state.memoizedState.getLayers === 'function') {
              mapObj = state.memoizedState;
              break;
            }
            state = state.next;
          }
          if (mapObj) break;
          current = current.return;
        }
        if (!mapObj) throw new Error('Map object not found');

        const layer = mapObj.getLayers().getArray().find((l: any) => l.get('title') === 'Tourist_locations');
        if (!layer) throw new Error('Required layer "Tourist_locations" not found');

        const features = layer.getSource()?.getFeatures() || [];
        const typeBreakdown: Record<string, number> = {};
        const validTouristTypes = ['Museum', 'Mosque', 'Mall', 'Beach', 'Temple', 'Church', 'Historical', 'Entertaintment', 'Parking'];

        let parkingCount = 0;
        let touristCount = 0;

        for (const f of features) {
          const pType = f.get('f_place_type');
          if (!pType || !validTouristTypes.includes(pType)) continue;

          typeBreakdown[pType] = (typeBreakdown[pType] || 0) + 1;
          if (pType === 'Parking') {
            parkingCount++;
          } else {
            touristCount++;
          }
        }

        return { total: features.length, parkingCount, touristCount, typeBreakdown };
      });
    } catch (error) {
      throw new Error("getTouristLayerFeatureCounts failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async validateTouristLayerCoordinates(): Promise<boolean> {
    try {
      const invalidFeatures = await this.mapContainer.evaluate((mapDiv) => {
        const fiberKey = Object.keys(mapDiv).find(k => k.startsWith('__reactFiber'));
        if (!fiberKey) throw new Error('React Fiber key not found');
        let current = (mapDiv as any)[fiberKey];
        let mapObj: any = null;
        while (current) {
          let state = current.memoizedState;
          while (state) {
            if (state.memoizedState && typeof state.memoizedState.getLayers === 'function') {
              mapObj = state.memoizedState;
              break;
            }
            state = state.next;
          }
          if (mapObj) break;
          current = current.return;
        }
        if (!mapObj) throw new Error('Map object not found');

        const layer = mapObj.getLayers().getArray().find((l: any) => l.get('title') === 'Tourist_locations');
        if (!layer) throw new Error('Required layer "Tourist_locations" not found');
        const features = layer.getSource()?.getFeatures() || [];

        const invalid: string[] = [];
        const view = mapObj.getView();
        const proj = view.getProjection().getCode();

        for (const f of features) {
          const geom = f.getGeometry();
          let coords = geom.getCoordinates();

          if (proj === 'EPSG:3857') {
             // Basic Web Mercator to WGS84
             const x = (coords[0] * 180) / 20037508.34;
             const y = (Math.atan(Math.exp((coords[1] * Math.PI) / 20037508.34)) * 360) / Math.PI - 90;
             coords = [x, y];
          }

          if (coords[0] < 79 || coords[0] > 81 || coords[1] < 12 || coords[1] > 14) {
            invalid.push(`${f.get('f_place_name')} (${coords.join(', ')})`);
          }
        }
        return invalid;
      });

      if (invalidFeatures.length > 0) {
        throw new Error(`Invalid features found: ${invalidFeatures.join(', ')}`);
      }
      return await (true);
    } catch (error) {
      throw new Error("validateTouristLayerCoordinates failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async clickMarkerAndVerifyPopup(isParking: boolean): Promise<string> {
    try {
      const targetData = await this.mapContainer.evaluate((mapDiv, parkingMode) => {
        const fiberKey = Object.keys(mapDiv!).find(k => k.startsWith('__reactFiber'));
        let current = (mapDiv as any)[fiberKey!];
        let mapObj: any = null;
        while (current) {
          let state = current.memoizedState;
          while (state) {
            if (state.memoizedState && typeof state.memoizedState.getLayers === 'function') {
              mapObj = state.memoizedState;
              break;
            }
            state = state.next;
          }
          if (mapObj) break;
          current = current.return;
        }
        if (!mapObj) throw new Error('Map object not found');

        const layer = mapObj.getLayers().getArray().find((l: any) => l.get('title') === 'Tourist_locations');
        const features = layer.getSource().getFeatures();
        const mapSize = mapObj.getSize();

        const feature = features.find((f: any) => {
          const matchesType = parkingMode ? f.get('f_place_type') === 'Parking' : f.get('f_place_type') !== 'Parking';
          if (!matchesType) return false;
          const px = mapObj.getPixelFromCoordinate(f.getGeometry().getCoordinates());
          return px && px[0] > 20 && px[0] < mapSize[0] - 20 && px[1] > 20 && px[1] < mapSize[1] - 20;
        });
        if (!feature) throw new Error('No matching marker inside the viewport');

        const px = mapObj.getPixelFromCoordinate(feature.getGeometry().getCoordinates());
        const nearbyFeatures = features
          .map((candidate: any) => {
            const candidatePixel = mapObj.getPixelFromCoordinate(candidate.getGeometry().getCoordinates());
            return {
              name: candidate.get('f_place_name'),
              type: candidate.get('f_place_type'),
              distance: Math.hypot(candidatePixel[0] - px[0], candidatePixel[1] - px[1]),
            };
          })
          .filter((candidate: any) => candidate.name && candidate.distance <= 16);
        return {
          px,
          placeName: feature.get('f_place_name'),
          nearbyFeatures,
        };
      }, isParking);

      const px = targetData.px;
      let popupText: Locator | undefined;
      let popupContent = '';

      for (let clickAttempt = 1; clickAttempt <= 2; clickAttempt++) {
        await this.mapCanvas.click({ position: { x: px[0], y: px[1] } });
        await this.page.waitForTimeout(800);

        const popupCandidates = targetData.nearbyFeatures.length > 0
          ? targetData.nearbyFeatures
          : [{ name: targetData.placeName, type: '', distance: 0 }];

        for (const candidate of popupCandidates) {
          const candidateText = this.page.getByText(candidate.name, { exact: true }).first();
          if (await candidateText.isVisible().catch(() => false)) {
            popupText = candidateText;
            popupContent = candidate.name;
            expect(
              isParking ? candidate.type === 'Parking' : candidate.type !== 'Parking',
              'The clicked marker popup should match the requested marker type'
            ).toBe(true);
            break;
          }
        }
        if (popupText) break;
      }
      expect(popupText, 'A marker popup should be visible after clicking the map').toBeDefined();

      const hitVerified = await this.mapContainer.evaluate((mapDiv, { px, expectedName }) => {
        const fiberKey = Object.keys(mapDiv!).find(k => k.startsWith('__reactFiber'));
        let current = (mapDiv as any)[fiberKey!];
        let mapObj: any = null;
        while (current) {
          let state = current.memoizedState;
          while (state) {
            if (state.memoizedState && typeof state.memoizedState.forEachFeatureAtPixel === 'function') {
              mapObj = state.memoizedState;
              break;
            }
            state = state.next;
          }
          if (mapObj) break;
          current = current.return;
        }
        if (!mapObj) return false;
        let found = false;
        mapObj.forEachFeatureAtPixel(px, (f: any) => {
          if (f.get('f_place_name') === expectedName) {
            found = true;
          }
        }, { hitTolerance: 5 });
        return found;
      }, { px: targetData.px, expectedName: popupContent });

      expect(hitVerified, `Clicked pixel must hit feature "${popupContent}"`).toBe(true);
      expect(popupContent.trim().length).toBeGreaterThan(0);

      await this.page.keyboard.press('Escape');
      return popupContent;
    } catch (error) {
      throw new Error("clickMarkerAndVerifyPopup failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }
}
