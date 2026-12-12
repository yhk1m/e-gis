/**
 * AppLayout - 전체 앱 레이아웃 구조 생성
 */

import { createLangList } from './langMenu.js';
import { LANGUAGES, FAMILIES } from '../../i18n/languages.js';
import { getLang, setLang, t as tr } from '../../i18n/index.js';

// SVG를 Base64 데이터 URI로 인코딩하여 파일 서빙 문제 해결
const faviconSvg = `data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiPz4KPHN2ZyBpZD0iX+ugiOydtOyWtF8yIiBkYXRhLW5hbWU9IuugiOydtOyWtCAyIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1OTIgNTkyIj4KICA8ZGVmcz4KICAgIDxzdHlsZT4KICAgICAgLmNscy0xLCAuY2xzLTIgewogICAgICAgIGZpbGw6ICNlNjAwMTI7CiAgICAgIH0KCiAgICAgIC5jbHMtMywgLmNscy00IHsKICAgICAgICBmaWxsOiAjZmZmOwogICAgICB9CgogICAgICAuY2xzLTUgewogICAgICAgIGZpbGw6ICM0Y2FmNTA7CiAgICAgIH0KCiAgICAgIC5jbHMtNSwgLmNscy02LCAuY2xzLTIsIC5jbHMtNCwgLmNscy03IHsKICAgICAgICBzdHJva2UtbWl0ZXJsaW1pdDogMTA7CiAgICAgIH0KCiAgICAgIC5jbHMtNSwgLmNscy0yLCAuY2xzLTQsIC5jbHMtNyB7CiAgICAgICAgc3Ryb2tlOiAjZmZmOwogICAgICAgIHN0cm9rZS13aWR0aDogODBweDsKICAgICAgfQoKICAgICAgLmNscy02IHsKICAgICAgICBzdHJva2U6ICM4NDg3ODQ7CiAgICAgICAgc3Ryb2tlLXdpZHRoOiA1cHg7CiAgICAgIH0KCiAgICAgIC5jbHMtNiwgLmNscy03IHsKICAgICAgICBmaWxsOiBub25lOwogICAgICAgIHN0cm9rZS1saW5lY2FwOiByb3VuZDsKICAgICAgfQoKICAgICAgLmNscy04IHsKICAgICAgICBmaWxsOiAjMDZjOwogICAgICB9CiAgICA8L3N0eWxlPgogIDwvZGVmcz4KICA8ZyBpZD0iX+ugiOydtOyWtF8xLTIiIGRhdGEtbmFtZT0i66CI7J207Ja0IDEiPgogICAgPGc+CiAgICAgIDxwYXRoIGNsYXNzPSJjbHMtNSIgZD0iTTU1MiwyOTZjMCwxNDEuMzgtMTE0LjYyLDI1Ni0yNTYsMjU2UzQwLDQzNy4zOSw0MCwyOTYsMTU0LjYyLDQwLDI5Niw0MGM0LjM1LDAsMTAuMTYtLjAzLDE3LjM5LjU4LDk5LjU2LDguNDEsMjM4LjYxLDEwMy4wMSwyMzguNjEsMjU1LjQyWiIvPgogICAgICA8cGF0aCBjbGFzcz0iY2xzLTciIGQ9Ik03OS40MSwxNjQuODZjMTMuNzIsMzAuNjMsNTEuOTgsMTAzLjUsMTMzLjIsMTUxLjksMTQ3LjMzLDg3LjgsMzExLjYxLDMxLjMyLDMyOS44NSwyNC43MyIvPgogICAgICA8cGF0aCBjbGFzcz0iY2xzLTciIGQ9Ik0xODUuMDYsNjYuNjNjMTEuMywyOS45NCw0Mi43NywxMDEuNTcsMTA0Ljk0LDE0Ni4wMywxMTIuNzgsODAuNjUsMjMzLjAzLDE2LjM5LDI0Ni4zNyw4LjkzIi8+CiAgICAgIDxwYXRoIGNsYXNzPSJjbHMtNyIgZD0iTTQyLjM0LDMwMy4yNmMxNC4wOCwzMi4yOCw1NC41NiwxMDcuNDUsMTMyLDE1NS4zOSwxNDAuNDgsODYuOTcsMjkwLjI2LDE3LjY3LDMwNi44OCw5LjYzIi8+CiAgICAgIDxwYXRoIGNsYXNzPSJjbHMtNyIgZD0iTTMxNS43OCw0Ni4xOGMtMjUuODQsNy41My0xMjQuMzIsMzkuNC0xODguMDksMTM3LjMzLTc0LjQyLDExNC4yOC00Mi42OCwyNDAuMjctMzcuMTYsMjYwLjYyIi8+CiAgICAgIDxwYXRoIGNsYXNzPSJjbHMtNyIgZD0iTTMyNi41MSw0Ni4xOGMxOS43NCwzMC45NCw4My40MSwxMzkuMDEsNjguOTMsMjg2LjAxLTEwLjU5LDEwNy41Mi01OS42NCwxODMuNzctODMuMTEsMjE2LjM1Ii8+CiAgICAgIDxwYXRoIGNsYXNzPSJjbHMtNyIgZD0iTTMyNi41MSw0Ni4xOGM4LjA4LDMuNjgsMTcxLjY4LDgxLjQyLDE4Mi4yLDI0My42NSw5LjIxLDE0MS45NC0xMDYuNDIsMjMwLjYzLTExOS42MywyNDAuNDIiLz4KICAgICAgPHBhdGggY2xhc3M9ImNscy03IiBkPSJNMzIwLjM3LDQ0LjM5Yy0yOS4yMSwyMy41NS04Mi4zNyw3OC45Ny0xMTcuOTQsMTQ1Ljc5LTQ2LjM2LDg3LjA4LTUwLjI3LDE2Ni42Ny01MC41NSwxOTYuMDgtLjQ3LDQ5LjAzLDEzLjkyLDEwNC4yMywyMS40NSwxMzEuMzkiLz4KICAgICAgPHBhdGggY2xhc3M9ImNscy03IiBkPSJNMzIxLjkxLDQ0LjY0Yy02LjAyLDgxLjE5LTE4LjA2LDE5My4wMy0zNS4yMywyODcuOTktMTMuMzEsNzMuNTYtMzAuNTgsMTQ4LjIzLTQ3LjQ5LDIxMS40Ii8+CiAgICAgIDxwYXRoIGNsYXNzPSJjbHMtNCIgZD0iTTMwOC41MywzMjMuNDhjLTIzLjE0LDAtNDMuNzEtMS4xMS02MS43LTMuMzctMTgtMi4yNC0zMy4xMS01LjYyLTQ1LjMxLTEwLjEyLDAsMTUuNDIsMi4yNCwyOS40LDYuNzUsNDEuOTQsNC40OSwxMi41MywxMS41NywyMi45OSwyMS4yMSwzMS4zMyw5LjY0LDkuNjQsMjAuNTYsMTYuMzksMzIuNzgsMjAuMjQsMTIuMiwzLjg2LDI2LjAzLDUuNzgsNDEuNDUsNS43OCwxMC45MiwwLDIzLjI5LS44LDM3LjEyLTIuNDEsMTMuODEtMS42LDI4Ljc2LTQuOTcsNDQuODMtMTAuMTIsOC45OS0yLjU2LDE2LjIyLTIuNTYsMjEuNjksMCw1LjQ1LDIuNTgsOS40Nyw3LjQsMTIuMDUsMTQuNDYsMS45Myw5LjAxLjYzLDE2LjM5LTMuODYsMjIuMTctNC41LDUuNzgtMTEuNTcsMTAuMjktMjEuMjEsMTMuNS0xMy41LDUuMTUtMjcuODEsOC42OC00Mi45LDEwLjYtMTUuMTEsMS45My0zMS4wMSwyLjg5LTQ3LjcyLDIuODktMjUuMDYsMC00Ny4yNC0zLjM3LTY2LjUyLTEwLjEycy0zNS4zNS0xNy41LTQ4LjItMzIuMjljLTE0LjE0LTEzLjUtMjQuNTgtMjkuNzItMzEuMzMtNDguNjgtNi43NS0xOC45NS0xMC4xMi00MC4wMS0xMC4xMi02My4xNCwwLTI1LjA2LDMuNjktNDguMDQsMTEuMDktNjguOTMsNy4zOC0yMC44OCwxOC44LTM5LjY4LDM0LjIyLTU2LjQsMTQuMTMtMTUuNDIsMzIuMjktMjcuNDgsNTQuNDctMzYuMTUsMjIuMTctOC42OCw0OC4wNC0xMy4wMSw3Ny42LTEzLjAxLDE3LjM1LDAsMzMuMDksMi43NCw0Ny4yNCw4LjE5LDE0LjEzLDUuNDcsMjYuOTksMTIuMzgsMzguNTYsMjAuNzMsMTAuMjcsOS42NCwxOC40NywyMC4wOSwyNC41OCwzMS4zMyw2LjEsMTEuMjUsOS4xNiwyMi45OSw5LjE2LDM1LjE5LDAsMTYuMDctMy4wNiwzMC4wNS05LjE2LDQxLjk0LTYuMTIsMTEuOS0xNC45NCwyMS42OS0yNi41MSwyOS40LTExLjU3LDguMzYtMjUuNzEsMTQuNjMtNDIuNDIsMTguOC0xNi43Miw0LjE5LTM2LDYuMjctNTcuODQsNi4yN1pNMjA4LjI3LDI1OC44OWMxMi44NSw1LjE1LDI4LjQ0LDguODQsNDYuNzYsMTEuMDksMTguMzIsMi4yNiwzOC43MSwzLjM3LDYxLjIyLDMuMzcsMTEuNTcsMCwyMS44NC0uNjMsMzAuODUtMS45Myw4Ljk5LTEuMjgsMTcuMDItMy44NiwyNC4xLTcuNzEsNi40Mi0yLjU2LDExLjI0LTYuOSwxNC40Ni0xMy4wMSwzLjIxLTYuMSw0LjgyLTEzLjk4LDQuODItMjMuNjIsMC00LjQ5LTEuMy05LjMxLTMuODYtMTQuNDYtMi41OC01LjE0LTYuMTItMTAuMjctMTAuNi0xNS40Mi01Ljc4LTQuNDktMTIuODYtOC4wMy0yMS4yMS0xMC42LTguMzYtMi41Ni0xOC4zMi0zLjg2LTI5Ljg5LTMuODYtMjAuNTgsMC0zOC40MSwyLjg5LTUzLjUsOC42OC0xNS4xMSw1Ljc4LTI3LjgxLDE0LjE0LTM4LjA4LDI1LjA2LTUuNzgsNi40My0xMC45NCwxMy4xOC0xNS40MiwyMC4yNC00LjUsNy4wOC03LjcxLDE0LjQ2LTkuNjQsMjIuMTdaIi8+CiAgICAgIDxnPgogICAgICAgIDxwYXRoIGNsYXNzPSJjbHMtMiIgZD0iTTU1MiwxMTVjMC00MS40Mi0zMy41OC03NS03NS03NS0uMDMsMC0uMDUsMC0uMDgsMC0uMDMsMC0uMDUsMC0uMDgsMC00MS40MiwwLTc1LDMzLjU4LTc1LDc1czYwLjI5LDE3MS40Niw3NSwyMDEuMDhjLjAyLjA0LjA0LjA4LjA2LjEydi4wNnMuMDEtLjAyLjAyLS4wM2MwLC4wMS4wMS4wMi4wMi4wM3YtLjA2cy4wNC0uMDguMDYtLjEyYzE0LjcxLTI5LjYyLDc1LTE1OS42NSw3NS0yMDEuMDhaIi8+CiAgICAgICAgPGNpcmNsZSBjbGFzcz0iY2xzLTQiIGN4PSI0NzYuOTIiIGN5PSIxMTQuNDIiIHI9IjQ0LjUiLz4KICAgICAgPC9nPgogICAgICA8cGF0aCBjbGFzcz0iY2xzLTgiIGQ9Ik01NTIsMjk2YzAsMTQxLjM4LTExNC42MiwyNTYtMjU2LDI1NlM0MCw0MzcuMzksNDAsMjk2LDE1NC42Miw0MCwyOTYsNDBjNC4zNSwwLDEwLjE2LS4wMywxNy4zOS41OCw5OS41Niw4LjQxLDIzOC42MSwxMDMuMDEsMjM4LjYxLDI1NS40MloiLz4KICAgICAgPHBhdGggY2xhc3M9ImNscy02IiBkPSJNNzkuNDEsMTY0Ljg2YzEzLjcyLDMwLjYzLDUxLjk4LDEwMy41LDEzMy4yLDE1MS45LDE0Ny4zMyw4Ny44LDMxMS42MSwzMS4zMiwzMjkuODUsMjQuNzMiLz4KICAgICAgPHBhdGggY2xhc3M9ImNscy02IiBkPSJNMTg1LjA2LDY2LjYzYzExLjMsMjkuOTQsNDIuNzcsMTAxLjU3LDEwNC45NCwxNDYuMDMsMTEyLjc4LDgwLjY1LDIzMy4wMywxNi4zOSwyNDYuMzcsOC45MyIvPgogICAgICA8cGF0aCBjbGFzcz0iY2xzLTYiIGQ9Ik00Mi4zNCwzMDMuMjZjMTQuMDgsMzIuMjgsNTQuNTYsMTA3LjQ1LDEzMiwxNTUuMzksMTQwLjQ4LDg2Ljk3LDI5MC4yNiwxNy42NywzMDYuODgsOS42MyIvPgogICAgICA8cGF0aCBjbGFzcz0iY2xzLTYiIGQ9Ik0zMTUuNzgsNDYuMThjLTI1Ljg0LDcuNTMtMTI0LjMyLDM5LjQtMTg4LjA5LDEzNy4zMy03NC40MiwxMTQuMjgtNDIuNjgsMjQwLjI3LTM3LjE2LDI2MC42MiIvPgogICAgICA8cGF0aCBjbGFzcz0iY2xzLTYiIGQ9Ik0zMjYuNTEsNDYuMThjMTkuNzQsMzAuOTQsODMuNDEsMTM5LjAxLDY4LjkzLDI4Ni4wMS0xMC41OSwxMDcuNTItNTkuNjQsMTgzLjc3LTgzLjExLDIxNi4zNSIvPgogICAgICA8cGF0aCBjbGFzcz0iY2xzLTYiIGQ9Ik0zMjYuNTEsNDYuMThjOC4wOCwzLjY4LDE3MS42OCw4MS40MiwxODIuMiwyNDMuNjUsOS4yMSwxNDEuOTQtMTA2LjQyLDIzMC42My0xMTkuNjMsMjQwLjQyIi8+CiAgICAgIDxwYXRoIGNsYXNzPSJjbHMtNiIgZD0iTTMyMC4zNyw0NC4zOWMtMjkuMjEsMjMuNTUtODIuMzcsNzguOTctMTE3Ljk0LDE0NS43OS00Ni4zNiw4Ny4wOC01MC4yNywxNjYuNjctNTAuNTUsMTk2LjA4LS40Nyw0OS4wMywxMy45MiwxMDQuMjMsMjEuNDUsMTMxLjM5Ii8+CiAgICAgIDxwYXRoIGNsYXNzPSJjbHMtNiIgZD0iTTMyMS45MSw0NC42NGMtNi4wMiw4MS4xOS0xOC4wNiwxOTMuMDMtMzUuMjMsMjg3Ljk5LTEzLjMxLDczLjU2LTMwLjU4LDE0OC4yMy00Ny40OSwyMTEuNCIvPgogICAgICA8cGF0aCBjbGFzcz0iY2xzLTMiIGQ9Ik0zMDguNTMsMzIzLjQ4Yy0yMy4xNCwwLTQzLjcxLTEuMTEtNjEuNy0zLjM3LTE4LTIuMjQtMzMuMTEtNS42Mi00NS4zMS0xMC4xMiwwLDE1LjQyLDIuMjQsMjkuNCw2Ljc1LDQxLjk0LDQuNDksMTIuNTMsMTEuNTcsMjIuOTksMjEuMjEsMzEuMzMsOS42NCw5LjY0LDIwLjU2LDE2LjM5LDMyLjc4LDIwLjI0LDEyLjIsMy44NiwyNi4wMyw1Ljc4LDQxLjQ1LDUuNzgsMTAuOTIsMCwyMy4yOS0uOCwzNy4xMi0yLjQxLDEzLjgxLTEuNiwyOC43Ni00Ljk3LDQ0LjgzLTEwLjEyLDguOTktMi41NiwxNi4yMi0yLjU2LDIxLjY5LDAsNS40NSwyLjU4LDkuNDcsNy40LDEyLjA1LDE0LjQ2LDEuOTMsOS4wMS42MywxNi4zOS0zLjg2LDIyLjE3LTQuNSw1Ljc4LTExLjU3LDEwLjI5LTIxLjIxLDEzLjUtMTMuNSw1LjE1LTI3LjgxLDguNjgtNDIuOSwxMC42LTE1LjExLDEuOTMtMzEuMDEsMi44OS00Ny43MiwyLjg5LTI1LjA2LDAtNDcuMjQtMy4zNy02Ni41Mi0xMC4xMnMtMzUuMzUtMTcuNS00OC4yLTMyLjI5Yy0xNC4xNC0xMy41LTI0LjU4LTI5LjcyLTMxLjMzLTQ4LjY4LTYuNzUtMTguOTUtMTAuMTItNDAuMDEtMTAuMTItNjMuMTQsMC0yNS4wNiwzLjY5LTQ4LjA0LDExLjA5LTY4LjkzLDcuMzgtMjAuODgsMTguOC0zOS42OCwzNC4yMi01Ni40LDE0LjEzLTE1LjQyLDMyLjI5LTI3LjQ4LDU0LjQ3LTM2LjE1LDIyLjE3LTguNjgsNDguMDQtMTMuMDEsNzcuNi0xMy4wMSwxNy4zNSwwLDMzLjA5LDIuNzQsNDcuMjQsOC4xOSwxNC4xMyw1LjQ3LDI2Ljk5LDEyLjM4LDM4LjU2LDIwLjczLDEwLjI3LDkuNjQsMTguNDcsMjAuMDksMjQuNTgsMzEuMzMsNi4xLDExLjI1LDkuMTYsMjIuOTksOS4xNiwzNS4xOSwwLDE2LjA3LTMuMDYsMzAuMDUtOS4xNiw0MS45NC02LjEyLDExLjktMTQuOTQsMjEuNjktMjYuNTEsMjkuNC0xMS41Nyw4LjM2LTI1LjcxLDE0LjYzLTQyLjQyLDE4LjgtMTYuNzIsNC4xOS0zNiw2LjI3LTU3Ljg0LDYuMjdaTTIwOC4yNywyNTguODljMTIuODUsNS4xNSwyOC40NCw4Ljg0LDQ2Ljc2LDExLjA5LDE4LjMyLDIuMjYsMzguNzEsMy4zNyw2MS4yMiwzLjM3LDExLjU3LDAsMjEuODQtLjYzLDMwLjg1LTEuOTMsOC45OS0xLjI4LDE3LjAyLTMuODYsMjQuMS03LjcxLDYuNDItMi41NiwxMS4yNC02LjksMTQuNDYtMTMuMDEsMy4yMS02LjEsNC44Mi0xMy45OCw0LjgyLTIzLjYyLDAtNC40OS0xLjMtOS4zMS0zLjg2LTE0LjQ2LTIuNTgtNS4xNC02LjEyLTEwLjI3LTEwLjYtMTUuNDItNS43OC00LjQ5LTEyLjg2LTguMDMtMjEuMjEtMTAuNi04LjM2LTIuNTYtMTguMzItMy44Ni0yOS44OS0zLjg2LTIwLjU4LDAtMzguNDEsMi44OS01My41LDguNjgtMTUuMTEsNS43OC0yNy44MSwxNC4xNC0zOC4wOCwyNS4wNi01Ljc4LDYuNDMtMTAuOTQsMTMuMTgtMTUuNDIsMjAuMjQtNC41LDcuMDgtNy43MSwxNC40Ni05LjY0LDIyLjE3WiIvPgogICAgICA8cGF0aCBjbGFzcz0iY2xzLTEiIGQ9Ik01NTIsMTE1YzAtNDEuNDItMzMuNTgtNzUtNzUtNzUtLjAzLDAtLjA1LDAtLjA4LDAtLjAzLDAtLjA1LDAtLjA4LDAtNDEuNDIsMC03NSwzMy41OC03NSw3NXM2MC4yOSwxNzEuNDYsNzUsMjAxLjA4Yy4wMi4wNC4wNC4wOC4wNi4xMnYuMDZzLjAxLS4wMi4wMi0uMDNjMCwuMDEuMDEuMDIuMDIuMDN2LS4wNnMuMDQtLjA4LjA2LS4xMmMxNC43MS0yOS42Miw3NS0xNTkuNjUsNzUtMjAxLjA4WiIvPgogICAgICA8Y2lyY2xlIGNsYXNzPSJjbHMtMyIgY3g9IjQ3Ni45MiIgY3k9IjExNC40MiIgcj0iNDQuNSIvPgogICAgPC9nPgogIDwvZz4KPC9zdmc+`;

export class AppLayout {
  constructor(containerId = 'app') {
    this.container = document.getElementById(containerId);
  }

  /**
   * 레이아웃 HTML 생성 및 삽입
   */
  render() {
    this.container.innerHTML = `
      <!-- 메뉴바 -->
      <header id="menubar">
        <button class="mobile-only mobile-menu-btn" id="mobile-menu-btn" title="${tr('메뉴')}" aria-label="${tr('메뉴 열기')}" aria-expanded="false" aria-controls="mobile-drawer">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"></line><line x1="4" y1="12" x2="20" y2="12"></line><line x1="4" y1="17" x2="20" y2="17"></line></svg>
        </button>
        <div class="menu-left">
          <div class="lang-menu">
            <button type="button" class="lang-button" id="lang-button" aria-haspopup="true" aria-expanded="false" aria-controls="lang-pop" aria-label="Language">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18"/></svg>
              <span class="lang-button-name"></span>
              <svg class="lang-button-caret" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
            </button>
            <div class="lang-pop" id="lang-pop" hidden></div>
          </div>
        </div>
        <div class="menu-center">
          <div class="menu-items">
            <div class="menu-item dropdown" data-menu="project">
              <button class="menu-button" title="${tr('프로젝트')}"><span class="menu-btn-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg></span><span class="menu-btn-label">${tr('프로젝트')}</span></button>
              <div class="dropdown-menu" id="menu-project">
                <div class="dropdown-item" data-action="project-new">${tr('새 프로젝트')}</div>
                <div class="dropdown-divider"></div>
                <div class="dropdown-item" data-action="project-open">${tr('열기...')}</div>
                <div class="dropdown-item" data-action="project-save">${tr('저장')}</div>
                <div class="dropdown-divider"></div>
                <div class="dropdown-item submenu-label">${tr('최근 파일')}</div>
                <div class="recent-files-list" id="recent-files-list">
                  <div class="dropdown-item disabled">${tr('최근 파일 없음')}</div>
                </div>
                <div class="dropdown-divider"></div>
                <div class="dropdown-item" data-action="project-export">${tr('지도 내보내기')}</div>
              </div>
            </div>
            <div class="menu-item dropdown" data-menu="edit">
              <button class="menu-button" title="${tr('편집')}"><span class="menu-btn-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></span><span class="menu-btn-label">${tr('편집')}</span></button>
              <div class="dropdown-menu" id="menu-edit">
                <div class="dropdown-item" data-action="edit-merge">${tr('피처 합치기')}</div>
                <div class="dropdown-item" data-action="edit-split">${tr('피처 자르기')}</div>
                <div class="dropdown-divider"></div>
                <div class="dropdown-item" data-action="edit-delete">${tr('선택 피처 삭제')}</div>
                <div class="dropdown-item" data-action="edit-select-all">${tr('모두 선택')}</div>
                <div class="dropdown-item" data-action="edit-deselect">${tr('선택 해제')}</div>
              </div>
            </div>
            <div class="menu-item dropdown" data-menu="view">
              <button class="menu-button" title="${tr('보기')}"><span class="menu-btn-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></span><span class="menu-btn-label">${tr('보기')}</span></button>
              <div class="dropdown-menu" id="menu-view">
                <div class="dropdown-item" data-action="view-zoom-in">${tr('확대')}</div>
                <div class="dropdown-item" data-action="view-zoom-out">${tr('축소')}</div>
                <div class="dropdown-item" data-action="view-full-extent">${tr('전체 범위')}</div>
                <div class="dropdown-divider"></div>
                <div class="dropdown-item" data-action="view-zoom-layer">${tr('선택 레이어로 이동')}</div>
                <div class="dropdown-divider"></div>
                <div class="dropdown-item" data-action="view-toggle-panel">${tr('패널 표시/숨기기')}</div>
                <div class="dropdown-divider"></div>
                <div class="dropdown-item" data-action="view-bookmarks">${tr('북마크 관리')}</div>
              </div>
            </div>
            <div class="menu-item dropdown" data-menu="layer">
              <button class="menu-button" title="${tr('레이어')}"><span class="menu-btn-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/></svg></span><span class="menu-btn-label">${tr('레이어')}</span></button>
              <div class="dropdown-menu" id="menu-layer">
                <div class="dropdown-item" data-action="layer-from-coords">${tr('좌표 데이터 가져오기')}</div>
                <div class="dropdown-item" data-action="layer-remove">${tr('레이어 삭제')}</div>
                <div class="dropdown-item" data-action="layer-rename">${tr('이름 변경')}</div>
                <div class="dropdown-divider"></div>
                <div class="dropdown-item" data-action="layer-attribute-table">${tr('속성 테이블')}</div>
                <div class="dropdown-item" data-action="layer-table-join">${tr('테이블 결합')}</div>
                <div class="dropdown-item" data-action="layer-label">${tr('라벨 설정')}</div>
                <div class="dropdown-item" data-action="layer-field-calculator">${tr('필드 계산기')}</div>
                <div class="dropdown-divider"></div>
                <div class="dropdown-item" data-action="layer-merge">${tr('레이어 합치기')}</div>
                <div class="dropdown-item" data-action="layer-split">${tr('레이어 나누기')}</div>
                <div class="dropdown-divider"></div>
                <div class="dropdown-item" data-action="layer-export">${tr('레이어 내보내기')}</div>
                <div class="dropdown-divider"></div>
                <div class="dropdown-item" data-action="layer-clear-all">${tr('모든 레이어 삭제')}</div>
              </div>
            </div>
            <div class="menu-item dropdown" data-menu="measure">
              <button class="menu-button" title="${tr('측정')}"><span class="menu-btn-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.3 15.3 8.7 2.7a1 1 0 0 0-1.4 0L2.7 7.3a1 1 0 0 0 0 1.4l12.6 12.6a1 1 0 0 0 1.4 0l4.6-4.6a1 1 0 0 0 0-1.4z"/><path d="m7.5 10.5 2-2"/><path d="m10.5 13.5 2-2"/><path d="m13.5 16.5 2-2"/></svg></span><span class="menu-btn-label">${tr('측정')}</span></button>
              <div class="dropdown-menu" id="menu-measure">
                <div class="dropdown-item" data-action="analysis-measure-distance">${tr('거리 측정')}</div>
                <div class="dropdown-item" data-action="analysis-measure-area">${tr('면적 측정')}</div>
                <div class="dropdown-divider"></div>
                <div class="dropdown-item" data-action="analysis-clear-measures">${tr('측정 결과 지우기')}</div>
              </div>
            </div>
            <div class="menu-item dropdown" data-menu="vector-analysis">
              <button class="menu-button" title="${tr('벡터 분석')}"><span class="menu-btn-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="9" cy="18" r="2"/><path d="m7.8 6.7 8.4 1"/><path d="m16.8 9.6-6.6 7"/><path d="M6.6 7.9 8.4 16"/></svg></span><span class="menu-btn-label">${tr('벡터 분석')}</span></button>
              <div class="dropdown-menu" id="menu-vector-analysis">
                <div class="dropdown-item" data-action="analysis-grid">${tr('격자 만들기')}</div>
                <div class="dropdown-item" data-action="analysis-buffer">${tr('버퍼 분석')}</div>
                <div class="dropdown-item" data-action="analysis-voronoi">${tr('보로노이 다이어그램 (티센&nbsp;폴리곤)')}</div>
                <div class="dropdown-item" data-action="analysis-spatial-ops">${tr('공간 연산')}</div>
                <div class="dropdown-divider"></div>
                <div class="dropdown-item" data-action="analysis-isochrone">${tr('등시선 분석')}</div>
                <div class="dropdown-item" data-action="analysis-routing">${tr('최단경로 분석')}</div>
              </div>
            </div>
            <div class="menu-item dropdown" data-menu="raster-analysis">
              <button class="menu-button" title="${tr('래스터 분석')}"><span class="menu-btn-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 20 6-11 4 6 2-3 6 8z"/></svg></span><span class="menu-btn-label">${tr('래스터 분석')}</span></button>
              <div class="dropdown-menu" id="menu-raster-analysis">
                <div class="dropdown-item" data-action="analysis-terrain">${tr('해발고도 (지형음영)')}</div>
                <div class="dropdown-item" data-action="analysis-slope">${tr('경사도 (Slope)')}</div>
                <div class="dropdown-item" data-action="analysis-aspect">${tr('경사방향 (Aspect)')}</div>
                <div class="dropdown-divider"></div>
                <div class="dropdown-item" data-action="analysis-raster-filter">${tr('래스터 계산기 (값 필터)')}</div>
                <div class="dropdown-item" data-action="analysis-contour">${tr('등고선 생성')}</div>
                <div class="dropdown-divider"></div>
                <div class="dropdown-item" data-action="georeference">${tr('지리참조 (Georeferencing)')}</div>
              </div>
            </div>
            <div class="menu-item dropdown" data-menu="thematic-map">
              <button class="menu-button" title="${tr('주제도')}"><span class="menu-btn-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14"/><path d="M15 6v14"/></svg></span><span class="menu-btn-label">${tr('주제도')}</span></button>
              <div class="dropdown-menu" id="menu-thematic-map">
                <div class="dropdown-item" data-action="analysis-choropleth">${tr('단계구분도')}</div>
                <div class="dropdown-item" data-action="analysis-time-series" data-lab="time-series" hidden>${tr('시계열 단계구분도')}</div>
                <div class="dropdown-item" data-action="analysis-chart-map">${tr('도형표현도')}</div>
                <div class="dropdown-item" data-action="analysis-heatmap">${tr('히트맵')}</div>
                <div class="dropdown-item" data-action="analysis-cartogram">${tr('카토그램')}</div>
                <div class="dropdown-item" data-action="analysis-flow">${tr('흐름도')}</div>
              </div>
            </div>
            <div class="menu-item" data-menu="builtin-data">
              <button class="btn-community btn-community-primary" data-action="builtin-data" title="${tr('데이터 불러오기')}">
                <svg class="icon-folder-open" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="m6 14 1.45-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.55 6a2 2 0 0 1-1.94 1.5H4a2 2 0 0 1-2-2V5c0-1.1.9-2 2-2h3.93a2 2 0 0 1 1.66.9l.82 1.2a2 2 0 0 0 1.66.9H18a2 2 0 0 1 2 2v2"></path>
                </svg>
                <span class="btn-community-label">${tr('데이터 불러오기')}</span>
              </button>
            </div>
            <div class="menu-item dropdown" data-menu="about">
              <button class="btn-community" title="About e-GIS">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="16" x2="12" y2="12"></line>
                  <line x1="12" y1="8" x2="12.01" y2="8"></line>
                </svg>
                <span class="about-label">About e-GIS</span>
              </button>
              <div class="dropdown-menu" id="menu-about">
                <a href="/guide" class="dropdown-item dropdown-link" id="btn-guide" target="_blank" rel="noopener" title="${tr('e-GIS 사용 설명서')}">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
                  </svg>
                  GUIDE
                </a>
                <a href="https://cafe.naver.com/egiskr" class="dropdown-item dropdown-link" target="_blank" rel="noopener" title="${tr('e-GIS 커뮤니티')}">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                  </svg>
                  ${tr('커뮤니티')}
                </a>
                <a href="https://github.com/yhk1m/e-gis/releases/latest" class="dropdown-item dropdown-link" target="_blank" rel="noopener" title="${tr('e-GIStory(이지스토리) 데스크톱 앱 다운로드 — GitHub Releases')}">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="7 10 12 15 17 10"></polyline>
                    <line x1="12" y1="15" x2="12" y2="3"></line>
                  </svg>
                  e-GIStory
                </a>
                <a href="https://github.com/yhk1m/e-gis" class="dropdown-item dropdown-link" id="btn-github" target="_blank" rel="noopener" title="${tr('e-GIS 코드 저장소(GitHub)')}">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"></path>
                    <path d="M9 18c-4.51 2-5-2-7-2"></path>
                  </svg>
                  GitHub
                </a>
                <!-- 홈 화면에 추가 — 태블릿·휴대폰(터치)에서만 installPrompt.js 가 보인다 -->
                <button type="button" class="dropdown-item dropdown-link install-btn" id="install-app" title="${tr('홈 화면에 추가 — 앱처럼 꽉 찬 화면으로 열기')}" hidden>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>
                  <span class="install-label">${tr('홈 화면에 추가')}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        <div class="menu-right">
          <a href="/privacy" class="header-privacy-link" target="_blank" title="${tr('개인정보 처리방침')}">${tr('개인정보 처리방침')}</a>
          <button class="mobile-only mobile-header-btn" id="mobile-search-btn" title="${tr('장소 검색')}" aria-label="${tr('장소 검색')}" aria-expanded="false" aria-controls="mobile-search-row">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          </button>
          <button class="mobile-only mobile-header-btn" id="mobile-layers-btn" title="${tr('레이어 목록')}" aria-label="${tr('레이어 목록')}" aria-pressed="false">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>
            <span class="mobile-layers-count" id="mobile-layers-count" hidden>0</span>
          </button>
          <div class="header-auth" id="header-auth">
            <button class="btn btn-sm btn-primary" id="header-login-btn"><span class="auth-label-ko">${tr('로그인')}</span><span class="auth-label-en">Login</span></button>
          </div>
          <!-- 전체화면 — 지원하는 기기(iPad·Android·데스크톱)에서만 fullscreenToggle.js 가 보인다 -->
          <button id="fullscreen-toggle" class="theme-toggle fullscreen-toggle" title="${tr('전체화면')}" aria-label="${tr('전체화면')}" aria-pressed="false" hidden>
            <svg class="icon-fs-enter" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>
            </svg>
            <svg class="icon-fs-exit" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3"/>
            </svg>
          </button>
          <button id="theme-toggle" class="theme-toggle" title="${tr('테마 전환')}">
            <svg class="icon-sun" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="5"></circle>
              <line x1="12" y1="1" x2="12" y2="3"></line>
              <line x1="12" y1="21" x2="12" y2="23"></line>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
              <line x1="1" y1="12" x2="3" y2="12"></line>
              <line x1="21" y1="12" x2="23" y2="12"></line>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            </svg>
            <svg class="icon-moon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:none;">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
          </button>
          <!-- 도구 모음 접기/펴기 — 접으면 툴바 줄이 통째로 사라진다 -->
          <button class="toolbar-collapse-btn" id="toolbar-collapse" title="${tr('도구 모음 접기/펴기')}" aria-label="${tr('도구 모음 접기/펴기')}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="18 15 12 9 6 15"></polyline>
            </svg>
          </button>
        </div>
      </header>

      <!-- 휴대폰 검색 줄 — MobileShell 이 #toolbar-search 를 여기로 옮긴다 -->
      <div id="mobile-search-row" class="mobile-only mobile-search-row" hidden></div>

      <!-- 툴바 -->
      <div id="toolbar">
        <div class="toolbar-group" data-group="navigation">
          <button class="btn-icon" data-tool="zoom-in" data-label="${tr('확대')}" title="${tr('확대')}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              <line x1="11" y1="8" x2="11" y2="14"></line>
              <line x1="8" y1="11" x2="14" y2="11"></line>
            </svg>
          </button>
          <button class="btn-icon" data-tool="zoom-out" data-label="${tr('축소')}" title="${tr('축소')}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              <line x1="8" y1="11" x2="14" y2="11"></line>
            </svg>
          </button>
          <button class="btn-icon" data-tool="zoom-extent" data-label="${tr('전체 범위')}" title="${tr('전체 범위')}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
            </svg>
          </button>
        </div>

        <div class="toolbar-group" data-group="select" data-collapsible>
          <button class="btn-icon toolbar-group-head" data-tool="select" data-label="${tr('선택')}" title="${tr('선택 (드래그로 범위 선택) — 켜면 속성 보기·합치기·자르기가 펼쳐집니다')}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z"/>
            </svg>
          </button>
          <button class="btn-icon toolbar-sub" id="btn-feature-info" data-label="${tr('속성 보기')}" title="${tr('선택한 피처 속성 보기')}" style="display:none">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
              <circle cx="12" cy="12" r="9.6"></circle>
              <circle cx="12" cy="7" r="1.6" fill="currentColor" stroke="none"></circle>
              <line x1="12" y1="10.8" x2="12" y2="17.4" stroke-width="3.2"></line>
            </svg>
          </button>
          <button class="btn-icon selection-action" id="btn-clear-selection" data-label="${tr('선택 취소')}" title="${tr('선택 취소')}" style="display:none">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
          <button class="btn-icon selection-action btn-icon-danger" id="btn-delete-selection" data-label="${tr('선택 삭제')}" title="${tr('선택 피처 삭제')}" style="display:none">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
              <path d="M10 11v6M14 11v6"></path>
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
            </svg>
          </button>
          <button class="btn-icon toolbar-sub" id="btn-merge-features" data-label="${tr('합치기')}" title="${tr('피처 합치기 (선택한 피처들을 박음질하듯 하나로. 다른 레이어끼리 합치면 새 레이어가 생깁니다)')}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2" y="4" width="8.5" height="16" rx="1.5"/>
              <rect x="13.5" y="4" width="8.5" height="16" rx="1.5"/>
              <path d="M12 3.5 L10 7 L14 10.5 L10 14 L14 17.5 L12 20.5" fill="none"/>
            </svg>
          </button>
          <button class="btn-icon toolbar-sub" data-tool="edit-split" data-label="${tr('자르기')}" title="${tr('피처 자르기 (선을 그어 분할)')}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="6" cy="6" r="3"/>
              <circle cx="6" cy="18" r="3"/>
              <line x1="20" y1="4" x2="8.12" y2="15.88"/>
              <line x1="14.47" y1="14.48" x2="20" y2="20"/>
              <line x1="8.12" y1="8.12" x2="12" y2="12"/>
            </svg>
          </button>
        </div>

        <div class="toolbar-group" data-group="draw" data-collapsible>
          <!-- 묶음 머리: 꼭짓점 셋을 이은 도형 + 연필 = 점·선·면 그리기 -->
          <button class="btn-icon toolbar-group-head" data-group-toggle="draw" data-label="${tr('그리기')}"
                  title="${tr('그리기 — 점·선·면, 멀티 점·선·면')}" aria-expanded="false">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3.5 16.5 5 5l10.5-2"/>
              <circle cx="3.5" cy="16.5" r="1.9" fill="currentColor" stroke="none"/>
              <circle cx="5" cy="5" r="1.9" fill="currentColor" stroke="none"/>
              <circle cx="15.5" cy="3" r="1.9" fill="currentColor" stroke="none"/>
              <path d="M19.2 9.3a1.6 1.6 0 0 1 2.3 2.3l-7.3 7.3-3.2.9.9-3.2z"/>
              <path d="m17.6 10.9 2.3 2.3"/>
            </svg>
          </button>
          <button class="btn-icon toolbar-sub" data-tool="draw-point" data-label="${tr('점')}" title="${tr('점 그리기')}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="12" r="4"/>
            </svg>
          </button>
          <button class="btn-icon toolbar-sub" data-tool="draw-line" data-label="${tr('선')}" title="${tr('선 그리기')}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="5" y1="19" x2="19" y2="5"/>
              <circle cx="5" cy="19" r="2" fill="currentColor"/>
              <circle cx="19" cy="5" r="2" fill="currentColor"/>
            </svg>
          </button>
          <button class="btn-icon toolbar-sub" data-tool="draw-polygon" data-label="${tr('면')}" title="${tr('면 그리기')}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="12,2 22,8.5 22,15.5 12,22 2,15.5 2,8.5"/>
            </svg>
          </button>
          <button class="btn-icon toolbar-sub" data-tool="draw-multipoint" data-label="${tr('멀티포인트')}" title="${tr('멀티포인트 (다시 클릭하면 저장)')}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="6" cy="12" r="3"/>
              <circle cx="12" cy="6" r="3"/>
              <circle cx="18" cy="14" r="3"/>
            </svg>
          </button>
          <button class="btn-icon toolbar-sub" data-tool="draw-multiline" data-label="${tr('멀티라인')}" title="${tr('멀티라인 (다시 클릭하면 저장)')}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M2 8 L8 4 L14 10"/>
              <path d="M10 20 L16 14 L22 18"/>
            </svg>
          </button>
          <button class="btn-icon toolbar-sub" data-tool="draw-multipolygon" data-label="${tr('멀티폴리곤')}" title="${tr('멀티폴리곤 (다시 클릭하면 저장)')}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" opacity="0.5" stroke="currentColor" stroke-width="1">
              <rect x="2" y="2" width="9" height="9"/>
              <rect x="13" y="13" width="9" height="9"/>
            </svg>
          </button>
        </div>

        <div class="toolbar-group" data-group="measure" data-collapsible>
          <!-- 묶음 머리: 눈금 자 = 거리·면적 측정 -->
          <button class="btn-icon toolbar-group-head" data-group-toggle="measure" data-label="${tr('측정')}"
                  title="${tr('측정 — 거리·면적, 측정 지우기')}" aria-expanded="false">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M2.5 16.5 16.5 2.5l5 5-14 14z"/>
              <path d="m5 14 2 2M8 11l3 3M11 8l2 2M14 5l3 3"/>
            </svg>
          </button>
          <button class="btn-icon toolbar-sub" data-tool="measure-distance" data-label="${tr('거리')}" title="${tr('거리 측정')}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M2 12h20M2 12l4-4M2 12l4 4M22 12l-4-4M22 12l-4 4"/>
            </svg>
          </button>
          <button class="btn-icon toolbar-sub" data-tool="measure-area" data-label="${tr('면적')}" title="${tr('면적 측정')}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <path d="M3 9h18M9 3v18"/>
            </svg>
          </button>
          <button class="btn-icon toolbar-sub" data-tool="clear-measures" data-label="${tr('측정 지우기')}" title="${tr('측정 결과 지우기')}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>
              <path d="M10 11v5M14 11v5"/>
            </svg>
          </button>
        </div>

        <div class="toolbar-group" data-group="image">
          <button class="btn-icon" data-tool="upload-image" data-label="${tr('이미지')}" title="${tr('이미지 업로드 (PNG/JPG/SVG)')}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
          </button>
        </div>

        <div class="toolbar-group" data-group="geocoding">
          <button class="btn btn-tool-labeled btn-geocoding" id="geocoding-toggle" data-tool="geocoding"
                  title="${tr('주소를 좌표로 (Geocoding)')}" aria-label="Geocoding">
            <!-- 지도 위에 찍힌 핀 + 양옆 위·아래 화살표 (주소 ↔ 좌표) -->
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M2 22 6 17h12l4 5z"/>
              <path d="M12 19s-4.5-4.2-4.5-8.5a4.5 4.5 0 0 1 9 0c0 4.3-4.5 8.5-4.5 8.5z"/>
              <circle cx="12" cy="10.5" r="1.5"/>
              <path d="M3 13V4M1 6l2-2 2 2"/>
              <path d="M21 4v9M19 11l2 2 2-2"/>
            </svg>
            <span class="btn-tool-label">Geocoding</span>
          </button>
        </div>

        <div class="toolbar-group" data-group="view3d">
          <button class="btn btn-tool-labeled" id="view3d-toggle" data-tool="view3d"
                  title="${tr('3D로 보기')}" aria-pressed="false">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
              <path d="M12 2 22 7.5v9L12 22 2 16.5v-9L12 2z"/>
              <path d="M2 7.5 12 13l10-5.5M12 13v9"/>
            </svg>
            <span class="btn-tool-label">3D</span>
          </button>
        </div>

        <div class="toolbar-group" data-group="labs">
          <button class="btn btn-tool-labeled btn-labs" id="labs-toggle" data-tool="labs"
                  title="${tr('실험실 — 검증 중인 기능')}" aria-label="${tr('실험실')}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M9 3h6"/>
              <path d="M10 3v6.5L4.6 18.2A2 2 0 0 0 6.3 21h11.4a2 2 0 0 0 1.7-2.8L14 9.5V3"/>
              <path d="M7.5 15h9"/>
            </svg>
            <span class="btn-tool-label">${tr('실험실')}</span>
            <span class="labs-badge" hidden></span>
          </button>
          <!-- 실험 도구 토글(지구본·스와이프)은 뒤 단계에서 이 묶음에 hidden 으로 추가된다 -->
          <button class="btn btn-tool-labeled" id="globe-toggle" data-tool="globe"
                  title="${tr('지구본으로 보기')}" aria-pressed="false" hidden>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9"/>
              <path d="M3 12h18"/>
              <path d="M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"/>
            </svg>
            <span class="btn-tool-label">${tr('지구본')}</span>
          </button>
          <button class="btn btn-tool-labeled" id="swipe-toggle" data-tool="swipe" hidden
                  title="${tr('스와이프 비교 — 레이어나 배경지도 둘을 막대로 비교')}" aria-pressed="false">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="2"/>
              <line x1="12" y1="4" x2="12" y2="20"/>
              <polyline points="8 9 5 12 8 15"/>
              <polyline points="16 9 19 12 16 15"/>
            </svg>
            <span class="btn-tool-label">${tr('스와이프')}</span>
          </button>
        </div>

        <div class="toolbar-spacer"></div>

        <!-- 카피라이트 — 데스크톱은 글자 그대로, 태블릿은 ⓒ 버튼을 누르면 말풍선으로 (copyrightToggle.js) -->
        <div class="toolbar-copyright-wrap">
          <button type="button" class="btn-icon toolbar-copyright-btn" id="toolbar-copyright-btn"
                  aria-expanded="false" aria-controls="toolbar-copyright-text" title="${tr('저작권 정보')}" aria-label="${tr('저작권 정보')}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9.5"/>
              <path d="M15.41 9.17A4 4 0 1 0 15.41 14.83"/>
            </svg>
          </button>
          <span class="toolbar-copyright" id="toolbar-copyright-text" role="note">ⓒ 2025 양정고등학교 김용현T | bgnlkim@gmail.com</span>
        </div>

        <!-- 위치 검색 -->
        <div class="toolbar-search" id="toolbar-search">
          <div class="search-input-wrapper">
            <svg class="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input type="text" id="location-search-input" placeholder="${tr('장소 검색...')}" autocomplete="off">
            <button class="search-clear" id="search-clear" title="${tr('지우기')}" style="display:none;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
          <div class="search-results" id="search-results" style="display:none;"></div>
        </div>
      </div>

      <!-- 메인 컨테이너 -->
      <div id="main-container">
        <!-- 왼쪽 패널 (탭) -->
        <aside id="left-panel">
          <div class="panel-tabs">
            <button class="panel-tab active" data-tab="layers"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>${tr('레이어')}</button>
            <button class="panel-tab" data-tab="browser"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>${tr('브라우저')}</button>
          </div>
          <div id="tab-layers" class="tab-content active">
            <div class="panel-header"><label class="layer-select-all" title="${tr('전체 표시/숨김')}"><input type="checkbox" id="layer-select-all"></label><span class="panel-header-title">${tr('레이어 목록')}</span><div class="panel-header-actions"><button class="btn-icon btn-small" id="btn-add-layer" title="${tr('새 레이어 추가')}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg></button></div></div>
            <div class="panel-content"><ul id="layer-list" class="layer-list"></ul></div>
          </div>
          <div id="tab-browser" class="tab-content">
            <div class="panel-header"><span class="panel-header-title">${tr('파일 업로드')}</span></div>
            <div class="panel-content">
              <div class="file-drop-zone" id="file-drop-zone">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin-bottom:8px;opacity:0.6;"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                <p>${tr('파일·폴더를 드래그하거나<br>클릭하여 업로드')}</p>
                <p class="file-types">${tr('GeoJSON, Shapefile(ZIP/폴더), GPKG, DEM(TIF/IMG)')}</p>
              </div>
              <button type="button" class="btn btn-sm" id="btn-open-folder" style="width:100%;margin-top:8px;display:inline-flex;align-items:center;justify-content:center;gap:6px;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>${tr('Shapefile 폴더 열기')}</button>
              <p class="file-types" style="margin-top:6px;opacity:0.7;font-size:11px;">${tr('Shapefile은 폴더째 드래그하거나 ZIP으로 넣으면 속성(.dbf)까지 함께 불러옵니다.')}</p>
            </div>
          </div>
          <!-- 사이드바 맨 아래 패밀리 사이트 드롭다운 (https://bgnl.kr/family.js 가 그린다) -->
          <div class="panel-family" data-bgnl-family></div>
        </aside>

        <!-- 패널 리사이저 -->
        <div class="panel-resizer" id="panel-resizer"></div>

        <!-- 지도 컨테이너 -->
        <main id="map-container">
          <div id="map"></div>
          <button id="sidebar-toggle" class="sidebar-toggle" title="${tr('사이드바 접기/펴기')}" aria-label="${tr('사이드바 접기/펴기')}">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
          </button>
          <div id="view3d-controls" class="view3d-controls">
            <div id="view3d-panel" class="view3d-panel" hidden>
              <label class="view3d-row">
                ${tr('세로 과장')}
                <input type="range" id="view3d-exaggeration" min="1" max="10" step="0.5" value="2">
                <span class="view3d-num-wrap">
                  <input type="number" id="view3d-exaggeration-value" min="0.1" max="100" step="0.1" value="2"
                         aria-label="${tr('세로 과장 배율')}">${tr('배')}
                </span>
              </label>
              <label class="view3d-row">
                ${tr('지형')}
                <select id="view3d-terrain"></select>
              </label>
              <label class="view3d-row">
                ${tr('배경지도')}
                <select id="view3d-basemap"></select>
              </label>
              <label class="view3d-row view3d-check">
                <input type="checkbox" id="view3d-hide-pivot">
                ${tr('중심점 숨기기')}
              </label>
              <p class="view3d-hint">
                <span class="view3d-hint-line">${tr('표면에 무엇을 올릴지는 레이어 목록에서 켜고 끄면 됩니다.')}</span>
                <span class="view3d-hint-line">${tr('더블클릭한 곳이 회전 중심(빨간 점)이 됩니다.')}</span>
              </p>
              <div class="view3d-actions">
                <button id="view3d-save" class="btn btn-primary view3d-save">${tr('PNG로 저장')}</button>
              </div>
            </div>
            <div id="view3d-compass" class="view3d-compass" hidden aria-label="${tr('방위')}">
              <svg viewBox="0 0 36 36" width="36" height="36">
                <circle cx="18" cy="18" r="16" class="view3d-compass-face"/>
                <g id="view3d-compass-needle">
                  <text x="18" y="11" class="view3d-compass-label">N</text>
                  <polygon points="18,13 14.5,22 18,19.5 21.5,22" class="view3d-compass-north"/>
                  <polygon points="18,28 14.5,19 18,21.5 21.5,19" class="view3d-compass-south"/>
                </g>
              </svg>
            </div>
          </div>
          <div id="globe-controls" class="globe-controls" hidden>
            <div class="globe-panel" role="group" aria-label="${tr('지구본')}">
              <label class="globe-row">
                ${tr('투영법')}
                <select id="globe-projection" aria-label="${tr('투영법')}"></select>
              </label>
              <label class="globe-row globe-check">
                <input type="checkbox" id="globe-graticule" checked>
                ${tr('경위선')}
              </label>
              <label class="globe-row globe-check">
                <input type="checkbox" id="globe-land" checked>
                ${tr('배경 육지')}
              </label>
              <p id="globe-skipped" class="globe-hint" hidden></p>
              <p id="globe-land-error" class="globe-hint globe-hint-warn" hidden>${tr('배경 육지를 불러오지 못했습니다.')}</p>
              <p class="globe-hint">
                <span class="globe-hint-line">${tr('끌어서 돌리고, 휠이나 두 손가락으로 확대합니다.')}</span>
                <span class="globe-hint-line">${tr('더블클릭하면 처음 자세로 돌아갑니다.')}</span>
              </p>
              <div class="globe-actions">
                <button id="globe-save" class="btn btn-primary globe-save" type="button">${tr('PNG로 저장')}</button>
                <button id="globe-close" class="btn globe-close" type="button">${tr('닫기')}</button>
              </div>
            </div>
          </div>
          <div id="swipe-controls" class="swipe-controls" hidden>
            <div class="swipe-panel" role="group" aria-label="${tr('스와이프 비교')}">
              <label class="swipe-row">
                ${tr('비교 대상')}
                <select id="swipe-target" aria-label="${tr('비교 대상')}"></select>
              </label>
              <label class="swipe-row">
                ${tr('방향')}
                <select id="swipe-orientation" aria-label="${tr('막대 방향')}">
                  <option value="vertical">${tr('세로 막대')}</option>
                  <option value="horizontal">${tr('가로 막대')}</option>
                </select>
              </label>
              <p class="swipe-hint">
                <span class="swipe-hint-line">${tr('막대 왼쪽(위)에만 비교 대상이 보입니다.')}</span>
                <span class="swipe-hint-line">${tr('막대를 끌어 옮기세요.')}</span>
              </p>
              <div class="swipe-actions">
                <button id="swipe-close" class="btn btn-sm swipe-close" type="button">${tr('닫기')}</button>
              </div>
            </div>
          </div>
          <div id="swipe-divider" class="swipe-divider" hidden role="separator" aria-orientation="vertical" aria-label="${tr('스와이프 막대')}">
            <div class="swipe-handle">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="9 6 4 12 9 18"/>
                <polyline points="15 6 20 12 15 18"/>
              </svg>
            </div>
          </div>
        </main>
      </div>

      <!-- 상태표시줄 -->
      <footer id="statusbar">
        <div class="statusbar-item coordinates" id="status-coords">
          <span class="coord-label">${tr('좌표:')}</span>
          <span class="coord-value">---, ---</span>
        </div>
        <div class="statusbar-item scale" id="status-scale">
          <span class="scale-label">1:</span>
          <input type="text" class="scale-input" id="scale-input" value="---" title="${tr('축척 입력 (Enter로 적용)')}">
        </div>
        <div class="statusbar-item crs" id="status-crs" title="${tr('좌표계 변경')}">
          <span class="crs-value">EPSG:4326</span>
        </div>
        <div class="statusbar-spacer"></div>
        <div class="statusbar-item visitor-counter" title="${tr('조회수')}">
          <span class="visitor-label">Today</span>
          <span class="visitor-value" id="visitor-today">-</span>
          <span class="visitor-sep">|</span>
          <span class="visitor-label">Total</span>
          <span class="visitor-value" id="visitor-total">-</span>
        </div>
        <div class="statusbar-item">
          <span id="status-message">${tr('준비')}</span>
        </div>
      </footer>

      <!-- 휴대폰 서랍 — MobileShell 이 #toolbar 와 .menu-center 를 여기로 옮긴다 -->
      <div id="mobile-drawer" class="mobile-drawer" hidden>
        <div class="mobile-drawer-scrim" data-drawer-close></div>
        <aside class="mobile-drawer-sheet" role="dialog" aria-modal="true" aria-label="${tr('메뉴')}">
          <div class="mobile-drawer-head">
            <span class="mobile-drawer-title">e-GIS</span>
            <button class="btn-icon mobile-drawer-close" data-drawer-close title="${tr('닫기')}" aria-label="${tr('메뉴 닫기')}">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>
          <div class="drawer-lang" id="drawer-lang"></div>
          <div class="mobile-drawer-body">
            <h3 class="mobile-drawer-heading">${tr('도구')}</h3>
            <div class="mobile-drawer-tools" id="mobile-drawer-tools"></div>
            <h3 class="mobile-drawer-heading">${tr('메뉴')}</h3>
            <div class="mobile-drawer-menus" id="mobile-drawer-menus"></div>
          </div>
        </aside>
      </div>
    `;

    this.addStyles();
    this.initResizer();
    this.initTabs();
    this.initSidebarToggle();
    this.initToolbarCollapse();
    this.setFavicon();
    this.initLangMenu();
    this.initMenubarFit();
  }

  /**
   * 말이 긴 언어(러시아어, 몽골어 등)에서 머리 줄이 창보다 넓어지면 두 단계로 줄인다.
   * fit-1: 메뉴 사이 여백을 줄이고 개인정보 링크, 데이터 불러오기 글자를 뺀다.
   * fit-2: 메뉴 글자를 조금 작게 하고 About 글자를 뺀다 (아이콘과 title 은 남음).
   */
  initMenubarFit() {
    const bar = document.getElementById('menubar');
    if (!bar || typeof ResizeObserver === 'undefined') return;
    const fit = () => {
      bar.classList.remove('fit-1', 'fit-2');
      if (bar.scrollWidth <= bar.clientWidth) return;
      bar.classList.add('fit-1');
      if (bar.scrollWidth > bar.clientWidth) bar.classList.add('fit-2');
    };
    let raf = 0;
    const schedule = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); };
    const ro = new ResizeObserver(schedule);
    ro.observe(bar);
    bar.querySelectorAll('.menu-left, .menu-right').forEach(el => ro.observe(el));
    if (document.fonts?.ready) document.fonts.ready.then(schedule);
    schedule();
  }

  /**
   * 헤더 왼쪽 언어 버튼: 누르면 단계 슬라이더 판이 뜬다. 휴대폰은 서랍 맨 위에 같은 슬라이더.
   */
  initLangMenu() {
    const headerMenu = this.container.querySelector('#menubar .lang-menu');
    if (!headerMenu) return;
    const cur = getLang();
    const curLang = LANGUAGES.find(l => l.code === cur) || LANGUAGES[0];
    // 휴대폰 서랍에도 같은 버튼과 목록을 둔다 (id 만 바꿔서)
    const drawer = this.container.querySelector('#drawer-lang');
    if (drawer) {
      drawer.innerHTML = headerMenu.outerHTML.replace('id="lang-button"', 'id="drawer-lang-button"').replace(/lang-pop/g, 'drawer-lang-pop');
      drawer.querySelector('.drawer-lang-pop')?.classList.add('lang-pop');
    }
    [headerMenu, drawer?.querySelector('.lang-menu')].filter(Boolean).forEach((menu, i) => {
      const btn = menu.querySelector('.lang-button');
      const pop = menu.querySelector('.lang-pop');
      btn.querySelector('.lang-button-name').textContent = curLang.name;
      const close = (focusBtn) => {
        if (pop.hidden) return;
        pop.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
        if (focusBtn) btn.focus();
      };
      const open = () => {
        document.querySelectorAll('.dropdown.open').forEach(d => d.classList.remove('open'));
        const list = createLangList({ languages: LANGUAGES, families: FAMILIES, current: cur, onCommit: setLang, idPrefix: `lang${i}` });
        pop.replaceChildren(list);
        pop.hidden = false;
        btn.setAttribute('aria-expanded', 'true');
        list.focusCurrent();
      };
      btn.addEventListener('click', (e) => { e.stopPropagation(); pop.hidden ? open() : close(false); });
      document.addEventListener('pointerdown', (e) => { if (!pop.hidden && !menu.contains(e.target)) close(false); });
      pop.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(true); } });
    });
  }

  /**
   * 툴바 접기/펴기 토글 (지도를 넓게 보고 싶을 때 — 화면 크기와 무관하게 동작)
   */
  initToolbarCollapse() {
    const btn = document.getElementById('toolbar-collapse');
    const toolbar = document.getElementById('toolbar');
    if (!btn || !toolbar) return;

    btn.addEventListener('click', () => {
      const collapsed = toolbar.classList.toggle('collapsed');
      // 화살표 방향과 안내 문구를 상태에 맞춘다
      btn.classList.toggle('collapsed', collapsed);
      btn.title = collapsed ? tr('도구 모음 펴기') : tr('도구 모음 접기');
      // 툴바가 사라지면 지도 높이가 바뀌므로 다시 재도록 알린다
      window.dispatchEvent(new Event('resize'));
    });
  }

  /**
   * 파비콘 설정
   */
  setFavicon() {
    // 기존 파비콘 제거
    const existingFavicon = document.querySelector('link[rel="icon"]');
    if (existingFavicon) {
      existingFavicon.href = faviconSvg;
    } else {
      const link = document.createElement('link');
      link.rel = 'icon';
      link.type = 'image/svg+xml';
      link.href = faviconSvg;
      document.head.appendChild(link);
    }
  }

  /**
   * 추가 스타일 삽입
   */
  addStyles() {
    const style = document.createElement('style');
    style.textContent = `
      /* 메뉴바 스타일 */
      #menubar {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .app-logo {
        display: flex;
        align-items: center;
        margin-right: var(--spacing-lg);
      }

      .menu-items {
        display: flex;
        gap: var(--spacing-xs);
      }

      .menu-button {
        padding: var(--spacing-xs) var(--spacing-sm);
        font-size: var(--font-size-sm);
        border-radius: var(--radius-sm);
        transition: background var(--transition-fast);
      }

      .menu-button:hover {
        background: var(--bg-hover);
      }

      /* 테마 아이콘 전환 — 기본(라이트)은 해, 다크는 달.
         (예전엔 ":root .icon-sun" 기본값이 다크 규칙과 우선순위가 같고 뒤에 있어 다크에서도 해가 보였다) */
      .icon-sun {
        display: block;
      }
      .icon-moon {
        display: none;
      }
      [data-theme="dark"] .icon-sun {
        display: none !important;
      }
      [data-theme="dark"] .icon-moon {
        display: block !important;
      }

      /* 툴바 스타일 */
      .toolbar-spacer {
        flex: 1;
      }

      .btn-icon-danger:hover {
        color: #fff;
        background: #dc3545;
      }

      .toolbar-copyright {
        font-size: 11px;
        color: var(--text-muted);
        margin-right: 12px;
        white-space: nowrap;
      }

      /* 파일 드롭 존 */
      .file-drop-zone {
        border: 2px dashed var(--border-color);
        border-radius: var(--radius-md);
        padding: var(--spacing-lg);
        text-align: center;
        color: var(--text-muted);
        font-size: var(--font-size-sm);
        cursor: pointer;
        transition: all var(--transition-fast);
      }

      .file-drop-zone:hover,
      .file-drop-zone.dragover {
        border-color: var(--color-primary);
        background: var(--color-primary-light);
      }

      .file-drop-zone .file-types {
        font-size: var(--font-size-xs);
        margin-top: var(--spacing-xs);
      }

      /* 레이어 리스트 */
      .layer-list {
        list-style: none;
        padding: 0;
        margin: 0;
      }

      .layer-item {
        display: flex;
        align-items: center;
        gap: var(--spacing-sm);
        padding: var(--spacing-sm);
        border-radius: 0;
        cursor: pointer;
        transition: background var(--transition-fast);
      }

      .layer-item:hover {
        background: var(--bg-hover);
      }

      .layer-item.selected {
        background: var(--bg-selected);
      }

      .layer-item input[type="checkbox"] {
        margin: 0;
      }

      .layer-item .layer-name {
        flex: 1;
        font-size: var(--font-size-sm);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      /* 드래그 앤 드롭 스타일 */
      .layer-item.dragging {
        opacity: 0.5;
        background: var(--bg-selected);
      }

      .layer-item.drop-above {
        border-top: 2px solid var(--color-primary);
        margin-top: -1px;
      }

      .layer-item.drop-below {
        border-bottom: 2px solid var(--color-primary);
        margin-bottom: -1px;
      }

      .layer-item[draggable="true"] {
        cursor: grab;
      }

      .layer-item[draggable="true"]:active {
        cursor: grabbing;
      }

      /* 작은 버튼 */
      .btn-small { width: 22px; height: 22px; }
      .panel-tabs { display: flex; background: var(--bg-toolbar); border-bottom: 1px solid var(--border-color); flex-shrink: 0; }
      .panel-tab { flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px; padding: var(--spacing-sm) var(--spacing-md); font-size: var(--font-size-sm); color: var(--text-muted); background: transparent; border: none; border-bottom: 2px solid transparent; cursor: pointer; transition: all var(--transition-fast); }
      .panel-tab:hover { color: var(--text-primary); background: var(--bg-hover); }
      .panel-tab.active { color: var(--color-primary); border-bottom-color: var(--color-primary); background: var(--bg-panel); }
      .panel-tab svg { flex-shrink: 0; }
      .tab-content { display: none; flex-direction: column; flex: 1; overflow: hidden; }
      .tab-content.active { display: flex; }
    `;
    document.head.appendChild(style);
  }

  
  initTabs() {
    const tabs = document.querySelectorAll('.panel-tab');
    const contents = document.querySelectorAll('.tab-content');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const targetTab = tab.dataset.tab;
        tabs.forEach(t => t.classList.remove('active'));
        contents.forEach(c => c.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById('tab-' + targetTab).classList.add('active');
      });
    });
  }

  /**
   * 패널 리사이저 초기화
   */
  initResizer() {
    const resizer = document.getElementById('panel-resizer');
    const leftPanel = document.getElementById('left-panel');
    let isResizing = false;

    resizer.addEventListener('mousedown', (e) => {
      isResizing = true;
      resizer.classList.add('active');
      document.body.style.cursor = 'ew-resize';
      document.body.style.userSelect = 'none';
    });

    document.addEventListener('mousemove', (e) => {
      if (!isResizing) return;

      // 패널 왼쪽 가장자리 기준 — 글래스 카드처럼 여백이 있어도 커서를 따라간다
      const newWidth = e.clientX - leftPanel.getBoundingClientRect().left;
      const minWidth = parseInt(getComputedStyle(leftPanel).minWidth);
      const maxWidth = parseInt(getComputedStyle(leftPanel).maxWidth);

      if (newWidth >= minWidth && newWidth <= maxWidth) {
        leftPanel.style.width = `${newWidth}px`;
      }
    });

    document.addEventListener('mouseup', () => {
      if (isResizing) {
        isResizing = false;
        resizer.classList.remove('active');
        document.body.style.cursor = '';
        document.body.style.userSelect = '';

        // 지도 크기 갱신 이벤트 발생
        window.dispatchEvent(new Event('resize'));
      }
    });
  }

  /**
   * 사이드바 접기/펴기 토글
   */
  initSidebarToggle() {
    const btn = document.getElementById('sidebar-toggle');

    // 모바일에서는 지도가 먼저 보이도록 패널을 접은 상태로 시작
    if (window.matchMedia('(max-width: 768px)').matches) this.setSidebarHidden(true);

    btn.addEventListener('click', () => this.toggleSidebar());
  }

  /**
   * 왼쪽 패널(휴대폰에서는 아래 시트)을 숨기거나 보인다. 손잡이·리사이저를 함께 맞추고
   * 지도가 크기를 다시 재도록 resize 를 쏜다.
   * @param {boolean} hidden
   * @returns {boolean} 바뀐 뒤 숨김 여부
   */
  setSidebarHidden(hidden) {
    const btn = document.getElementById('sidebar-toggle');
    const leftPanel = document.getElementById('left-panel');
    const resizer = document.getElementById('panel-resizer');
    leftPanel.classList.toggle('hidden', hidden);
    if (resizer) resizer.style.display = hidden ? 'none' : '';
    btn?.classList.toggle('collapsed', hidden);
    window.dispatchEvent(new Event('resize'));
    return hidden;
  }

  /** @returns {boolean} 바뀐 뒤 숨김 여부 */
  toggleSidebar() {
    return this.setSidebarHidden(!this.isSidebarHidden());
  }

  isSidebarHidden() {
    return document.getElementById('left-panel').classList.contains('hidden');
  }
}
