/**
 * BufferPanel - 버퍼 분석 설정 패널
 */

import { bufferTool } from '../../tools/BufferTool.js';
import { layerManager } from '../../core/LayerManager.js';
import {
  buildLayerOptions, resolveInitialLayerValue, resolveMultiLayerIds, MULTI_LAYER_VALUE
} from '../../utils/layerSelect.js';
import { showAlert } from '../../utils/dialogs.js';
import { runForEachLayer, reportBatch } from '../../utils/layerBatch.js';
import { t } from '../../i18n/index.js';

class BufferPanel {
  constructor() {
    this.modal = null;
    this.currentLayerId = null;
    this.multiIds = [];
  }

  /**
   * 버퍼 패널 열기
   */
  show(layerId = null) {
    const layers = bufferTool.getCompatibleLayers();
    if (layers.length === 0) {
      showAlert(t('버퍼를 만들 수 있는 레이어가 없습니다.\n(피처가 있는 벡터 레이어가 필요합니다)'));
      return;
    }

    // 선택 중인 레이어가 버퍼를 지원하면 미리 골라 준다.
    // 레이어 패널에서 여러 개를 골라 두었으면 「선택한 레이어 N개 모두」를 미리 고른다.
    const selectedIds = layerId ? [] : layerManager.getSelectedLayerIds();
    this.multiIds = resolveMultiLayerIds(layers, selectedIds);
    this.currentLayerId = resolveInitialLayerValue(layers, layerId || layerManager.getSelectedLayerId(), selectedIds) || null;
    this.render(layers);
  }

  /**
   * 모달 렌더링
   */
  render(layers) {
    this.close();

    const units = bufferTool.getUnits();

    this.modal = document.createElement('div');
    this.modal.className = 'buffer-modal';
    this.modal.innerHTML = this.getModalHTML(layers, units);
    document.body.appendChild(this.modal);

    this.bindEvents();
  }

  /**
   * 모달 HTML 생성
   */
  getModalHTML(layers, units) {
    const layerOptions = buildLayerOptions(layers, { selectedId: this.currentLayerId, multiIds: this.multiIds });
    const unitOptions = units.map(u =>
      '<option value="' + u.value + '">' + u.label + '</option>'
    ).join('');

    return '<div class="buffer-content">' +
      '<div class="buffer-header">' +
        '<h3>' + t('버퍼 분석') + '</h3>' +
        '<button class="buffer-close" id="buffer-close">&times;</button>' +
      '</div>' +
      '<div class="buffer-body">' +
        '<div class="buffer-form-group">' +
          '<label for="buffer-layer">' + t('소스 레이어') + '</label>' +
          '<select id="buffer-layer">' + layerOptions + '</select>' +
        '</div>' +
        '<div class="buffer-form-group">' +
          '<label for="buffer-distance">' + t('버퍼 거리') + '</label>' +
          '<input type="number" id="buffer-distance" value="100" min="1" step="1">' +
        '</div>' +
        '<div class="buffer-form-group">' +
          '<label for="buffer-unit">' + t('단위') + '</label>' +
          '<select id="buffer-unit">' + unitOptions + '</select>' +
        '</div>' +
        '<div class="buffer-form-group">' +
          '<label for="buffer-color">' + t('버퍼 색상') + '</label>' +
          '<input type="color" id="buffer-color" value="#3388ff">' +
        '</div>' +
        '<div class="buffer-form-group">' +
          '<label for="buffer-dissolve">' +
            '<input type="checkbox" id="buffer-dissolve"> ' + t('버퍼 병합 (Dissolve)') +
          '</label>' +
        '</div>' +
      '</div>' +
      '<div class="buffer-footer">' +
        '<button class="btn btn-secondary" id="buffer-cancel">' + t('취소') + '</button>' +
        '<button class="btn btn-primary" id="buffer-apply">' + t('적용') + '</button>' +
      '</div>' +
    '</div>';
  }

  /**
   * 이벤트 바인딩
   */
  bindEvents() {
    const layerSelect = document.getElementById('buffer-layer');
    const closeBtn = document.getElementById('buffer-close');
    const cancelBtn = document.getElementById('buffer-cancel');
    const applyBtn = document.getElementById('buffer-apply');

    layerSelect.addEventListener('change', () => {
      this.currentLayerId = layerSelect.value || null;
    });

    closeBtn.addEventListener('click', () => this.close());
    cancelBtn.addEventListener('click', () => this.close());
    applyBtn.addEventListener('click', () => this.apply());
  }

  /**
   * 버퍼 적용
   */
  apply() {
    if (!this.currentLayerId) {
      showAlert(t('먼저 소스 레이어를 선택해주세요.'));
      return;
    }

    const distance = parseFloat(document.getElementById('buffer-distance').value);
    const unit = document.getElementById('buffer-unit').value;
    const color = document.getElementById('buffer-color').value;
    const dissolve = document.getElementById('buffer-dissolve').checked;

    if (isNaN(distance) || distance <= 0) {
      showAlert(t('올바른 버퍼 거리를 입력해주세요.'));
      return;
    }

    if (this.currentLayerId === MULTI_LAYER_VALUE) {
      this.applyToMany(distance, unit, { color, dissolve });
      return;
    }

    try {
      // 투명도는 레이어 패널의 스타일 편집이 담당한다. 여기서 중복 제공하지 않는다.
      const result = bufferTool.createBuffer(this.currentLayerId, distance, unit, {
        color,
        dissolve
      });

      showAlert(t('버퍼가 생성되었습니다!\n레이어: {layer}\n피처 수: {count}', { layer: result.layerName, count: result.featureCount }));
      this.close();
    } catch (error) {
      showAlert(t('버퍼 생성 실패: {msg}', { msg: error.message }));
    }
  }

  /** 「선택한 레이어 N개 모두」: 레이어마다 따로 버퍼를 만든다 */
  async applyToMany(distance, unit, options) {
    const ids = this.multiIds.slice();
    this.close();
    const result = await runForEachLayer(ids,
      id => bufferTool.createBuffer(id, distance, unit, options),
      { getName: id => (layerManager.getLayer(id) || {}).name });
    await reportBatch(result, t('버퍼 만들기'));
  }

  /**
   * 모달 닫기
   */
  close() {
    if (this.modal) {
      this.modal.remove();
      this.modal = null;
    }
  }
}

export const bufferPanel = new BufferPanel();
