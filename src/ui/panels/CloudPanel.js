/**
 * CloudPanel - 로그인/회원가입 패널
 * (클라우드 저장 기능 제거됨)
 */

import { supabaseManager } from '../../core/SupabaseManager.js';
import { eventBus } from '../../utils/EventBus.js';
import { privacyPolicyPanel } from './PrivacyPolicyPanel.js';
import { consentManager } from '../../core/ConsentManager.js';
import { showAlert } from '../../utils/dialogs.js';
import { t as tr } from '../../i18n/index.js';

class CloudPanel {
  constructor() {
    this.modal = null;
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

    this.modal = document.createElement('div');
    this.modal.className = 'modal-overlay cloud-modal active';

    // Supabase 미설정 시: 설정 화면 표시
    if (!supabaseManager.isSupabaseConfigured()) {
      this.modal.innerHTML = this.getConfigHTML();
    } else if (!supabaseManager.isLoggedIn()) {
      this.modal.innerHTML = this.getLoginHTML();
    } else {
      // 이미 로그인 되어있으면 모달 닫기
      this.close();
      return;
    }

    document.body.appendChild(this.modal);
    this.bindEvents();
  }

  /**
   * Supabase 설정 HTML
   */
  getConfigHTML() {
    return `
      <div class="modal-content cloud-content">
        <div class="modal-header">
          <h3>${tr('로그인 설정')}</h3>
          <button class="modal-close" id="cloud-close">&times;</button>
        </div>
        <div class="modal-body">
          <div class="cloud-info">
            <p>${tr('로그인 기능을 사용하려면 Supabase 설정이 필요합니다.')}</p>
            <ol>
              <li>${tr('{link}에서 무료 프로젝트 생성', { link: '<a href="https://supabase.com" target="_blank">supabase.com</a>' })}</li>
              <li>${tr('Project URL과 anon key를 아래에 입력')}</li>
            </ol>
          </div>
          <div class="form-group">
            <label for="supabase-url">Project URL</label>
            <input type="text" id="supabase-url" placeholder="https://xxxxx.supabase.co">
          </div>
          <div class="form-group">
            <label for="supabase-key">Anon Key</label>
            <input type="password" id="supabase-key" placeholder="eyJhbGciOiJIUzI1NiIs...">
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" id="cloud-cancel">${tr('취소')}</button>
          <button class="btn btn-primary" id="cloud-configure">${tr('설정 저장')}</button>
        </div>
      </div>
    `;
  }

  /**
   * 로그인 HTML
   */
  getLoginHTML() {
    return `
      <div class="modal-content cloud-content">
        <div class="modal-header">
          <h3>${tr('로그인')}</h3>
          <button class="modal-close" id="cloud-close">&times;</button>
        </div>
        <div class="modal-body">
          <div class="cloud-tabs">
            <button class="cloud-tab active" data-tab="login">${tr('로그인')}</button>
            <button class="cloud-tab" data-tab="signup">${tr('회원가입')}</button>
          </div>
          <div class="cloud-tab-content" id="login-tab">
            <div class="form-group">
              <label for="login-email">${tr('이메일')}</label>
              <input type="email" id="login-email" placeholder="email@example.com">
            </div>
            <div class="form-group">
              <label for="login-password">${tr('비밀번호')}</label>
              <input type="password" id="login-password" placeholder="${tr('비밀번호')}">
            </div>
            <button class="btn btn-primary btn-full" id="login-btn">${tr('로그인')}</button>
          </div>
          <div class="cloud-tab-content" id="signup-tab" style="display:none;">
            <div class="form-group">
              <label for="signup-email">${tr('이메일')}</label>
              <input type="email" id="signup-email" placeholder="email@example.com">
            </div>
            <div class="form-group">
              <label for="signup-password">${tr('비밀번호')}</label>
              <input type="password" id="signup-password" placeholder="${tr('비밀번호 (6자 이상)')}">
            </div>
            <div class="form-group">
              <label for="signup-password-confirm">${tr('비밀번호 확인')}</label>
              <input type="password" id="signup-password-confirm" placeholder="${tr('비밀번호 확인')}">
            </div>

            <!-- 개인정보 수집·이용 동의 -->
            <div class="privacy-consent-section">
              <div class="privacy-consent-box">
                <div class="privacy-consent-header">
                  <span class="privacy-required-badge">${tr('필수')}</span>
                  <span>${tr('개인정보 수집·이용 동의')}</span>
                </div>
                <div class="privacy-consent-summary">
                  <div class="privacy-consent-item">
                    <span class="consent-label">${tr('수집 항목')}</span>
                    <span class="consent-value">${tr('이메일 주소')}</span>
                  </div>
                  <div class="privacy-consent-item">
                    <span class="consent-label">${tr('수집 목적')}</span>
                    <span class="consent-value">${tr('회원 식별, 클라우드 저장 서비스 제공')}</span>
                  </div>
                  <div class="privacy-consent-item">
                    <span class="consent-label">${tr('보유 기간')}</span>
                    <span class="consent-value">${tr('회원 탈퇴 시까지')}</span>
                  </div>
                </div>
                <button type="button" class="btn btn-link privacy-full-link" id="show-privacy-full">
                  ${tr('개인정보처리방침 전문 보기')}
                </button>
              </div>
              <label class="privacy-consent-checkbox">
                <input type="checkbox" id="privacy-consent-check">
                <span>${tr('개인정보 수집·이용에 동의합니다')} <em>${tr('(필수)')}</em></span>
              </label>
            </div>

            <!-- 만 14세 미만 아동은 법정대리인 동의가 있어야 가입할 수 있다 (개인정보 보호법 제22조의2) -->
            <div class="privacy-consent-section age-gate-section">
              <div class="privacy-consent-box">
                <div class="privacy-consent-header">
                  <span class="privacy-required-badge">${tr('필수')}</span>
                  <span>${tr('나이 확인')}</span>
                </div>
                <label class="privacy-consent-checkbox">
                  <input type="checkbox" id="age-14-check">
                  <span>${tr('만 14세 이상입니다')} <em>${tr('(필수)')}</em></span>
                </label>
                <label class="privacy-consent-checkbox">
                  <input type="checkbox" id="guardian-consent-check">
                  <span>${tr('만 14세 미만이며, 법정대리인(보호자)의 동의를 받았습니다')}</span>
                </label>
                <p class="privacy-consent-note">
                  ${tr('만 14세 미만 학생은 학기 초 가정통신문(개인정보 수집·이용 동의서)으로 법정대리인 동의를 받은 뒤 가입해야 합니다. 담당 교사가 동의 여부를 확인합니다.')}
                </p>
              </div>
            </div>

            <button class="btn btn-primary btn-full" id="signup-btn">${tr('회원가입')}</button>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * 이벤트 바인딩
   */
  bindEvents() {
    // 닫기 버튼
    const closeBtn = document.getElementById('cloud-close');
    const cancelBtn = document.getElementById('cloud-cancel');

    if (closeBtn) closeBtn.addEventListener('click', () => this.close());
    if (cancelBtn) cancelBtn.addEventListener('click', () => this.close());

    // Supabase 설정
    const configBtn = document.getElementById('cloud-configure');
    if (configBtn) {
      configBtn.addEventListener('click', () => this.saveConfig());
    }

    // 탭 전환
    const tabs = this.modal.querySelectorAll('.cloud-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => this.switchTab(tab.dataset.tab));
    });

    // 로그인
    const loginBtn = document.getElementById('login-btn');
    if (loginBtn) {
      loginBtn.addEventListener('click', () => this.handleLogin());
    }

    // 회원가입
    const signupBtn = document.getElementById('signup-btn');
    if (signupBtn) {
      signupBtn.addEventListener('click', () => this.handleSignup());
    }

    // 개인정보처리방침 전문 보기
    const showPrivacyBtn = document.getElementById('show-privacy-full');
    if (showPrivacyBtn) {
      showPrivacyBtn.addEventListener('click', () => privacyPolicyPanel.show());
    }

    // Enter 키로 로그인/회원가입
    const loginPassword = document.getElementById('login-password');
    if (loginPassword) {
      loginPassword.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') this.handleLogin();
      });
    }

    const signupPasswordConfirm = document.getElementById('signup-password-confirm');
    if (signupPasswordConfirm) {
      signupPasswordConfirm.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') this.handleSignup();
      });
    }
  }

  /**
   * 탭 전환
   */
  switchTab(tabName) {
    this.modal.querySelectorAll('.cloud-tab').forEach(t => t.classList.remove('active'));
    this.modal.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    this.modal.querySelectorAll('.cloud-tab-content').forEach(c => c.style.display = 'none');
    const tabContent = document.getElementById(`${tabName}-tab`);
    if (tabContent) {
      tabContent.style.display = 'block';
    }
  }

  /**
   * Supabase 설정 저장
   */
  saveConfig() {
    const url = document.getElementById('supabase-url').value.trim();
    const key = document.getElementById('supabase-key').value.trim();

    if (!url || !key) {
      showAlert(tr('URL과 Key를 모두 입력해주세요.'));
      return;
    }

    supabaseManager.configure(url, key);
    this.render(); // 로그인 화면으로 전환
  }

  /**
   * 로그인 처리
   */
  async handleLogin() {
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    if (!email || !password) {
      showAlert(tr('이메일과 비밀번호를 입력해주세요.'));
      return;
    }

    try {
      await supabaseManager.signIn(email, password);
      eventBus.emit('auth:login');
      this.close();
    } catch (error) {
      showAlert(tr('로그인 실패: {msg}', { msg: error.message }));
    }
  }

  /**
   * 회원가입 처리
   */
  async handleSignup() {
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value;
    const passwordConfirm = document.getElementById('signup-password-confirm').value;
    const privacyConsent = document.getElementById('privacy-consent-check')?.checked;

    if (!email || !password) {
      showAlert(tr('이메일과 비밀번호를 입력해주세요.'));
      return;
    }

    if (password.length < 6) {
      showAlert(tr('비밀번호는 6자 이상이어야 합니다.'));
      return;
    }

    if (password !== passwordConfirm) {
      showAlert(tr('비밀번호가 일치하지 않습니다.'));
      return;
    }

    // 개인정보 동의 확인
    if (!privacyConsent) {
      showAlert(tr('개인정보 수집·이용에 동의해주세요.'));
      return;
    }

    // 만 14세 확인 — 둘 중 하나는 반드시 체크되어야 하고, 둘 다는 성립하지 않는다
    const isOver14 = document.getElementById('age-14-check')?.checked;
    const hasGuardianConsent = document.getElementById('guardian-consent-check')?.checked;

    if (!isOver14 && !hasGuardianConsent) {
      showAlert(tr('나이 확인이 필요합니다.\n만 14세 이상이거나, 만 14세 미만이면 법정대리인 동의를 받았는지 선택해주세요.'));
      return;
    }

    if (isOver14 && hasGuardianConsent) {
      showAlert(tr('만 14세 이상과 만 14세 미만 중 하나만 선택해주세요.'));
      return;
    }

    try {
      // 동의 정보와 함께 회원가입
      const consentData = consentManager.createConsentData({ isOver14, hasGuardianConsent });
      await supabaseManager.signUpWithConsent(email, password, consentData);
      showAlert(tr('회원가입 완료! 로그인해주세요.'));
      this.switchTab('login');
    } catch (error) {
      showAlert(tr('회원가입 실패: {msg}', { msg: error.message }));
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
  }
}

export const cloudPanel = new CloudPanel();
