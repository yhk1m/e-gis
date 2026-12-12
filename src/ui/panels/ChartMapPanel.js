/**
 * ChartMapPanel - 도형표현도 설정 패널
 */

import { chartMapTool } from '../../tools/ChartMapTool.js';
import { layerManager } from '../../core/LayerManager.js';
import { buildLayerOptions, resolveInitialLayerId } from '../../utils/layerSelect.js';
import { showAlert } from '../../utils/dialogs.js';
import { t } from '../../i18n/index.js';

class ChartMapPanel {
  constructor() {
    this.modal = null;
    this.selectedLayerId = null;
    this.selectedFields = [];
    this.fieldColors = new Map(); // field → 사용자 지정 색(기본 팔레트로 초기화)
  }

  /**
   * 패널 열기
   */
  show() {
    this.render();
  }

  /**
   * 모달 렌더링
   */
  render() {
    this.close();

    const layers = chartMapTool.getCompatibleLayers();

    if (layers.length === 0) {
      showAlert(t('도형표현도를 생성하려면 레이어가 필요합니다.'));
      return;
    }

    // 선택 중인 레이어가 도형표현도를 지원하면 미리 골라 준다.
    this.selectedLayerId = resolveInitialLayerId(layers, layerManager.getSelectedLayerId()) || null;
    this.selectedFields = [];

    this.modal = document.createElement('div');
    this.modal.className = 'modal-overlay chart-map-modal active';
    this.modal.innerHTML = this.getModalHTML(layers);
    document.body.appendChild(this.modal);

    this.bindEvents();
    this.updateFieldLabel();
    this.updateFieldList();
  }

  /**
   * 모달 HTML 생성
   */
  getModalHTML(layers) {
    const layerOptions = buildLayerOptions(layers, { selectedId: this.selectedLayerId, showCount: true });

    return `<div class="modal-content chart-map-content">
      <div class="modal-header">
        <h3>${t('도형표현도')}</h3>
        <button class="modal-close" id="chart-map-close">&times;</button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label for="chart-layer">${t('레이어')}</label>
          <select id="chart-layer">${layerOptions}</select>
        </div>
        <div class="form-group">
          <label for="chart-type">${t('차트 유형')}</label>
          <select id="chart-type">
            <option value="pie">${t('파이 차트')}</option>
            <option value="bar">${t('막대 차트')}</option>
            <option value="100bar">${t('100% 막대 차트')}</option>
          </select>
        </div>
        <div class="form-group">
          <label id="field-select-label">${t('표시할 필드 (1개 이상 선택)')}</label>
          <div class="field-list" id="chart-field-list"></div>
        </div>
        <div class="form-group">
          <label class="field-checkbox">
            <input type="checkbox" id="chart-show-values">
            ${t('수치 라벨 표시 (구성비는 %, 막대·비례원은 값)')}
          </label>
        </div>
        <div class="form-group">
          <label for="chart-size-field">${t('크기 기준 필드 (선택)')}</label>
          <select id="chart-size-field">
            <option value="">${t('고정 크기')}</option>
          </select>
        </div>
        <div class="form-group">
          <label for="chart-min-size">${t('최소 크기:')} <span id="min-size-value">20</span>px</label>
          <input type="range" id="chart-min-size" min="10" max="40" value="20">
        </div>
        <div class="form-group">
          <label for="chart-max-size">${t('최대 크기:')} <span id="max-size-value">60</span>px</label>
          <input type="range" id="chart-max-size" min="30" max="100" value="60">
        </div>
        <div class="chart-preview" id="chart-preview">
          <div class="preview-title">${t('미리보기')}</div>
          <div class="preview-legend" id="chart-legend"></div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" id="chart-map-clear">${t('차트 제거')}</button>
        <button class="btn btn-secondary" id="chart-map-cancel">${t('취소')}</button>
        <button class="btn btn-primary" id="chart-map-apply" disabled>${t('적용')}</button>
      </div>
    </div>`;
  }

  /**
   * 이벤트 바인딩
   */
  bindEvents() {
    const closeBtn = document.getElementById('chart-map-close');
    const cancelBtn = document.getElementById('chart-map-cancel');
    const applyBtn = document.getElementById('chart-map-apply');
    const clearBtn = document.getElementById('chart-map-clear');
    const layerSelect = document.getElementById('chart-layer');
    const chartTypeSelect = document.getElementById('chart-type');
    const minSizeInput = document.getElementById('chart-min-size');
    const maxSizeInput = document.getElementById('chart-max-size');

    closeBtn.addEventListener('click', () => this.close());
    cancelBtn.addEventListener('click', () => this.close());

    layerSelect.addEventListener('change', () => {
      this.selectedLayerId = layerSelect.value || null;
      this.selectedFields = [];
      this.updateFieldList();
    });

    chartTypeSelect.addEventListener('change', () => {
      this.updateFieldLabel();
      this.updateSelection();
    });

    minSizeInput.addEventListener('input', (e) => {
      document.getElementById('min-size-value').textContent = e.target.value;
    });

    maxSizeInput.addEventListener('input', (e) => {
      document.getElementById('max-size-value').textContent = e.target.value;
    });

    applyBtn.addEventListener('click', () => this.apply());
    clearBtn.addEventListener('click', () => this.clearCharts());
  }

  /**
   * 필드 선택 레이블 업데이트
   */
  updateFieldLabel() {
    const chartType = document.getElementById('chart-type').value;
    const labelEl = document.getElementById('field-select-label');
    // 지표 1개도 그릴 수 있다 — 파이는 원 크기로, 100% 막대는 최댓값 대비 채움으로.
    if (chartType === 'pie') {
      labelEl.textContent = t('표시할 필드 (1개 이상 — 1개면 원 크기로 표현)');
    } else if (chartType === '100bar') {
      labelEl.textContent = t('표시할 필드 (1개 이상 — 1개면 최댓값 대비 채움)');
    } else {
      labelEl.textContent = t('표시할 필드 (1개 이상 선택)');
    }
  }

  /**
   * 필드 목록 업데이트
   */
  updateFieldList() {
    const fieldListEl = document.getElementById('chart-field-list');
    const sizeFieldSelect = document.getElementById('chart-size-field');
    const fields = this.selectedLayerId ? chartMapTool.getNumericFields(this.selectedLayerId) : [];
    const colors = chartMapTool.getColors();

    // 필드 체크박스 목록 — 색은 피커로 직접 지정 가능(기본 팔레트로 초기화)
    this.fieldColors = new Map();
    let fieldHTML = '';
    fields.forEach((field, i) => {
      const color = colors[i % colors.length];
      this.fieldColors.set(field, color);
      fieldHTML += `
        <label class="field-checkbox">
          <input type="checkbox" value="${field}">
          <input type="color" class="field-color" data-field="${field}" value="${color}" title="${t('필드 색 지정')}">
          ${field}
        </label>`;
    });
    fieldListEl.innerHTML = fieldHTML ||
      (this.selectedLayerId
        ? '<div class="no-fields">' + t('숫자 필드가 없습니다') + '</div>'
        : '<div class="no-fields">' + t('먼저 레이어를 선택하세요') + '</div>');

    // 색 피커 이벤트 — 클릭이 체크박스 토글로 번지지 않게 차단
    fieldListEl.querySelectorAll('input.field-color').forEach(picker => {
      picker.addEventListener('click', (e) => e.stopPropagation());
      picker.addEventListener('input', (e) => {
        this.fieldColors.set(e.target.dataset.field, e.target.value);
        this.updateLegend();
      });
    });

    // 크기 필드 옵션
    let sizeOptions = '<option value="">' + t('고정 크기') + '</option>';
    fields.forEach(field => {
      sizeOptions += `<option value="${field}">${field}</option>`;
    });
    sizeFieldSelect.innerHTML = sizeOptions;

    // 체크박스 이벤트
    fieldListEl.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      cb.addEventListener('change', () => this.updateSelection());
    });

    this.updateSelection();
  }

  /**
   * 선택 상태 업데이트
   */
  updateSelection() {
    const checkboxes = document.querySelectorAll('#chart-field-list input:checked');
    this.selectedFields = Array.from(checkboxes).map(cb => cb.value);

    const applyBtn = document.getElementById('chart-map-apply');
    applyBtn.disabled = this.selectedFields.length < 1;

    this.updateLegend();
  }

  /**
   * 범례 업데이트
   */
  updateLegend() {
    const legendEl = document.getElementById('chart-legend');
    const colors = chartMapTool.getColors();

    if (this.selectedFields.length === 0) {
      legendEl.innerHTML = '<div class="no-selection">' + t('필드를 선택하세요') + '</div>';
      return;
    }

    let html = '';
    this.selectedFields.forEach((field, i) => {
      const color = this.fieldColors.get(field) || colors[i % colors.length];
      html += `<div class="legend-item">
        <span class="legend-color" style="background:${color}"></span>
        <span class="legend-label">${field}</span>
      </div>`;
    });

    legendEl.innerHTML = html;
  }

  /**
   * 도형표현도 적용
   */
  apply() {
    const chartType = document.getElementById('chart-type').value;
    const sizeField = document.getElementById('chart-size-field').value;
    const minSize = parseInt(document.getElementById('chart-min-size').value);
    const maxSize = parseInt(document.getElementById('chart-max-size').value);

    if (this.selectedFields.length < 1) {
      showAlert(t('최소 1개 이상의 필드를 선택해주세요.'));
      return;
    }

    const applyBtn = document.getElementById('chart-map-apply');
    applyBtn.disabled = true;
    applyBtn.textContent = t('적용 중...');

    try {
      const defaultColors = chartMapTool.getColors();
      const result = chartMapTool.createChartMap(this.selectedLayerId, {
        chartType,
        fields: this.selectedFields,
        sizeField: sizeField || null,
        minSize,
        maxSize,
        // 필드별 지정 색(fields와 같은 순서) + 수치 라벨 표시 여부
        colors: this.selectedFields.map((f, i) => this.fieldColors.get(f) || defaultColors[i % defaultColors.length]),
        showValues: document.getElementById('chart-show-values').checked
      });

      showAlert(t('도형표현도 생성 완료!\n차트 수: {n}', { n: result.chartCount }));
      this.close();
    } catch (error) {
      showAlert(t('도형표현도 생성 실패: {msg}', { msg: error.message }));
      applyBtn.disabled = false;
      applyBtn.textContent = t('적용');
    }
  }

  /**
   * 차트 제거
   */
  clearCharts() {
    if (!this.selectedLayerId) {
      showAlert(t('먼저 레이어를 선택해주세요.'));
      return;
    }

    const removed = chartMapTool.removeChartMap(this.selectedLayerId);
    showAlert(removed > 0
      ? t('이 레이어로 만든 도형표현도 {n}개를 제거했습니다.', { n: removed })
      : t('이 레이어로 만든 도형표현도가 없습니다.'));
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

export const chartMapPanel = new ChartMapPanel();
