<div align="center">

# 💻 CHANBEEN.COM

**실무에서의 기술적 챌린지를 기록하고, 좋아하는 장면을 담는 공간**

[![Website](https://img.shields.io/badge/chanbeen.com-방문하기-2563eb?style=for-the-badge&logo=googlechrome&logoColor=white)](https://chanbeen.com)

![Next.js](https://img.shields.io/badge/Next.js_14-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_18-20232a?style=flat-square&logo=react&logoColor=61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white)
![styled-components](https://img.shields.io/badge/styled--components-db7093?style=flat-square&logo=styledcomponents&logoColor=white)
![AWS SES](https://img.shields.io/badge/AWS_SES-232f3e?style=flat-square)

[주요 기능](#-주요-기능) · [구조](#-아키텍처) · [시작하기](#-시작하기) · [글 작성](#-글-작성) · [사진 관리](#-사진-관리)

</div>

---

## ✨ 주요 기능

<table>
<tr>
<td width="50%" valign="top">

### 📝 Blog
Markdown 기반 기술 블로그<br/>
카테고리 · 목차 · [giscus](https://giscus.app) 댓글

</td>
<td width="50%" valign="top">

### 👤 Resume
`/about`<br/>
이력 소개와 문의 메일 (AWS SES)

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 📷 Photo Archive
`/photo`<br/>
주제(풍경 · 꽃 · 해외여행)와 연도별 탐색

</td>
<td width="50%" valign="top">

### ⚙️ 그 외
라이트/다크 테마 · RSS(`/rss.xml`)<br/>
sitemap 자동 생성 · Google Analytics

</td>
</tr>
</table>

## 🧭 아키텍처

```mermaid
flowchart LR
    MD[("posts/*.md")] --> APP["Next.js 14<br/>App Router"]
    CDN[("이미지 CDN<br/>photos.json")] --> APP
    APP --> USER(["방문자"])
    USER -- 문의 --> API["/api/email"] --> SES["AWS SES"]
    USER -- 댓글 --> GISCUS["giscus<br/>GitHub Discussions"]
```

## 🛠 기술 스택

| 구분 | 사용 기술 |
| --- | --- |
| 프레임워크 | Next.js 14 (App Router), React 18, TypeScript |
| 스타일 | styled-components, Tailwind CSS, CSS Modules |
| 애니메이션 | Framer Motion |
| 콘텐츠 | gray-matter, unified (remark / rehype) |
| 메일 | AWS SES |
| 코드 품질 | Prettier, ESLint, Husky + lint-staged |

## 🚀 시작하기

Node.js 20.17 이상이 필요합니다.

```bash
npm install
npm run dev
```

개발 서버는 http://localhost:3000 에서 열립니다.

### 환경 변수

프로젝트 루트에 `.env.local` 파일을 만듭니다.

```bash
# 이미지 CDN 주소 (https:// 포함)
NEXT_PUBLIC_IMAGE_BASE_URL=https://cdn.example.com

# Google Analytics (선택)
NEXT_PUBLIC_GA_ID=

# 문의 메일 (AWS SES)
AWS_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
ADMIN_SEND_EMAIL=      # SES에서 인증한 발신 주소
ADMIN_RECEIVE_EMAIL=   # 문의를 받을 주소
```

> [!IMPORTANT]
> `NEXT_PUBLIC_IMAGE_BASE_URL`이 없으면 글의 이미지와 사진 아카이브가 정상적으로 표시되지 않습니다.<br/>
> AWS 관련 값이 없으면 문의 메일 전송이 실패합니다.

### 스크립트

| 명령 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | 프로덕션 빌드 후 sitemap 생성 |
| `npm run start` | 빌드 결과 실행 |

커밋할 때는 Husky가 `lint-staged`를 실행해 Prettier와 ESLint를 적용합니다.

## 📁 디렉터리 구조

```
posts/                 블로그 글 (Markdown)
public/                정적 파일
src/
├─ app/
│  ├─ about/           이력 페이지
│  ├─ blog/            글 목록, 상세, 카테고리
│  ├─ photo/           사진 아카이브와 주제 분류
│  ├─ api/email/       문의 메일 전송
│  ├─ api/photos/      CDN 사진 목록 프록시
│  └─ rss.xml/         RSS 피드
├─ components/         공통 컴포넌트
└─ lib/                글 파싱, 메일, 테마 유틸
```

## 📌 글 작성

`posts/`에 Markdown 파일을 추가하고 상단에 frontmatter를 작성합니다.

```markdown
---
id: 14
title: '글 제목'
category: 'devops' # devops | backend | frontend | essay
date: '2026-01-01'
excerpt: '목록과 미리보기에 표시할 요약'
tags: ['Kubernetes']
thumbnail: '/14/1.png'
---

본문
```

- `id`는 글 주소(`/blog/{id}`)가 되므로 중복되면 안 됩니다.
- `/`로 시작하는 본문 이미지 경로에는 `NEXT_PUBLIC_IMAGE_BASE_URL`이 자동으로 붙습니다. `thumbnail`도 CDN 기준 경로로 작성합니다.

## 📸 사진 관리

사진과 목록(`/photos/photos.json`)은 CDN에서 가져오고, 주제 태그는 `src/app/photo/photo-topics.json`에서 관리합니다.
태그를 바꾸면 다시 배포해야 반영됩니다. 분류 기준은 [CLASSIFICATION.md](src/app/photo/CLASSIFICATION.md)를 참고하세요.

---

<div align="center">

Made with ☕ by [**devbini**](https://github.com/devbini) · [LinkedIn](https://linkedin.com/in/chanbeen) · [RSS](https://chanbeen.com/rss.xml)

</div>
