/**
 * AutoSaveManager - 자동 저장 및 복원 관리
 */

import { stateManager } from './StateManager.js';
import { layerManager, STYLE_FIELDS } from './LayerManager.js';
import { mapManager } from './MapManager.js';
import { eventBus, Events } from '../utils/EventBus.js';
import GeoJSON from 'ol/format/GeoJSON';
import VectorSource from 'ol/source/Vector';
import { choroplethTool } from '../tools/ChoroplethTool.js';
import { restoreChoroplethConfig } from '../tools/choroplethConfigSerial.js';
import { chartMapTool } from '../tools/ChartMapTool.js';
import { cartogramTool } from '../tools/CartogramTool.js';
import { heatmapTool } from '../tools/HeatmapTool.js';
import { flowTool } from '../tools/FlowTool.js';
import { t } from '../i18n/index.js';

class AutoSaveManager {
  constructor() {
    this.saveTimeout = null;
    this.pendingSaves = new Set(); // 저장 예약된 레이어 ID
    this.mapSaveTimeout = null;
    this.isRestoring = false;
    this.geoJSON = new GeoJSON();
    this.initialized = false;
  }

  /**
   * 초기화 - 이벤트 리스너 등록 및 저장된 상태 복원
   */
  async init() {
    if (this.initialized) return;
    this.initialized = true;

    // 이벤트 리스너 등록
    this.bindEvents();

    // 저장된 데이터가 있는지 확인
    const hasSaved = await stateManager.hasSavedData();
    if (hasSaved) {
      // 복원 여부 확인
      const shouldRestore = await this.promptRestore();
      if (shouldRestore) {
        await this.restoreState();
      } else {
        // 복원하지 않으면 저장 데이터 삭제
        await stateManager.clearAllLayers();
      }
    }

    // 페이지 종료 시 경고 (저장되지 않은 변경사항이 있을 때)
    window.addEventListener('beforeunload', (e) => {
      if (layerManager.getLayerCount() > 0) {
        e.preventDefault();
        e.returnValue = '';
      }
    });

    console.log('AutoSaveManager 초기화 완료');
  }

  /**
   * 복원 여부 확인 다이얼로그
   */
  async promptRestore() {
    return new Promise((resolve) => {
      const modal = document.createElement('div');
      modal.className = 'modal-overlay restore-modal active';
      modal.innerHTML = `
        <div class="modal-content restore-content">
          <div class="modal-header">
            <h3>${t('이전 작업 복원')}</h3>
          </div>
          <div class="modal-body">
            <p>${t('이전에 작업하던 프로젝트가 있습니다.<br>복원하시겠습니까?')}</p>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" id="restore-no">${t('새로 시작')}</button>
            <button class="btn btn-primary" id="restore-yes">${t('복원하기')}</button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      document.getElementById('restore-yes').onclick = () => {
        modal.remove();
        resolve(true);
      };

      document.getElementById('restore-no').onclick = () => {
        modal.remove();
        resolve(false);
      };
    });
  }

  /**
   * 이벤트 리스너 바인딩
   */
  bindEvents() {
    // 레이어 추가 시 저장
    eventBus.on(Events.LAYER_ADDED, (data) => {
      if (!this.isRestoring && data.layer) {
        this.scheduleSave(data.layer.id);
      }
    });

    // 레이어 삭제 시 저장소에서도 삭제
    eventBus.on(Events.LAYER_REMOVED, (data) => {
      if (!this.isRestoring) {
        stateManager.deleteLayer(data.layerId);
      }
    });

    // 레이어 스타일 변경 시 저장
    eventBus.on(Events.LAYER_STYLE_CHANGED, (data) => {
      if (!this.isRestoring) {
        this.scheduleSave(data.layerId);
      }
    });

    // 레이어 가시성 변경 시 저장
    eventBus.on(Events.LAYER_VISIBILITY_CHANGED, (data) => {
      if (!this.isRestoring) {
        this.scheduleSave(data.layerId);
      }
    });

    // 레이어 순서 변경 시 저장 (순서는 레코드의 zIndex에 담긴다)
    eventBus.on(Events.LAYER_ORDER_CHANGED, () => {
      if (!this.isRestoring) {
        this.scheduleOrderSave();
      }
    });

    // 지도 이동/확대 시 저장 (디바운스)
    eventBus.on(Events.MAP_MOVEEND, () => {
      if (!this.isRestoring) {
        this.scheduleMapStateSave();
      }
    });
  }

  /**
   * 레이어 저장 스케줄 (디바운스)
   *
   * 예약은 레이어별로 쌓아 두고 타이머만 하나 쓴다. 예전에는 타이머 하나에
   * 레이어 ID 하나만 물려 있어서, 파일을 여러 개 올리면 앞의 예약이 취소되고
   * 마지막 레이어만 저장됐다(복원하면 나머지가 사라졌다).
   */
  scheduleSave(layerId) {
    if (!stateManager.isAutoSaveEnabled()) return;

    this.pendingSaves.add(layerId);

    clearTimeout(this.saveTimeout);
    this.saveTimeout = setTimeout(() => this.flushSaves(), 1000); // 1초 디바운스
  }

  /**
   * 레이어 순서가 바뀌면 전부 다시 저장한다.
   * 순서는 레코드의 zIndex로 남으므로, 순서만 바꾸고 새로고침해도 그대로 복원된다.
   */
  scheduleOrderSave() {
    layerManager.getAllLayers().forEach(layerInfo => this.scheduleSave(layerInfo.id));
  }

  /**
   * 예약된 레이어를 모두 저장한다. 하나가 실패해도 나머지는 계속 저장한다.
   */
  async flushSaves() {
    const layerIds = Array.from(this.pendingSaves);
    this.pendingSaves.clear();

    for (const layerId of layerIds) {
      try {
        const layerInfo = layerManager.getLayer(layerId);
        if (layerInfo) {
          await stateManager.saveLayer(layerInfo);
          console.log(`레이어 저장됨: ${layerInfo.name}`);
        }
      } catch (e) {
        console.error('레이어 저장 실패:', e);
      }
    }
  }

  /**
   * 지도 상태 저장 스케줄 (디바운스)
   */
  scheduleMapStateSave() {
    if (!stateManager.isAutoSaveEnabled()) return;

    clearTimeout(this.mapSaveTimeout);
    this.mapSaveTimeout = setTimeout(() => {
      const map = mapManager.getMap();
      if (map) {
        const view = map.getView();
        stateManager.saveMapState({
          center: view.getCenter(),
          zoom: view.getZoom(),
          rotation: view.getRotation()
        });
      }
    }, 2000); // 2초 디바운스
  }

  /**
   * 저장된 상태 복원
   */
  async restoreState() {
    this.isRestoring = true;

    try {
      // 지도 상태 복원
      const mapState = stateManager.getMapState();
      if (mapState) {
        const map = mapManager.getMap();
        if (map) {
          const view = map.getView();
          view.setCenter(mapState.center);
          view.setZoom(mapState.zoom);
          if (mapState.rotation) {
            view.setRotation(mapState.rotation);
          }
        }
      }

      // 레이어 복원 — 저장은 레이어 ID를 키로 하고 복원도 그 ID를 그대로 되살리므로
      // (restoreLayer / HeatmapTool.restoreHeatmap) 같은 레이어가 두 벌 쌓이지 않는다.
      // 예전에는 (이름·타입·피처수)가 같으면 중복으로 보고 하나를 지웠는데,
      // 같은 파일을 두 번 올린 경우까지 저장 레코드째 날려 버렸다.
      const savedLayers = (await stateManager.getAllLayers()).slice();

      // IndexedDB는 ID 키 순서로 돌려준다. 같은 밀리초에 만든 레이어들은 ID 뒤 난수로
      // 갈리므로 화면 순서가 뒤바뀐다 → 저장해 둔 zIndex로 아래에서 위 순서를 되살린다.
      // (zIndex가 없는 옛 저장본은 받은 순서를 그대로 둔다)
      savedLayers.forEach((rec, index) => { rec._restoreIndex = index; });
      savedLayers.sort((a, b) => {
        const az = a.zIndex, bz = b.zIndex;
        if (az !== undefined && bz !== undefined && az !== bz) return az - bz;
        return a._restoreIndex - b._restoreIndex;
      });

      // 도형표현도(chartmap)는 원본 레이어가 먼저 복원돼야 하므로 마지막에 처리
      savedLayers.sort((a, b) => {
        const ax = a.type === 'chartmap' ? 1 : 0;
        const bx = b.type === 'chartmap' ? 1 : 0;
        return ax - bx;
      });
      console.log(`${savedLayers.length}개 레이어 복원 중...`);

      for (const layerData of savedLayers) {
        try {
          await this.restoreLayer(layerData);
        } catch (e) {
          console.error(`레이어 복원 실패 (${layerData.name}):`, e);
        }
      }

      console.log('상태 복원 완료');
      eventBus.emit(Events.STATE_RESTORED, { layerCount: savedLayers.length });
    } catch (e) {
      console.error('상태 복원 실패:', e);
    } finally {
      this.isRestoring = false;
    }
  }

  /**
   * 단일 레이어 복원
   */
  async restoreLayer(layerData) {
    // 흐름 레이어 — 피처 없이 flowConfig 로 렌더러를 다시 만든다
    if (layerData.type === 'flow' && layerData.flowConfig) {
      return flowTool.restoreFlow(layerData);
    }

    // GeoJSON에서 피처 파싱
    const features = this.geoJSON.readFeatures(layerData.features);

    // 히트맵 복원 — 일반 벡터로 되돌리면 OL Heatmap이 아니라 포인트로만 보인다
    if (layerData.type === 'heatmap' && layerData.heatmapConfig) {
      return heatmapTool.restoreHeatmap(features, layerData);
    }

    // VectorSource 생성
    const source = new VectorSource({ features });

    // 레이어 추가 (저장된 ID 보존 — 중복 누적 방지)
    const layerId = layerManager.addLayer({
      id: layerData.id,
      name: layerData.name,
      type: layerData.type || 'vector',
      source: source,
      visible: layerData.visible,
      color: layerData.color,
      geometryType: layerData.geometryType
    });

    // 세부 스타일 복원 — 저장된 필드를 layerInfo에 반영하고, addLayer 기본값과 다른 것이
    // 있을 때만 스타일을 재계산한다. 손대지 않은 레이어에 updateLayerStyle을 부르면
    // createStyle과 모양이 달라진다 (포인트: 불투명 fill·흰 테두리 →
    // rgba(색, 0.3)·같은 색 테두리). ProjectManager.js:287-320과 같은 규약.
    const restoredLayer = layerManager.getLayer(layerId);
    if (restoredLayer) {
      const customized = STYLE_FIELDS.some(k => layerData[k] !== undefined && layerData[k] !== restoredLayer[k]);
      STYLE_FIELDS.forEach(k => { if (layerData[k] !== undefined) restoredLayer[k] = layerData[k]; });

      if (layerData.type === 'choropleth' && layerData.choroplethConfig) {
        // 단계구분도 — 분류 설정 + 범례 + 분류색 스타일 함수
        // (timeSeries 는 정돈해서 붙인다 — 저장된 인덱스의 정적 단계구분도로 선다)
        restoredLayer._choroplethConfig = restoreChoroplethConfig(layerData.choroplethConfig, choroplethTool);
        // ChoroplethTool 내부 맵에도 등록 (범례 갱신 등 대응)
        choroplethTool.sourceByDerived.set(layerId, null);
        choroplethTool.createLegend(
          layerId,
          layerData.name.replace(/_단계구분_.*$/, ''),
          layerData.choroplethConfig.attribute,
          layerData.choroplethConfig.breaks,
          layerData.choroplethConfig.colors
        );
        layerManager.updateLayerStyle(layerId);
      } else if (layerData.type === 'chartmap' && layerData.chartMapConfig) {
        // 도형표현도 — 구운 차트 아이콘 스타일을 먼저 걸고(원본 없어도 표시),
        // 원본이 있으면 재계산(범례 포함)으로 갱신
        restoredLayer.olLayer.setStyle(chartMapTool.chartIconStyle);
        const cfg = layerData.chartMapConfig;
        chartMapTool.restoreChartMap(layerId, cfg.sourceLayerId, cfg);
      } else if (layerData.cartogramConfig) {
        // 카토그램 — 분류 색상 스타일
        restoredLayer._cartogramConfig = { ...layerData.cartogramConfig };
        cartogramTool.applyCartogramStyle(layerId);
      } else if (customized) {
        layerManager.updateLayerStyle(layerId);
      }
    }

    return layerId;
  }

  /**
   * 현재 모든 레이어 강제 저장
   */
  async saveAllLayers() {
    const layers = layerManager.getAllLayers();
    for (const layer of layers) {
      try {
        await stateManager.saveLayer(layer);
      } catch (e) {
        console.error(`레이어 저장 실패 (${layer.name}):`, e);
      }
    }
    console.log(`${layers.length}개 레이어 저장 완료`);
  }

  /**
   * 프로젝트 파일로 내보내기
   */
  async exportToFile() {
    await this.saveAllLayers();
    const projectData = await stateManager.exportProject();

    const blob = new Blob([JSON.stringify(projectData, null, 2)], {
      type: 'application/json'
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `e-GIS_project_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  /**
   * 프로젝트 파일에서 가져오기
   */
  async importFromFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = async (e) => {
        try {
          const projectData = JSON.parse(e.target.result);
          await stateManager.importProject(projectData);

          // 페이지 새로고침하여 복원
          window.location.reload();
          resolve();
        } catch (err) {
          reject(new Error(t('프로젝트 파일을 읽을 수 없습니다.')));
        }
      };

      reader.onerror = () => reject(new Error(t('파일 읽기 실패')));
      reader.readAsText(file);
    });
  }
}

export const autoSaveManager = new AutoSaveManager();
