/**
 * CoordinateImportPanel - 좌표 데이터를 포인트 레이어로 변환하는 패널
 */

import proj4 from 'proj4';
import { tableLoader } from '../../loaders/TableLoader.js';
import { coordinateSystem } from '../../core/CoordinateSystem.js';
import { detectCrs } from '../../core/CrsDetector.js';
import { showAlert } from '../../utils/dialogs.js';
import { t } from '../../i18n/index.js';

class CoordinateImportPanel {
  constructor() {
    this.modal = null;
    // 사용자가 좌표계 드롭다운을 손으로 바꾼 적이 있으면 자동 추측(suggestCrs)이
    // 그 선택을 덮어쓰면 안 된다. render()에서 모달을 새로 그릴 때마다 되돌린다.
    this.crsTouchedByUser = false;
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
    this.crsTouchedByUser = false;

    this.modal = document.createElement('div');
    this.modal.className = 'modal-overlay coord-import-modal active';
    this.modal.innerHTML = this.getModalHTML();
    document.body.appendChild(this.modal);

    this.bindEvents();
  }

  /**
   * 모달 HTML 생성
   */
  getModalHTML() {
    return '<div class="modal-content coord-import-content">' +
      '<div class="modal-header">' +
        '<h3>' + t('좌표 데이터 가져오기') + '</h3>' +
        '<button class="modal-close" id="coord-import-close">&times;</button>' +
      '</div>' +
      '<div class="modal-body">' +
        '<div class="form-group">' +
          '<label>' + t('파일 선택') + '</label>' +
          '<div class="file-upload-area" id="coord-file-area">' +
            '<input type="file" id="coord-file-input" accept=".csv,.txt,.xlsx,.xls" style="display:none">' +
            '<div class="upload-placeholder" id="coord-upload-placeholder">' +
              '<span class="upload-icon">📄</span>' +
              '<span>' + t('CSV 또는 Excel 파일을 선택하세요') + '</span>' +
            '</div>' +
            '<div class="upload-success" id="coord-upload-success" style="display:none">' +
              '<span class="success-icon">✓</span>' +
              '<span id="coord-filename"></span>' +
              '<span id="coord-row-count"></span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div id="coord-settings" style="display:none">' +
          '<div class="form-group">' +
            '<label for="coord-lat-column">' + t('위도(Y) 컬럼') + '</label>' +
            '<select id="coord-lat-column"><option value="">' + t('컬럼 선택') + '</option></select>' +
          '</div>' +
          '<div class="form-group">' +
            '<label for="coord-lon-column">' + t('경도(X) 컬럼') + '</label>' +
            '<select id="coord-lon-column"><option value="">' + t('컬럼 선택') + '</option></select>' +
          '</div>' +
          '<div class="form-group">' +
            '<label for="coord-crs">' + t('좌표계') + '</label>' +
            '<select id="coord-crs">' + this.crsOptions() + '</select>' +
          '</div>' +
          '<div class="form-group">' +
            '<label for="coord-layer-name">' + t('레이어 이름') + '</label>' +
            '<input type="text" id="coord-layer-name" placeholder="' + t('레이어 이름') + '">' +
          '</div>' +
          '<div class="coord-preview" id="coord-preview">' +
            '<div class="preview-title">' + t('미리보기') + '</div>' +
            '<div class="preview-info">' +
              '<span>' + t('유효 좌표: {n}개', { n: '<strong id="valid-count">0</strong>' }) + '</span>' +
              '<span>' + t('잘못된 좌표: {n}개', { n: '<strong id="invalid-count">0</strong>' }) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="modal-footer">' +
        '<button class="btn btn-secondary" id="coord-import-cancel">' + t('취소') + '</button>' +
        '<button class="btn btn-primary" id="coord-import-apply" disabled>' + t('레이어 생성') + '</button>' +
      '</div>' +
    '</div>';
  }

  /** 좌표계 select의 현재 값. 안 골랐으면 위경도가 기본이다 (createPointLayer 기본값과 같다) */
  selectedCrs() {
    return document.getElementById('coord-crs').value || 'EPSG:4326';
  }

  /**
   * 이 (lon, lat) 쌍이 sourceCrs에서 EPSG:3857로 실제 변환되는지 본다.
   *
   * TableLoader.createPointLayer가 행을 유효로 치는 기준과 같아야 한다 — 여기서
   * "숫자니까 유효"라고 세고 정작 만들 때 투영이 발산해 버려지면, 미리보기 숫자와
   * 생성 후 skippedCount 알림이 어긋나 사용자가 혼란스럽다.
   */
  canProject(crs, lon, lat) {
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) return false;
    if (crs === 'EPSG:4326') return true;
    try {
      const [x, y] = proj4(crs, 'EPSG:3857', [lon, lat]);
      return Number.isFinite(x) && Number.isFinite(y);
    } catch (error) {
      return false;
    }
  }

  /** 좌표계 드롭다운 항목 */
  crsOptions() {
    return coordinateSystem.getAvailableCRS().map((crs) =>
      '<option value="' + crs.code + '">' + crs.name + ' (' + crs.code + ')</option>'
    ).join('');
  }

  /**
   * 고른 컬럼의 값으로 좌표계를 추측해 드롭다운 기본값을 맞춘다.
   *
   * 사용자가 좌표계를 손으로 바꾼 적이 있으면 아무것도 하지 않는다 — 5186과
   * 5181처럼 좌표만으로는 갈리지 않아 detectCrs가 ambiguous로 내놓는 짝은
   * 사용자가 고쳐 주는 것이 정상 경로이고, 그 뒤 컬럼을 다시 만졌다고 해서
   * 자동 추측이 그 선택을 조용히 되돌리면 안 된다.
   * 손댄 적이 없을 때는 확신이 없으면(unknown) 마찬가지로 손대지 않는다.
   */
  suggestCrs() {
    if (this.crsTouchedByUser) return;

    const latCol = document.getElementById('coord-lat-column').value;
    const lonCol = document.getElementById('coord-lon-column').value;
    if (!latCol || !lonCol || !tableLoader.data) return;

    const sampleCoords = [];
    for (const row of tableLoader.data.slice(0, 20)) {
      const x = parseFloat(row[lonCol]);
      const y = parseFloat(row[latCol]);
      if (Number.isFinite(x) && Number.isFinite(y)) sampleCoords.push([x, y]);
    }

    const detection = detectCrs({ sampleCoords });
    if (detection.confidence === 'unknown') return;
    document.getElementById('coord-crs').value = detection.crs;
  }

  /**
   * 이벤트 바인딩
   */
  bindEvents() {
    const closeBtn = document.getElementById('coord-import-close');
    const cancelBtn = document.getElementById('coord-import-cancel');
    const applyBtn = document.getElementById('coord-import-apply');
    const fileInput = document.getElementById('coord-file-input');
    const fileArea = document.getElementById('coord-file-area');
    const latSelect = document.getElementById('coord-lat-column');
    const lonSelect = document.getElementById('coord-lon-column');
    const crsSelect = document.getElementById('coord-crs');

    closeBtn.addEventListener('click', () => this.close());
    cancelBtn.addEventListener('click', () => this.close());

    // 파일 선택
    fileArea.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) this.handleFile(file);
    });

    // 드래그 앤 드롭
    fileArea.addEventListener('dragover', (e) => {
      e.preventDefault();
      fileArea.classList.add('dragover');
    });

    fileArea.addEventListener('dragleave', () => {
      fileArea.classList.remove('dragover');
    });

    fileArea.addEventListener('drop', (e) => {
      e.preventDefault();
      fileArea.classList.remove('dragover');
      const file = e.dataTransfer.files[0];
      if (file) this.handleFile(file);
    });

    // 컬럼 선택 변경 시 미리보기 업데이트 + 좌표계 추측
    latSelect.addEventListener('change', () => {
      this.suggestCrs();
      this.updatePreview();
    });
    lonSelect.addEventListener('change', () => {
      this.suggestCrs();
      this.updatePreview();
    });

    // 좌표계를 바꾸면 유효 행 기준이 달라지므로 미리보기를 다시 센다.
    // 사용자가 직접 바꿨다는 것도 표시해 둔다 — suggestCrs가 이 선택을 덮지 않게.
    crsSelect.addEventListener('change', () => {
      this.crsTouchedByUser = true;
      this.updatePreview();
    });

    // 레이어 생성
    applyBtn.addEventListener('click', () => this.createLayer());
  }

  /**
   * 파일 처리
   */
  async handleFile(file) {
    try {
      await tableLoader.loadFile(file);

      // UI 업데이트
      document.getElementById('coord-upload-placeholder').style.display = 'none';
      document.getElementById('coord-upload-success').style.display = 'flex';
      document.getElementById('coord-filename').textContent = file.name;
      document.getElementById('coord-row-count').textContent = `(${t('{n}행', { n: tableLoader.data.length })})`;

      // 설정 영역 표시
      document.getElementById('coord-settings').style.display = 'block';

      // 컬럼 옵션 업데이트
      this.updateColumnOptions();

      // 좌표 컬럼 자동 감지
      const detected = tableLoader.detectCoordinateColumns();
      if (detected.latColumn) {
        document.getElementById('coord-lat-column').value = detected.latColumn;
      }
      if (detected.lonColumn) {
        document.getElementById('coord-lon-column').value = detected.lonColumn;
      }

      // 레이어 이름 기본값
      document.getElementById('coord-layer-name').value = tableLoader.fileName;

      // 미리보기 업데이트
      this.updatePreview();

    } catch (error) {
      showAlert(t('파일 로드 실패: {msg}', { msg: error.message }));
    }
  }

  /**
   * 컬럼 옵션 업데이트
   */
  updateColumnOptions() {
    const numericCols = tableLoader.getNumericColumns();
    const allCols = tableLoader.headers;

    const latSelect = document.getElementById('coord-lat-column');
    const lonSelect = document.getElementById('coord-lon-column');

    // 숫자형 컬럼 우선 표시
    let options = '<option value="">' + t('컬럼 선택') + '</option>';

    if (numericCols.length > 0) {
      options += '<optgroup label="' + t('숫자형 컬럼') + '">';
      numericCols.forEach(col => {
        options += `<option value="${col}">${col}</option>`;
      });
      options += '</optgroup>';
    }

    // 모든 컬럼도 표시
    options += '<optgroup label="' + t('모든 컬럼') + '">';
    allCols.forEach(col => {
      if (!numericCols.includes(col)) {
        options += `<option value="${col}">${col}</option>`;
      }
    });
    options += '</optgroup>';

    latSelect.innerHTML = options;
    lonSelect.innerHTML = options;
  }

  /**
   * 미리보기 업데이트
   */
  updatePreview() {
    const latCol = document.getElementById('coord-lat-column').value;
    const lonCol = document.getElementById('coord-lon-column').value;
    const applyBtn = document.getElementById('coord-import-apply');

    if (!latCol || !lonCol || !tableLoader.data) {
      document.getElementById('valid-count').textContent = '0';
      document.getElementById('invalid-count').textContent = '0';
      applyBtn.disabled = true;
      return;
    }

    // 위경도 범위 검사는 위경도를 골랐을 때만 뜻이 있다. TM 좌표(수십만 m)에
    // 이 검사를 그대로 걸면 전 행이 "잘못된 좌표"로 잡혀 레이어 생성 버튼이
    // 계속 잠긴다. 그 외 좌표계는 canProject로 실제 변환까지 시도한다 —
    // createPointLayer가 행을 세는 기준과 여기가 어긋나면, 미리보기에서 유효로
    // 세어진 행이 정작 만들 때 조용히 버려지는 일이 생긴다.
    const sourceCrs = this.selectedCrs();
    const isLonLat = sourceCrs === 'EPSG:4326';

    let validCount = 0;
    let invalidCount = 0;

    for (const row of tableLoader.data) {
      const lat = parseFloat(row[latCol]);
      const lon = parseFloat(row[lonCol]);
      const valid = isLonLat
        ? (Number.isFinite(lat) && Number.isFinite(lon) &&
           lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180)
        : this.canProject(sourceCrs, lon, lat);

      if (valid) {
        validCount++;
      } else {
        invalidCount++;
      }
    }

    document.getElementById('valid-count').textContent = validCount;
    document.getElementById('invalid-count').textContent = invalidCount;
    applyBtn.disabled = validCount === 0;
  }

  /**
   * 레이어 생성
   */
  createLayer() {
    const latCol = document.getElementById('coord-lat-column').value;
    const lonCol = document.getElementById('coord-lon-column').value;
    const layerName = document.getElementById('coord-layer-name').value.trim();
    const sourceCrs = this.selectedCrs();

    if (!latCol || !lonCol) {
      showAlert(t('위도와 경도 컬럼을 선택해주세요.'));
      return;
    }

    const applyBtn = document.getElementById('coord-import-apply');
    applyBtn.disabled = true;
    applyBtn.textContent = t('생성 중...');

    try {
      const result = tableLoader.createPointLayer(latCol, lonCol, layerName, sourceCrs);

      showAlert(t('레이어 생성 완료!\n- 레이어: {name}\n- 포인트 수: {n}\n- 제외된 행: {skip}', { name: result.layerName, n: result.featureCount, skip: result.skippedCount }));

      tableLoader.clear();
      this.close();
    } catch (error) {
      showAlert(t('레이어 생성 실패: {msg}', { msg: error.message }));
      applyBtn.disabled = false;
      applyBtn.textContent = t('레이어 생성');
    }
  }

  /**
   * 모달 닫기
   */
  close() {
    if (this.modal) {
      this.modal.remove();
      this.modal = null;
    }
    tableLoader.clear();
  }
}

export const coordinateImportPanel = new CoordinateImportPanel();
