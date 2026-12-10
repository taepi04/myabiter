// 모든 화면 맨 아래에 붙는 푸터
export default function Footer({ author = false }) {
  return (
    <footer className="site-footer">
      <div className="sf-brand">abiter</div>
      <p className="sf-tag">밤을 함께 건너는 외계인 친구</p>
      <p className="sf-notice">2026학년도 2학기 UX/UI 수업 과제물로 제작되었습니다.</p>
      <p className="sf-meta">
        아이의 잠자리 습관과 어른의 쉼을 돕는 콘셉트 프로젝트로, 실제로 운영되는 서비스가 아니에요.
        <br />기록은 이 기기 안에만 저장돼요.
      </p>
      <p className="sf-copy">© 2026 ABITER · 교육용 비상업 프로젝트</p>
      {author && <p className="sf-author">2025352008 김태희</p>}
    </footer>
  );
}
