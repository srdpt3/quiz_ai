# 🚀 곽윤정헌터스 게임 무료 배포 가이드

## 방법 1: GitHub Pages (추천! ⭐)

**장점:** 완전 무료, 커스텀 도메인 가능, 무제한 트래픽

### 단계:

1. **GitHub 계정 만들기** (없다면)
   - https://github.com 방문
   - Sign up 클릭

2. **새 저장소 만들기**
   - GitHub에서 "New repository" 클릭
   - 저장소 이름: `kwak-yoon-jung-hunters` (또는 원하는 이름)
   - Public으로 설정
   - Create repository 클릭

3. **프로젝트를 GitHub에 업로드**
   
   터미널에서 프로젝트 폴더로 이동 후:
   ```bash
   cd /Users/dustinyang/CascadeProjects/2048
   
   # Git 초기화
   git init
   
   # 모든 파일 추가
   git add .
   
   # 커밋
   git commit -m "Initial commit: 곽윤정헌터스 게임"
   
   # GitHub 저장소와 연결 (YOUR_USERNAME을 본인 GitHub 아이디로 변경)
   git remote add origin https://github.com/YOUR_USERNAME/kwak-yoon-jung-hunters.git
   
   # 업로드
   git branch -M main
   git push -u origin main
   ```

4. **GitHub Pages 활성화**
   - GitHub 저장소 페이지에서 "Settings" 클릭
   - 왼쪽 메뉴에서 "Pages" 클릭
   - Source에서 "main" 브랜치 선택
   - Save 클릭

5. **완료!** 
   - 몇 분 후 `https://YOUR_USERNAME.github.io/kwak-yoon-jung-hunters/` 에서 접속 가능!

---

## 방법 2: Netlify

**장점:** 드래그 앤 드롭으로 초간단 배포, 자동 HTTPS

### 단계:

1. https://www.netlify.com 방문
2. "Sign up" (GitHub 계정으로 가입 가능)
3. "Add new site" → "Deploy manually" 클릭
4. 프로젝트 폴더를 드래그 앤 드롭
5. 완료! 자동으로 URL 생성됨 (예: `https://random-name-123.netlify.app`)

**커스텀 도메인 설정 가능** (무료)

---

## 방법 3: Vercel

**장점:** 빠른 속도, GitHub 연동 자동 배포

### 단계:

1. https://vercel.com 방문
2. "Sign up" (GitHub 계정으로 가입)
3. "New Project" 클릭
4. GitHub 저장소 선택 또는 파일 업로드
5. "Deploy" 클릭
6. 완료! (예: `https://your-project.vercel.app`)

---

## 방법 4: Cloudflare Pages

**장점:** 빠른 CDN, 무제한 대역폭

### 단계:

1. https://pages.cloudflare.com 방문
2. "Sign up" 
3. "Create a project" 클릭
4. GitHub 연동 또는 직접 업로드
5. 완료!

---

## 📝 배포 전 체크리스트

- [ ] 모든 이미지 파일이 `images/` 폴더에 있는지 확인
- [ ] 음악 파일을 추가했다면 `audio/` 폴더에 있는지 확인
- [ ] `index.html`, `style.css`, `game.js` 파일이 모두 있는지 확인
- [ ] 브라우저에서 로컬로 테스트 완료

---

## 🎵 음악 파일 주의사항

YouTube에서 다운로드한 음악을 사용할 경우:
- **저작권 문제**가 있을 수 있습니다
- 개인적 용도나 교육 목적으로만 사용하세요
- 상업적 사용 시 저작권자의 허락이 필요합니다

대안:
- 무료 음원 사이트 사용 (예: Pixabay Music, Free Music Archive)
- 직접 제작한 음악 사용

---

## 💡 추천 순서

1. **GitHub Pages** - 가장 안정적이고 무료
2. **Netlify** - 가장 쉬움 (드래그 앤 드롭)
3. **Vercel** - 가장 빠름

모두 완전 무료이고 HTTPS를 자동으로 제공합니다!

---

## 🔗 배포 후 공유

배포가 완료되면 친구들에게 URL을 공유하세요!
예: `https://yourusername.github.io/kwak-yoon-jung-hunters/`

즐거운 배포 되세요! 🎉
