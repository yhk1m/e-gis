// © 2026 김용현
/**
 * VoronoiPanel - 보로노이 다이어그램(티센 폴리곤) 설정 패널
 *
 * 투명도 컨트롤은 의도적으로 없다. 레이어 패널의 스타일 편집이 이미 담당하는
 * 영역이라 여기서 중복 제공하지 않는다(버퍼 패널도 같은 이유로 뺐다).
 * 기술적으로 불가능해서가 아니다 — layerManager.setLayerFillOpacity가 정식 경로다.
 */

import { voronoiTool } from '../../tools/VoronoiTool.js';
import { layerManager } from '../../core/LayerManager.js';
import {
  buildLayerOptions, resolveInitialLayerValue, resolveMultiLayerIds, MULTI_LAYER_VALUE
} from '../../utils/layerSelect.js';
import { showAlert } from '../../utils/dialogs.js';
import { t } from '../../i18n/index.js';
import { runForEachLayer, reportBatch } from '../../utils/layerBatch.js';

class VoronoiPanel {
  constructor() {
    this.modal = null;
    this.selectedLayerId = '';
    this.multiIds = [];
  }

  show() {
    const pointLayers = voronoiTool.getPointLayers();
    if (pointLayers.length === 0) {
      showAlert(t('보로노이 다이어그램을 만들려면 포인트 레이어가 필요합니다.'));
      return;
    }
    this.render(pointLayers, voronoiTool.getPolygonLayers());
  }

  render(pointLayers, polygonLayers) {
    this.close();

    // 현재 선택된 레이어가 포인트면 기본값으로 고른다.
    // 여러 개를 골라 두었으면 「선택한 레이어 N개 모두」를 미리 고른다.
    const selectedIds = layerManager.getSelectedLayerIds();
    this.multiIds = resolveMultiLayerIds(pointLayers, selectedIds);
    this.selectedLayerId = resolveInitialLayerValue(pointLayers, layerManager.getSelectedLayerId(), selectedIds);

    this.modal = document.createElement('div');
    this.modal.className = 'modal-overlay voronoi-modal active';
    this.modal.innerHTML = this.getModalHTML(pointLayers, polygonLayers);
    document.body.appendChild(this.modal);

    this.bindEvents();
  }

  getModalHTML(pointLayers, polygonLayers) {
    const layerOptions = buildLayerOptions(pointLayers, {
      selectedId: this.selectedLayerId,
      showCount: true,
      multiIds: this.multiIds
    });

    const boundaryOptions =
      '<option value="">' + t('사각형 (경계 없음)') + '</option>' +
      polygonLayers.map(l =>
        '<option value="' + l.id + '">' + l.name + '</option>'
      ).join('');

    return '<div class="modal-content voronoi-content">' +
      '<div class="modal-header">' +
        '<h3>' + t('보로노이 다이어그램 (티센 폴리곤)') + '</h3>' +
        '<button class="modal-close" id="voronoi-close">&times;</button>' +
      '</div>' +
      '<div class="modal-body">' +
        '<div class="form-group">' +
          '<label for="voronoi-layer">' + t('포인트 레이어') + '</label>' +
          '<select id="voronoi-layer">' + layerOptions + '</select>' +
        '</div>' +
        '<div class="form-group">' +
          '<label for="voronoi-boundary">' + t('경계 (클립) 레이어') + '</label>' +
          '<select id="voronoi-boundary">' + boundaryOptions + '</select>' +
        '</div>' +
        '<div class="form-group">' +
          '<label for="voronoi-color">' + t('색상') + '</label>' +
          '<input type="color" id="voronoi-color" value="#3388ff">' +
        '</div>' +
      '</div>' +
      '<div class="modal-footer">' +
        '<button class="btn btn-secondary" id="voronoi-cancel">' + t('취소') + '</button>' +
        '<button class="btn btn-primary" id="voronoi-apply">' + t('생성') + '</button>' +
      '</div>' +
    '</div>';
  }

  bindEvents() {
    document.getElementById('voronoi-close')
      .addEventListener('click', () => this.close());
    document.getElementById('voronoi-cancel')
      .addEventListener('click', () => this.close());
    document.getElementById('voronoi-apply')
      .addEventListener('click', () => this.apply());
  }

  apply() {
    const layerId = document.getElementById('voronoi-layer').value;
    if (!layerId) {
      showAlert(t('먼저 포인트 레이어를 선택해주세요.'));
      return;
    }

    const boundaryLayerId = document.getElementById('voronoi-boundary').value || null;
    const color = document.getElementById('voronoi-color').value;

    if (layerId === MULTI_LAYER_VALUE) {
      this.applyToMany({ boundaryLayerId, color });
      return;
    }

    try {
      const result = voronoiTool.createVoronoi(layerId, { boundaryLayerId, color });

      // 걸러낸 건 반드시 알린다. 조용히 사라지면 데이터가 틀렸다고 오해한다.
      const s = result.skipped;
      const notes = [];
      if (s.duplicates > 0) notes.push(t('중복 좌표 {n}개 제외', { n: s.duplicates }));
      if (s.nonPoint > 0) notes.push(t('포인트가 아닌 피처 {n}개 제외', { n: s.nonPoint }));
      if (s.outsideBoundary > 0) notes.push(t('경계 밖 셀 {n}개 제외', { n: s.outsideBoundary }));
      if (s.clipFailed > 0) notes.push(t('도형 오류로 자르지 못한 셀 {n}개 제외', { n: s.clipFailed }));
      if (s.slivers > 0) notes.push(t('면적이 거의 0인 조각 {n}개 제외', { n: s.slivers }));

      let message = t('보로노이 다이어그램이 생성되었습니다!\n레이어: {layer}\n셀 개수: {count}', {
        layer: result.layerName, count: result.cellCount
      });
      if (notes.length > 0) {
        message += '\n\n' + notes.join('\n');
      }

      showAlert(message);
      this.close();
    } catch (error) {
      showAlert(t('보로노이 생성 실패: {msg}', { msg: error.message }));
    }
  }

  /** 「선택한 레이어 N개 모두」: 레이어마다 따로 보로노이를 만든다 */
  async applyToMany(options) {
    const ids = this.multiIds.slice();
    this.close();
    const result = await runForEachLayer(ids,
      id => voronoiTool.createVoronoi(id, options),
      { getName: id => (layerManager.getLayer(id) || {}).name });
    await reportBatch(result, t('보로노이 만들기'));
  }

  close() {
    if (this.modal) {
      this.modal.remove();
      this.modal = null;
    }
  }
}

export const voronoiPanel = new VoronoiPanel();
