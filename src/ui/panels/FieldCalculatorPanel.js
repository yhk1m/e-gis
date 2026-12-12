/**
 * FieldCalculatorPanel - 필드 계산기 UI 패널
 */

import { fieldCalculatorTool } from '../../tools/FieldCalculatorTool.js';
import { layerManager } from '../../core/LayerManager.js';
import {
  buildLayerOptions, resolveInitialLayerValue, resolveMultiLayerIds, commonFields, MULTI_LAYER_VALUE
} from '../../utils/layerSelect.js';
import { showAlert } from '../../utils/dialogs.js';
import { runForEachLayer, reportBatch } from '../../utils/layerBatch.js';
import { t } from '../../i18n/index.js';

class FieldCalculatorPanel {
  constructor() {
    this.modal = null;
    this.currentLayerId = null;
    this.multiIds = [];
  }

  /**
   * 필드 계산기 패널 열기
   */
  show(layerId = null) {
    const layers = fieldCalculatorTool.getCompatibleLayers();
    if (layers.length === 0) {
      showAlert(t('필드를 계산할 수 있는 레이어가 없습니다.\n(피처가 있는 벡터 레이어가 필요합니다)'));
      return;
    }

    // 선택 중인 레이어가 필드 계산을 지원하면 미리 골라 준다.
    // 여러 개를 골라 두었으면 「선택한 레이어 N개 모두」를 미리 고른다.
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

    const functions = fieldCalculatorTool.getFunctions();
    const geoFunctions = fieldCalculatorTool.getGeoFunctions();

    this.modal = document.createElement('div');
    this.modal.className = 'field-calc-modal';
    this.modal.innerHTML = this.getModalHTML(layers, functions, geoFunctions);
    document.body.appendChild(this.modal);

    this.bindEvents();
    this.updateFieldWidgets();
  }

  /**
   * 모달 HTML 생성
   */
  getModalHTML(layers, functions, geoFunctions) {
    const layerOptions = buildLayerOptions(layers, { selectedId: this.currentLayerId, multiIds: this.multiIds });

    const funcButtons = functions.map(f =>
      '<button class="func-btn" data-func="' + f.name + '" title="' + f.desc + '">' + f.name.split('(')[0] + '</button>'
    ).join('');

    const geoButtons = geoFunctions.map(f =>
      '<button class="geo-btn" data-func="' + f.name + '" title="' + f.desc + '">' + f.name + '</button>'
    ).join('');

    return '<div class="field-calc-content">' +
      '<div class="field-calc-header">' +
        '<h3>' + t('필드 계산기') + '</h3>' +
        '<button class="field-calc-close" id="field-calc-close">&times;</button>' +
      '</div>' +
      '<div class="field-calc-body">' +
        '<div class="field-calc-row">' +
          '<div class="field-calc-col">' +
            '<label for="field-calc-layer">' + t('레이어') + '</label>' +
            '<select id="field-calc-layer">' + layerOptions + '</select>' +
          '</div>' +
        '</div>' +
        '<div class="field-calc-row">' +
          '<div class="field-calc-col">' +
            '<label>' + t('결과 필드명') + '</label>' +
            '<input type="text" id="field-calc-name" placeholder="' + t('새 필드명 입력') + '">' +
          '</div>' +
          '<div class="field-calc-col">' +
            '<label>' +
              '<input type="checkbox" id="field-calc-update"> ' + t('기존 필드 업데이트') +
            '</label>' +
            '<select id="field-calc-existing" disabled></select>' +
          '</div>' +
        '</div>' +
        '<div class="field-calc-section">' +
          '<label>' + t('계산 표현식') + '</label>' +
          '<textarea id="field-calc-expr" rows="3" placeholder="' + t('예: [population] / [area] * 1000') + '"></textarea>' +
        '</div>' +
        '<div class="field-calc-helpers">' +
          '<div class="helper-section">' +
            '<label>' + t('필드') + '</label>' +
            '<div class="helper-buttons" id="field-calc-field-buttons"></div>' +
          '</div>' +
          '<div class="helper-section">' +
            '<label>' + t('지오메트리') + ' <small>' + t('(면적 ㎡ · ㎢ / 길이·둘레 m)') + '</small></label>' +
            '<div class="helper-buttons">' + geoButtons + '</div>' +
          '</div>' +
          '<div class="helper-section">' +
            '<label>' + t('함수') + '</label>' +
            '<div class="helper-buttons">' + funcButtons + '</div>' +
          '</div>' +
          '<div class="helper-section">' +
            '<label>' + t('연산자') + '</label>' +
            '<div class="helper-buttons">' +
              '<button class="op-btn" data-op="+">+</button>' +
              '<button class="op-btn" data-op="-">-</button>' +
              '<button class="op-btn" data-op="*">×</button>' +
              '<button class="op-btn" data-op="/">÷</button>' +
              '<button class="op-btn" data-op="(">(</button>' +
              '<button class="op-btn" data-op=")">)</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="field-calc-footer">' +
        '<button class="btn btn-secondary" id="field-calc-cancel">' + t('취소') + '</button>' +
        '<button class="btn btn-primary" id="field-calc-apply">' + t('계산 실행') + '</button>' +
      '</div>' +
    '</div>';
  }

  /**
   * 이벤트 바인딩
   */
  bindEvents() {
    const layerSelect = document.getElementById('field-calc-layer');
    const closeBtn = document.getElementById('field-calc-close');
    const cancelBtn = document.getElementById('field-calc-cancel');
    const applyBtn = document.getElementById('field-calc-apply');
    const updateCheckbox = document.getElementById('field-calc-update');
    const existingSelect = document.getElementById('field-calc-existing');
    const nameInput = document.getElementById('field-calc-name');
    const exprTextarea = document.getElementById('field-calc-expr');

    closeBtn.addEventListener('click', () => this.close());
    cancelBtn.addEventListener('click', () => this.close());

    layerSelect.addEventListener('change', () => {
      this.currentLayerId = layerSelect.value || null;
      this.updateFieldWidgets();
    });

    // 기존 필드 업데이트 체크박스
    updateCheckbox.addEventListener('change', (e) => {
      existingSelect.disabled = !e.target.checked;
      nameInput.disabled = e.target.checked;
      if (e.target.checked && existingSelect.value) {
        nameInput.value = existingSelect.value;
      }
    });

    existingSelect.addEventListener('change', (e) => {
      if (updateCheckbox.checked) {
        nameInput.value = e.target.value;
      }
    });

    // 지오메트리 함수 버튼 클릭
    this.modal.querySelectorAll('.geo-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.insertAtCursor(exprTextarea, btn.dataset.func);
      });
    });

    // 함수 버튼 클릭
    this.modal.querySelectorAll('.func-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.insertAtCursor(exprTextarea, btn.dataset.func);
      });
    });

    // 연산자 버튼 클릭
    this.modal.querySelectorAll('.op-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.insertAtCursor(exprTextarea, ' ' + btn.dataset.op + ' ');
      });
    });

    // 계산 실행
    applyBtn.addEventListener('click', () => this.calculate());
  }

  /**
   * 선택된 레이어의 필드로 필드 버튼과 '기존 필드' 목록을 다시 채운다.
   * 레이어가 안 골라졌으면 안내 문구만 둔다.
   */
  updateFieldWidgets() {
    const buttonsEl = document.getElementById('field-calc-field-buttons');
    const existingSelect = document.getElementById('field-calc-existing');
    if (!buttonsEl || !existingSelect) return;

    // 여러 레이어면 모든 레이어에 있는 필드만 보여 준다
    let fields = [];
    if (this.currentLayerId === MULTI_LAYER_VALUE) {
      fields = commonFields(this.multiIds.map(id => fieldCalculatorTool.getLayerFields(id)));
    } else if (this.currentLayerId) {
      fields = fieldCalculatorTool.getLayerFields(this.currentLayerId);
    }

    if (!this.currentLayerId) {
      buttonsEl.innerHTML = '<span class="no-fields">' + t('먼저 레이어를 선택하세요') + '</span>';
    } else {
      buttonsEl.innerHTML = fields.map(f =>
        '<button class="field-btn" data-field="' + f + '">[' + f + ']</button>'
      ).join('') || (this.currentLayerId === MULTI_LAYER_VALUE
        ? '<span class="no-fields">' + t('모든 레이어에 있는 필드 없음') + '</span>'
        : '<span class="no-fields">' + t('필드 없음') + '</span>');
    }

    // 필드 버튼은 레이어가 바뀔 때마다 새로 만들어지므로 여기서 다시 묶는다.
    const exprTextarea = document.getElementById('field-calc-expr');
    buttonsEl.querySelectorAll('.field-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.insertAtCursor(exprTextarea, '[' + btn.dataset.field + ']');
      });
    });

    existingSelect.innerHTML = '<option value="">' + t('필드 선택...') + '</option>' +
      fields.map(f => '<option value="' + f + '">' + f + '</option>').join('');
  }

  /**
   * 커서 위치에 텍스트 삽입
   */
  insertAtCursor(textarea, text) {
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const value = textarea.value;

    textarea.value = value.substring(0, start) + text + value.substring(end);
    textarea.selectionStart = textarea.selectionEnd = start + text.length;
    textarea.focus();
  }

  /**
   * 계산 실행
   */
  calculate() {
    if (!this.currentLayerId) {
      showAlert(t('먼저 레이어를 선택해주세요.'));
      return;
    }

    const fieldName = document.getElementById('field-calc-name').value.trim();
    const expression = document.getElementById('field-calc-expr').value.trim();
    const updateExisting = document.getElementById('field-calc-update').checked;

    if (!fieldName) {
      showAlert(t('결과 필드명을 입력해주세요.'));
      return;
    }

    if (!expression) {
      showAlert(t('계산 표현식을 입력해주세요.'));
      return;
    }

    if (this.currentLayerId === MULTI_LAYER_VALUE) {
      this.calculateMany(fieldName, expression, !updateExisting);
      return;
    }

    try {
      const result = fieldCalculatorTool.calculate(
        this.currentLayerId,
        fieldName,
        expression,
        !updateExisting
      );

      showAlert(t('계산 완료!\n성공: {ok}개\n실패: {fail}개', { ok: result.success, fail: result.error }));

      if (result.success > 0) {
        this.close();
      }
    } catch (error) {
      showAlert(t('계산 오류: {msg}', { msg: error.message }));
    }
  }

  /**
   * 「선택한 레이어 N개 모두」: 레이어마다 같은 식을 계산해 같은 이름의 필드를 넣는다.
   * 한 피처도 계산하지 못한 레이어는 실패로 센다.
   */
  async calculateMany(fieldName, expression, isNewField) {
    const ids = this.multiIds.slice();
    this.close();
    const result = await runForEachLayer(ids, id => {
      const r = fieldCalculatorTool.calculate(id, fieldName, expression, isNewField);
      if (r.success === 0) throw new Error(t('피처 {n}개 모두 계산하지 못했습니다.', { n: r.total }));
      return r;
    }, { getName: id => (layerManager.getLayer(id) || {}).name });
    await reportBatch(result, t('필드 계산'));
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

export const fieldCalculatorPanel = new FieldCalculatorPanel();
