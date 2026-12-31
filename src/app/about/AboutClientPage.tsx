'use client';

import { useState, useEffect, useRef } from 'react';
import styled, { css } from 'styled-components';
import Image from 'next/image';
import { profileImages } from '@/lib/profile-images';
import Link from 'next/link';
import {
    Mail,
    Github,
    Linkedin,
    Code2,
    Trophy,
    GitPullRequest,
    Terminal,
    Database,
    Server,
    Send,
    User,
    Award,
    FileText,
    Plus,
    Minus,
} from 'lucide-react';
import { sendContactEmail } from '@/lib/email';

const TOC_ITEMS = [
    { id: 'profile', text: 'Intro', level: 2 },
    { id: 'experience', text: 'Work Experience', level: 2 },
    { id: 'skills', text: 'Technical Skills', level: 2 },
    { id: 'contribution', text: 'Open Source', level: 2 },
    { id: 'projects', text: 'Side Projects & Collaborations', level: 2 },
    { id: 'paper', text: 'Research & Publications', level: 2 },
    { id: 'education', text: 'Education', level: 2 },
    { id: 'awards', text: 'Awards & Certifications', level: 2 },
    { id: 'others', text: 'Professional Activities', level: 2 },
    { id: 'contact', text: 'Contact', level: 2 },
];

const MAIN_SKILLS = new Set([
    'AWS',
    'Azure',
    'Linux',
    'Docker',
    'Kubernetes',
    'Jenkins',
    'GitLab',
    'GitOps',
    'Argo CD',
    'Terraform',
    'Ansible',
    'Grafana',
    'Prometheus',
    'Java',
    'Spring Boot',
    'Kotlin',
    'React',
    'Next.js',
    'MySQL',
    'Redis',
]);

type ActivityDetail = { text: string; date?: string };
type Activity = { title: string; date?: string; details: ActivityDetail[] };

const activities: { category: string; entries: Activity[] }[] = [
    {
        category: 'Speaking',
        entries: [
            {
                title: 'TEO Conf 연사',
                date: '2025.12',
                details: [{ text: '"유명한 기술이 정답인가?" 발표' }],
            },
            {
                title: '메타코드 현직자 특강',
                details: [
                    { text: 'Kubernetes 무중단 배포 실습 특강', date: '2026.03' },
                    { text: 'LLM·LangGraph 관련 기술 특강', date: '2026.11' },
                ],
            },
            {
                title: 'AWS Cloud Clubs 실습 세션 발표',
                details: [
                    {
                        text: 'k6 탐색적 부하 테스트와 SLI 측정, CloudWatch 및 SNS 알림 실습 진행',
                        date: '2025.07',
                    },
                    {
                        text: 'Chaos Engineering 개념 소개와 CloudFormation 및 AWS FIS 기반 EC2 장애 주입 실습 진행 (실습 계정 환경)',
                        date: '2026.02',
                    },
                ],
            },
        ],
    },
    {
        category: 'Community',
        entries: [
            {
                title: 'AWS Cloud Clubs at DGU',
                date: '2025.07 – 2026.05',
                details: [
                    { text: 'Core Team Member / DevRel' },
                    {
                        text: '초기 코어 멤버로 기술 공유 세션 운영 및 공식 웹사이트 기획·개발·배포',
                    },
                ],
            },
        ],
    },
    {
        category: 'Mentoring',
        entries: [
            {
                title: '코드잇 풀스택 스프린트 부트캠프 멘토',
                date: '2025.08 – Present',
                details: [
                    {
                        text: 'FullStack 9기, 13기, 14기, 15기 참여. 주간 GitHub 코드 리뷰와 팀당 주 1시간 프로젝트 지도 및 기술 질문 응답',
                    },
                    {
                        text: '자동화 테스트와 일정 관리 방법을 지도하고, 프로젝트 마지막 주를 QA와 테스트에 집중하도록 도운 사례 보유',
                    },
                ],
            },
            {
                title: '코드잇 커리어 모의면접 멘토링 모의면접관',
                details: [
                    {
                        text: 'FullStack 10기·13기 참여, 지원자 대상 실전형 모의면접 및 피드백 진행',
                    },
                ],
            },
        ],
    },
    {
        category: 'Additional Experience',
        entries: [
            {
                title: 'C++ 기반 IoT 미들웨어 개발',
                details: [{ text: '센서 연동과 데이터 처리 파이프라인 구현 경험' }],
            },
            {
                title: 'Unity / Unreal / Photon 개발 경험',
                details: [{ text: '모바일 게임, VR/AR, 멀티플레이 기능 개발 경험' }],
            },
            {
                title: '사내 YouTube 채널 운영',
                details: [
                    {
                        text: '기획, 촬영, After Effects 편집, Photoshop 기반 업로드 운영까지 전 과정 수행',
                    },
                ],
            },
        ],
    },
];

export default function AboutClientPage() {
    const [activeId, setActiveId] = useState<string>('');
    const [scrollProgress, setScrollProgress] = useState(0);
    const [formData, setFormData] = useState({ name: '', email: '', message: '' });
    const [isSending, setIsSending] = useState(false);
    const [collapsedSections, setCollapsedSections] = useState({
        contribution: false,
        paper: false,
        projects: false,
        skills: false,
        education: false,
        awards: false,
        others: false,
    });
    const headingElementsRef = useRef<{ [key: string]: IntersectionObserverEntry }>({});

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const toggleSection = (
        section:
            'contribution' | 'paper' | 'projects' | 'skills' | 'education' | 'awards' | 'others',
    ) => {
        setCollapsedSections((prev) => ({
            ...prev,
            [section]: !prev[section],
        }));
    };

    const handleSectionHeaderKeyDown = (
        e: React.KeyboardEvent<HTMLDivElement>,
        section:
            'contribution' | 'paper' | 'projects' | 'skills' | 'education' | 'awards' | 'others',
    ) => {
        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            toggleSection(section);
        }
    };

    useEffect(() => {
        const handleScroll = () => {
            const totalHeight = document.body.scrollHeight - window.innerHeight;
            if (totalHeight > 0) {
                const progress = (window.scrollY / totalHeight) * 100;
                setScrollProgress(progress);
            }
        };

        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        const callback = (entries: IntersectionObserverEntry[]) => {
            entries.forEach((entry) => {
                headingElementsRef.current[entry.target.id] = entry;
            });

            const visibleHeadings: IntersectionObserverEntry[] = [];
            Object.keys(headingElementsRef.current).forEach((key) => {
                const entry = headingElementsRef.current[key];
                if (entry.isIntersecting && entry.intersectionRatio > 0) {
                    visibleHeadings.push(entry);
                }
            });

            if (visibleHeadings.length > 0) {
                const sortedVisible = visibleHeadings.sort(
                    (a, b) =>
                        a.target.getBoundingClientRect().top - b.target.getBoundingClientRect().top,
                );
                setActiveId(sortedVisible[0].target.id);
            }
        };

        const observer = new IntersectionObserver(callback, {
            rootMargin: '-100px 0px -40% 0px',
            threshold: [0, 1],
        });

        TOC_ITEMS.forEach((item) => {
            const element = document.getElementById(item.id);
            if (element) observer.observe(element);
        });

        return () => observer.disconnect();
    }, []);

    const handleSendEmail = async () => {
        if (!formData.name || !formData.email || !formData.message) {
            alert('이름, 이메일, 내용을 모두 입력해주세요.');
            return;
        }

        setIsSending(true);

        try {
            await sendContactEmail(formData);
            alert(
                '메일이 성공적으로 전송되었습니다! 🚀\n감사합니다. 빠른 시일 내에 회신드리겠습니다.',
            );
            setFormData({ name: '', email: '', message: '' });
        } catch (error) {
            console.error(error);
            alert('메일 전송에 실패했습니다. 잠시 후 다시 시도해주세요. 😢');
        } finally {
            setIsSending(false);
        }
    };

    const contents = (
        <TocList>
            {TOC_ITEMS.map((item) => (
                <TocItem key={item.id} $active={activeId === item.id}>
                    <a
                        href={`#${item.id}`}
                        aria-current={activeId === item.id ? 'location' : undefined}
                    >
                        {item.text}
                    </a>
                </TocItem>
            ))}
        </TocList>
    );

    return (
        <PageContainer className="editorial-page">
            <ProgressBar aria-hidden="true" style={{ width: `${scrollProgress}%` }} />

            <HeroSection className="editorial-masthead">
                <HeroContent>
                    <Role>
                        <Terminal size={14} aria-hidden="true" />
                        <span>DevOps &amp; Full-Stack Engineer</span>
                        <span className="experience">7 years</span>
                    </Role>
                    <HeroTitle>Chanbeen Kim</HeroTitle>
                    <p className="hero-desc">
                        소프트웨어 개발 경험을 바탕으로 클라우드 인프라를 설계하고, 배포부터
                        관측성까지 서비스 운영에 필요한 환경을 구축합니다.
                    </p>
                    <ProfileLinks>
                        <a href="#contact" className="contact-link">
                            <Mail size={16} aria-hidden="true" /> Contact
                        </a>
                        <a
                            href="https://github.com/devbini"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <Github size={16} aria-hidden="true" /> GitHub
                        </a>
                        <a
                            href="https://www.linkedin.com/in/chanbeen"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <Linkedin size={16} aria-hidden="true" /> LinkedIn
                        </a>
                    </ProfileLinks>
                </HeroContent>
                <ProfilePhoto>
                    <Image
                        src={profileImages.about}
                        alt="김찬빈 프로필"
                        width={700}
                        height={900}
                        sizes="(max-width: 610px) 128px, (max-width: 952px) 21vw, 200px"
                        priority
                    />
                </ProfilePhoto>
            </HeroSection>

            <MobileContents>
                <summary>Contents</summary>
                {contents}
            </MobileContents>
            <ContentGrid>
                <ResumeContent>
                    {/* Intro */}
                    <Section id="profile">
                        <SectionTitle>Intro</SectionTitle>
                        <IntroBox>
                            <div className="text">
                                <p>
                                    7년 이상의 소프트웨어 엔지니어링 경험을 바탕으로 애플리케이션
                                    개발부터 데이터 처리 최적화, 클라우드 인프라 구축, 배포 자동화와
                                    서비스 운영까지 경험해 왔습니다.{' '}
                                    <Highlight>100만 건 처리 시간을 5분에서 10초로 단축</Highlight>
                                    하는 등 시스템의 병목을 분석하고 구조를 개선해 왔습니다.
                                </p>
                                <p>
                                    Kubernetes 기반 GitOps, IaC, CI/CD 및 관측성 환경을 구축하며
                                    개발과 운영을 연결해 왔습니다. 온프레미스와 클라우드 환경에서의
                                    경험을 바탕으로{' '}
                                    <Highlight>안정적이고 반복 가능한 운영 환경</Highlight>을
                                    만들고, 개발자가 서비스 개발에 집중할 수 있는 자동화와 신뢰성
                                    향상에 집중하고 있습니다.
                                </p>
                                <p className="hobby">
                                    쉬는 날에는 풍경과 여행에서 만난 장면을 사진으로 남깁니다.{' '}
                                    <Link href="/photo">사진 아카이브</Link>
                                </p>
                            </div>
                        </IntroBox>
                    </Section>

                    {/* Work Experience */}
                    <Section id="experience">
                        <SectionTitle>Work Experience</SectionTitle>
                        <Timeline>
                            {/* 2027년 1월 입사 이후 공개 기준 */}
                            <TimelineItem>
                                <div className="date-col">
                                    <span className="period">2027.01 - Present</span>
                                </div>
                                <div className="content-col">
                                    <h3 className="company">GS네오텍 (GS Neotek)</h3>
                                    <p className="role">사원 (AI DevOps Engineer)</p>
                                    <ul className="details">
                                        <li>AI 솔루션 DevOps 담당</li>
                                    </ul>
                                </div>
                            </TimelineItem>
                            <TimelineItem>
                                <div className="date-col">
                                    <span className="period">2025.04 - 2026.12</span>
                                </div>
                                <div className="content-col">
                                    <h3 className="company">(주)웨어밸리 (WareValley)</h3>
                                    <p className="role">
                                        기술연구소 시트러스팀 / 선임 연구원 (Full Stack & DevOps)
                                    </p>
                                    <p className="desc">
                                        데이터베이스 보안 및 성능 관리 솔루션을 제공하는
                                        엔터프라이즈 소프트웨어 기업
                                    </p>
                                    <p className="role">DevOps & Infra</p>
                                    <ul className="details">
                                        <li>
                                            <strong>
                                                외부망에서 개발과 QA를 위한 k3s 기반 컨테이너 환경
                                                신규 구축
                                            </strong>
                                        </li>
                                        <li>
                                            Jenkins·Kaniko 기반 이미지 빌드와 GitLab Container
                                            Registry, 매니페스트 갱신 및 Argo CD Sync를 연결한
                                            GitOps 배포 자동화
                                        </li>
                                        <li>
                                            Ansible로 서버 초기 설정과 운영 도구 설치 표준화,
                                            Terraform으로 GitLab 계정, 그룹, Webhook 관리 코드화
                                        </li>
                                        <li>
                                            Grafana·Loki·Tempo·Prometheus·Alloy 기반 통합 관측성
                                            환경 구축 및 로그·메트릭·트레이스 수집 구성
                                        </li>
                                        <li>
                                            GitLab·Jenkins·Container Registry 등 사내 개발 인프라
                                            운영, 릴리즈 노트 자동화 및 Kubernetes 리소스 문제 분석
                                        </li>
                                    </ul>
                                    <p className="role">Product Development</p>
                                    <ul className="details">
                                        <li>
                                            <strong>100만 건 처리 5분 → 10초</strong>,{' '}
                                            <strong>Excel 파싱 10분 → 10~20초</strong> 성능 개선
                                        </li>
                                        <li>
                                            VisualVM으로 Excel 업로드 병목을 분석하고 DOM 파싱을 SAX
                                            스트리밍 방식으로 전환해 메모리 사용량{' '}
                                            <strong>15GB → 4GB</strong>로 감소
                                        </li>
                                        <li>
                                            <strong>
                                                Spring Boot 기반 엔터프라이즈 서버 개발, React
                                                (TypeScript) 기반 제품 마이그레이션 및 기능 확장
                                            </strong>
                                        </li>
                                        <li>
                                            ag-Grid 기반 대규모 데이터 UI 설계, Redis·MSSQL 지원
                                            추가, VisualVM 기반 메모리 누수 확인 및 수정
                                        </li>
                                        <li>
                                            웹 기반 SSH/TELNET/RDP 터미널, 실시간 채팅, 협업 에디터
                                            등 웹 기반 엔터프라이즈 기능 확장
                                        </li>
                                    </ul>
                                </div>
                            </TimelineItem>

                            <TimelineItem>
                                <div className="date-col">
                                    <span className="period">2019.10 - 2025.03</span>
                                </div>
                                <div className="content-col">
                                    <h3 className="company">(주)코아텍</h3>
                                    <p className="role">개발팀 / 주임 (Full Stack)</p>
                                    <p className="role">Product Development</p>
                                    <ul className="details">
                                        <li>
                                            <strong>
                                                Spring Boot·Node.js API, React 대시보드, 시각화
                                                화면을 연결한 풀스택 제품 개발
                                            </strong>
                                        </li>
                                        <li>
                                            <strong>
                                                스마트폴 CCTV의 RTSP 스트리밍을 웹에 전달·표출하기
                                                위한 WebSocket·MQTT 기반 실시간 처리 시스템 구현
                                            </strong>
                                        </li>
                                        <li>
                                            Chart.js·Three.js 기반 시각화 모듈 개발, Spring
                                            Security·JWT 기반 인증 로직 구현
                                        </li>
                                        <li>
                                            500만 건 이상 누적 계측 데이터의 집계 쿼리를{' '}
                                            <strong>45.9초 → 0.03초</strong>로 개선. 서브쿼리를 LEFT
                                            JOIN으로 전환하고 복합 인덱스를 적용한 뒤, 집계 로직
                                            분리와 범위 파티셔닝으로 추가 최적화
                                        </li>
                                    </ul>
                                    <p className="role">DevOps & Infra</p>
                                    <ul className="details">
                                        <li>
                                            <strong>
                                                Jenkins·Docker 기반 온프레미스 배포 자동화 설계·운영
                                            </strong>
                                        </li>
                                        <li>사내 GitHub 도입 및 형상 관리 프로세스 정립</li>
                                        <li>
                                            Linux 서버 운영, 데이터 수집형 웹 프로그램 구축, 제품
                                            개발과 운영 연계
                                        </li>
                                    </ul>
                                </div>
                            </TimelineItem>
                        </Timeline>
                    </Section>

                    {/* Skills */}
                    <Section id="skills">
                        <SectionHeader
                            $clickable
                            role="button"
                            tabIndex={0}
                            onClick={() => toggleSection('skills')}
                            onKeyDown={(e) => handleSectionHeaderKeyDown(e, 'skills')}
                        >
                            <SectionTitle>Technical Skills</SectionTitle>
                            <SectionToggle
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    toggleSection('skills');
                                }}
                                aria-expanded={!collapsedSections.skills}
                                aria-controls="skills-content"
                            >
                                {collapsedSections.skills ? (
                                    <Plus size={14} />
                                ) : (
                                    <Minus size={14} />
                                )}
                            </SectionToggle>
                        </SectionHeader>
                        <SectionContent id="skills-content" $collapsed={collapsedSections.skills}>
                            <SkillGrid>
                                <SkillGroup>
                                    <h4>
                                        <Terminal size={14} /> Cloud & Infrastructure
                                    </h4>
                                    <div className="tags">
                                        {[
                                            'AWS',
                                            'Azure',
                                            'Linux',
                                            'Terraform',
                                            'Ansible',
                                            'Nginx',
                                        ].map((s) => (
                                            <SkillTag key={s} $highlight={MAIN_SKILLS.has(s)}>
                                                {s}
                                            </SkillTag>
                                        ))}
                                    </div>
                                </SkillGroup>
                                <SkillGroup>
                                    <h4>
                                        <Terminal size={14} /> Container & Orchestration
                                    </h4>
                                    <div className="tags">
                                        {['Kubernetes', 'k3s', 'k3d', 'Docker'].map((s) => (
                                            <SkillTag key={s} $highlight={MAIN_SKILLS.has(s)}>
                                                {s}
                                            </SkillTag>
                                        ))}
                                    </div>
                                </SkillGroup>
                                <SkillGroup>
                                    <h4>
                                        <GitPullRequest size={14} /> CI/CD & GitOps
                                    </h4>
                                    <div className="tags">
                                        {[
                                            'Jenkins',
                                            'Argo CD',
                                            'GitLab',
                                            'GitHub',
                                            'GitOps',
                                            'Kaniko',
                                        ].map((s) => (
                                            <SkillTag key={s} $highlight={MAIN_SKILLS.has(s)}>
                                                {s}
                                            </SkillTag>
                                        ))}
                                    </div>
                                </SkillGroup>
                                <SkillGroup>
                                    <h4>
                                        <Server size={14} /> Observability & Reliability
                                    </h4>
                                    <div className="tags">
                                        {[
                                            'Grafana',
                                            'Prometheus',
                                            'Loki',
                                            'Tempo',
                                            'Alloy',
                                            'CloudWatch',
                                            'k6',
                                            'JMeter',
                                        ].map((s) => (
                                            <SkillTag key={s} $highlight={MAIN_SKILLS.has(s)}>
                                                {s}
                                            </SkillTag>
                                        ))}
                                    </div>
                                </SkillGroup>
                                <SkillGroup>
                                    <h4>
                                        <Code2 size={14} /> AI & Automation
                                    </h4>
                                    <div className="tags">
                                        {['Ollama', 'LLM Integration', 'Harness Engineering'].map(
                                            (s) => (
                                                <SkillTag key={s} $highlight={MAIN_SKILLS.has(s)}>
                                                    {s}
                                                </SkillTag>
                                            ),
                                        )}
                                    </div>
                                </SkillGroup>
                                <SkillGroup>
                                    <h4>
                                        <Server size={14} /> Backend Engineering
                                    </h4>
                                    <div className="tags">
                                        {[
                                            'Java',
                                            'Spring Boot',
                                            'Kotlin',
                                            'JPA',
                                            'Node.js',
                                            'Go',
                                            'WebSocket',
                                            'MQTT',
                                            'SSE',
                                        ].map((s) => (
                                            <SkillTag key={s} $highlight={MAIN_SKILLS.has(s)}>
                                                {s}
                                            </SkillTag>
                                        ))}
                                    </div>
                                </SkillGroup>
                                <SkillGroup>
                                    <h4>
                                        <Code2 size={14} /> Frontend Engineering
                                    </h4>
                                    <div className="tags">
                                        {[
                                            'React',
                                            'Next.js',
                                            'TypeScript',
                                            'HTML/CSS',
                                            'Chart.js',
                                            'Three.js',
                                        ].map((s) => (
                                            <SkillTag key={s} $highlight={MAIN_SKILLS.has(s)}>
                                                {s}
                                            </SkillTag>
                                        ))}
                                    </div>
                                </SkillGroup>
                                <SkillGroup>
                                    <h4>
                                        <Database size={14} /> Data & Storage
                                    </h4>
                                    <div className="tags">
                                        {['MySQL', 'PostgreSQL', 'Redis', 'MSSQL', 'MariaDB'].map(
                                            (s) => (
                                                <SkillTag key={s} $highlight={MAIN_SKILLS.has(s)}>
                                                    {s}
                                                </SkillTag>
                                            ),
                                        )}
                                    </div>
                                </SkillGroup>
                            </SkillGrid>
                        </SectionContent>
                    </Section>

                    {/* Open Source */}
                    <Section id="contribution">
                        <SectionHeader
                            $clickable
                            role="button"
                            tabIndex={0}
                            onClick={() => toggleSection('contribution')}
                            onKeyDown={(e) => handleSectionHeaderKeyDown(e, 'contribution')}
                        >
                            <SectionTitle>Open Source Contribution</SectionTitle>
                            <SectionToggle
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    toggleSection('contribution');
                                }}
                                aria-expanded={!collapsedSections.contribution}
                                aria-controls="contribution-content"
                            >
                                {collapsedSections.contribution ? (
                                    <Plus size={14} />
                                ) : (
                                    <Minus size={14} />
                                )}
                            </SectionToggle>
                        </SectionHeader>
                        <SectionContent
                            id="contribution-content"
                            $collapsed={collapsedSections.contribution}
                        >
                            {/* ArgoCD */}
                            <ProjectEntry>
                                <div className="entry-header">
                                    <div>
                                        <h3>ArgoCD (Kubernetes GitOps)</h3>
                                        <p className="sub">Contributor (Pull Request #25906)</p>
                                    </div>
                                    <Badge $variant="purple">Pull Request</Badge>
                                </div>
                                <p className="desc">
                                    ArgoCD CLI로 클러스터 추가 시, 번들링된 내부 Redis 대신{' '}
                                    <strong>외부 Redis(External Redis)</strong>를 사용할 수 있도록{' '}
                                    <code>ARGOCD_REDIS_SERVER</code> 환경변수 기능을 추가했습니다.
                                    (테스트 파일 작성 및 이슈 해결 포함)
                                </p>
                                <div className="tech-stack-row">
                                    <TechTag>Go</TechTag>
                                    <TechTag>Kubernetes</TechTag>
                                    <TechTag>Redis</TechTag>
                                </div>
                                <a
                                    href="https://github.com/argoproj/argo-cd/pull/25906"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="link"
                                >
                                    <GitPullRequest size={14} /> View Pull Request
                                </a>
                            </ProjectEntry>

                            {/* Lettuce */}
                            <ProjectEntry>
                                <div className="entry-header">
                                    <div>
                                        <h3>Lettuce (Advanced Java Redis Client)</h3>
                                        <p className="sub">Contributor (Pull Request #3387)</p>
                                    </div>
                                    <Badge $variant="purple">Pull Request</Badge>
                                </div>
                                <p className="desc">
                                    Spring Boot의 기본 Redis 클라이언트인 <strong>Lettuce</strong>의
                                    클러스터 성능 최적화 PR로
                                    <br />
                                    Redis Cluster 환경에서 키 파티셔닝 결과 키가 하나뿐인 파티션은{' '}
                                    <code>MGET</code> 대신 <code>GET</code>을 사용하도록 해
                                    오버헤드를 줄였습니다.
                                </p>
                                <div className="tech-stack-row">
                                    <TechTag>Java</TechTag>
                                    <TechTag>Redis</TechTag>
                                </div>
                                <a
                                    href="https://github.com/redis/lettuce/pull/3387"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="link"
                                >
                                    <GitPullRequest size={14} /> View Pull Request
                                </a>
                            </ProjectEntry>

                            {/* Spine */}
                            <ProjectEntry>
                                <div className="entry-header">
                                    <div>
                                        <h3>Spine (Go Web Framework)</h3>
                                        <p className="sub">Contributor (Pull Request #2)</p>
                                    </div>
                                    <Badge $variant="purple">Merged</Badge>
                                </div>
                                <p className="desc">
                                    Go 기반 웹 프레임워크 Spine에{' '}
                                    <strong>Configurable Graceful Shutdown</strong> 메커니즘을 설계
                                    및 구현했습니다.
                                    <br />
                                    배포 시 요청 유실 방지를 위해 시그널 핸들링 로직을 도입하고,
                                    메인테이너와의 리뷰를 통해 <code>pkg/boot</code> 패키지 분리 및
                                    설정 구조체(Options) 리팩토링을 주도하여 아키텍처 개선에
                                    기여했습니다.
                                </p>
                                <div className="tech-stack-row">
                                    <TechTag>Go</TechTag>
                                    <TechTag>Web Framework</TechTag>
                                    <TechTag>System Programming</TechTag>
                                    <TechTag>Refactoring</TechTag>
                                </div>
                                <a
                                    href="https://github.com/NARUBROWN/Spine/pull/2"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="link"
                                >
                                    <GitPullRequest size={14} /> View Merged PR
                                </a>
                            </ProjectEntry>
                        </SectionContent>
                    </Section>

                    {/* Project */}
                    <Section id="projects">
                        <SectionHeader
                            $clickable
                            role="button"
                            tabIndex={0}
                            onClick={() => toggleSection('projects')}
                            onKeyDown={(e) => handleSectionHeaderKeyDown(e, 'projects')}
                        >
                            <SectionTitle>Side Projects & Collaborations</SectionTitle>
                            <SectionToggle
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    toggleSection('projects');
                                }}
                                aria-expanded={!collapsedSections.projects}
                                aria-controls="projects-content"
                            >
                                {collapsedSections.projects ? (
                                    <Plus size={14} />
                                ) : (
                                    <Minus size={14} />
                                )}
                            </SectionToggle>
                        </SectionHeader>
                        <SectionContent
                            id="projects-content"
                            $collapsed={collapsedSections.projects}
                        >
                            <ProjectGrid>
                                <ProjectEntry>
                                    <div className="entry-header">
                                        <h3>영캠프 (축제 플랫폼)</h3>
                                        <Badge>Team Project</Badge>
                                    </div>
                                    <p className="role">Backend Lead / AWS & DevOps</p>
                                    <div className="tech-stack-row">
                                        <TechTag>Spring Boot</TechTag>
                                        <TechTag>JPA</TechTag>
                                        <TechTag>AWS</TechTag>
                                        <TechTag>Docker</TechTag>
                                    </div>
                                    <ul className="details">
                                        <li>
                                            <strong>
                                                일 20,000명 규모 트래픽 대응을 위한 AWS 로드밸런싱
                                                설계
                                            </strong>
                                        </li>
                                        <li>
                                            AWS WAF·CloudWatch 기반 실시간 모니터링 및 DDoS 차단
                                            대응
                                        </li>
                                        <li>Jenkins·Docker 기반 무중단 배포 파이프라인 구축</li>
                                        <li>Spring Boot(Java) 기반 인증·로그인 백엔드 개발</li>
                                    </ul>
                                </ProjectEntry>

                                <ProjectEntry>
                                    <div className="entry-header">
                                        <h3>SeSAC 강의 플랫폼</h3>
                                        <Badge>Team Project</Badge>
                                    </div>
                                    <p className="role">Cloud & DevOps / Backend</p>
                                    <div className="tech-stack-row">
                                        <TechTag>Spring Boot</TechTag>
                                        <TechTag>Kotlin</TechTag>
                                        <TechTag>React</TechTag>
                                        <TechTag>AWS</TechTag>
                                        <TechTag>Azure</TechTag>
                                    </div>
                                    <ul className="details">
                                        <li>
                                            <strong>
                                                비용 효율화를 위한 AWS 인프라 설계·구축·운영 및
                                                Azure App Service 마이그레이션
                                            </strong>
                                        </li>
                                        <li>Spring Boot(Kotlin) 기반 백엔드 기능 개발</li>
                                        <li>
                                            SSE 기반 실시간 알림 기능 구현 및 알림 관련 프론트 코드
                                            일부 참여
                                        </li>
                                        <li>MariaDB 기반 테이블 설계 및 JPA 구현</li>
                                    </ul>
                                </ProjectEntry>

                                <ProjectEntry>
                                    <div className="entry-header">
                                        <h3>AI Code Review Bot</h3>
                                        <Badge $variant="gray">Personal Project</Badge>
                                    </div>
                                    <p className="role">Solo Developer / Maintainer</p>
                                    <div className="tech-stack-row">
                                        <TechTag>Kotlin</TechTag>
                                        <TechTag>Ollama (LLM)</TechTag>
                                        <TechTag>Docker</TechTag>
                                        <TechTag>GitLab/SVN</TechTag>
                                    </div>
                                    <ul className="details">
                                        <li>
                                            <strong>
                                                폐쇄망 환경을 고려한 사내 맞춤형 코드 리뷰 봇
                                                제안으로 AI 활용 경진대회 대상 수상
                                            </strong>
                                        </li>
                                        <li>
                                            인트라넷 환경에서 로컬 LLM을 통해 코드 리뷰를 받을 수
                                            있는 GitLab·SVN 지원 자동 리뷰 시스템 1인 개발
                                        </li>
                                        <li>
                                            문제 정의부터 구조 설계, 구현, 패키징까지 주도한 사내
                                            맞춤형 개발 도구 제작
                                        </li>
                                        <li>
                                            Docker Hub 배포·패키징 및 설치 가이드 정리로 도입 편의성
                                            개선
                                        </li>
                                    </ul>
                                    <a
                                        href="https://github.com/devbini/git-svn-reviewbot"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="link"
                                        style={{ marginTop: '1rem', display: 'inline-flex' }}
                                    >
                                        <Github size={14} /> View Project (GitHub)
                                    </a>
                                </ProjectEntry>

                                <ProjectEntry>
                                    <div className="entry-header">
                                        <h3>AWS Cloud Clubs at DGU Website</h3>
                                        <Badge $variant="gray">Community Project</Badge>
                                    </div>
                                    <p className="role">Cloud & Fullstack</p>
                                    <div className="tech-stack-row">
                                        <TechTag>Next.js</TechTag>
                                        <TechTag>AWS Lambda</TechTag>
                                        <TechTag>DynamoDB</TechTag>
                                        <TechTag>CloudFront</TechTag>
                                        <TechTag>Cloudflare</TechTag>
                                    </div>
                                    <ul className="details">
                                        <li>
                                            <strong>
                                                운영 비용 0원에 가깝게 유지하는 것을 목표로 공식
                                                사이트 아키텍처 설계·개발·배포
                                            </strong>
                                        </li>
                                        <li>
                                            Next.js 기반 정적 웹 호스팅과 S3·CloudFront 구성으로
                                            비용 효율과 캐싱 성능 확보
                                        </li>
                                        <li>
                                            Lambda·DynamoDB 기반 지원 기능과 SES·SNS 알림 연동으로
                                            서버리스 백엔드 구성
                                        </li>
                                        <li>
                                            Cloudflare를 앞단에 두어 DNS 관리와 기본 WAF를 무료
                                            영역에서 운영
                                        </li>
                                        <li>
                                            CloudFront Function으로 정적 호스팅 SPA 라우팅 404 이슈
                                            해결
                                        </li>
                                    </ul>
                                    <a
                                        href="https://acc-dgu.com/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="link"
                                        style={{ marginTop: '1rem', display: 'inline-flex' }}
                                    >
                                        <FileText size={14} /> View Website
                                    </a>
                                </ProjectEntry>

                                <ProjectEntry>
                                    <div className="entry-header">
                                        <h3>구내식당 메뉴 프리뷰</h3>
                                        <Badge $variant="gray">Personal Project</Badge>
                                    </div>
                                    <p className="role">Solo Developer / Sales & Operation</p>
                                    <div className="tech-stack-row">
                                        <TechTag>React</TechTag>
                                        <TechTag>PWA</TechTag>
                                        <TechTag>AWS</TechTag>
                                        <TechTag>Azure</TechTag>
                                    </div>
                                    <ul className="details">
                                        <li>
                                            <strong>
                                                서비스 기획부터 아키텍처 설계, 배포·운영까지 주도한
                                                실서비스 운영 경험, 평일 기준 DAU 50+ 달성
                                            </strong>
                                        </li>
                                        <li>
                                            AWS → Azure 인프라 마이그레이션 및 운영 비용 최적화 설계
                                        </li>
                                        <li>JWT 기반 인증 체계 및 CSRF 방어 로직 구현</li>
                                        <li>PWA 기반 모바일 최적화 및 오프라인 대응 환경 구축</li>
                                        <li>
                                            제휴 식당 폐업이라는 외부 요인으로 2026.04.01부 서비스
                                            운영 종료
                                        </li>
                                    </ul>
                                    <a
                                        href="https://github.com/devbini/today-menu"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="link"
                                        style={{ marginTop: '1rem', display: 'inline-flex' }}
                                    >
                                        <Github size={14} /> View Project (GitHub)
                                    </a>
                                </ProjectEntry>
                            </ProjectGrid>
                        </SectionContent>
                    </Section>

                    {/* Paper */}
                    <Section id="paper">
                        <SectionHeader
                            $clickable
                            role="button"
                            tabIndex={0}
                            onClick={() => toggleSection('paper')}
                            onKeyDown={(e) => handleSectionHeaderKeyDown(e, 'paper')}
                        >
                            <SectionTitle>Research & Publications</SectionTitle>
                            <SectionToggle
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    toggleSection('paper');
                                }}
                                aria-expanded={!collapsedSections.paper}
                                aria-controls="paper-content"
                            >
                                {collapsedSections.paper ? <Plus size={14} /> : <Minus size={14} />}
                            </SectionToggle>
                        </SectionHeader>
                        <SectionContent id="paper-content" $collapsed={collapsedSections.paper}>
                            <ProjectEntry>
                                <div className="entry-header">
                                    <div>
                                        <h3>
                                            클라우드 환경의 소규모 인스턴스에서 보안 솔루션이 웹
                                            서비스 성능에 미치는 영향
                                        </h3>
                                        <p className="sub">
                                            KCI 등재 (한국테러학회보 18권 4호, 2025.12)
                                        </p>
                                    </div>
                                    <Badge $variant="purple">KCI Accredited</Badge>
                                </div>
                                <p className="desc">
                                    클라우드 소규모 인스턴스(AWS t2.micro) 환경에서 보안 솔루션
                                    적용이 웹 서비스 성능에 미치는 영향을 실험 분석한 논문입니다.
                                    DPI(Deep Packet Inspection)를 수행하는 Suricata 등 고부하 솔루션
                                    적용 시 CPU 크레딧 고갈로 인한 가용성 저해 현상을 확인했습니다.
                                </p>
                                <div className="tech-stack-row">
                                    <TechTag>Cloud Security</TechTag>
                                    <TechTag>AWS</TechTag>
                                    <TechTag>Performance Analysis</TechTag>
                                </div>
                                <a
                                    href="https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART003284473"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="link"
                                >
                                    <FileText size={14} /> View Paper (KCI)
                                </a>
                            </ProjectEntry>
                        </SectionContent>
                    </Section>

                    {/* Education */}
                    <Section id="education">
                        <SectionHeader
                            $clickable
                            role="button"
                            tabIndex={0}
                            onClick={() => toggleSection('education')}
                            onKeyDown={(e) => handleSectionHeaderKeyDown(e, 'education')}
                        >
                            <SectionTitle>Education</SectionTitle>
                            <SectionToggle
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    toggleSection('education');
                                }}
                                aria-expanded={!collapsedSections.education}
                                aria-controls="education-content"
                            >
                                {collapsedSections.education ? (
                                    <Plus size={14} />
                                ) : (
                                    <Minus size={14} />
                                )}
                            </SectionToggle>
                        </SectionHeader>
                        <SectionContent
                            id="education-content"
                            $collapsed={collapsedSections.education}
                        >
                            <Timeline>
                                <TimelineItem>
                                    <div className="date-col">
                                        <span className="period">2023.03 - 2026.02</span>
                                    </div>
                                    <div className="content-col">
                                        <h3 className="company">동국대학교 (서울)</h3>
                                        <p className="role">융합보안학 전공</p>
                                        <p className="desc">
                                            <span style={{ color: '#2563eb', fontWeight: 600 }}>
                                                GPA 4.2 / 4.5
                                            </span>
                                            &nbsp;· 최우등 졸업 · 1년 조기 졸업
                                        </p>
                                        <ul className="details">
                                            <li>
                                                <strong>
                                                    AWS Cloud Clubs 1기 Core Team (DevRel)
                                                </strong>
                                            </li>
                                            <li>
                                                동국대학교 ACC 초기 코어 멤버, 기술 공유 세션 운영
                                            </li>
                                            <li>
                                                AWS Cloud Clubs at DGU 공식 사이트 기획·개발·배포
                                            </li>
                                        </ul>
                                    </div>
                                </TimelineItem>

                                <TimelineItem>
                                    <div className="date-col">
                                        <span className="period">2017.03 - 2020.02</span>
                                    </div>
                                    <div className="content-col">
                                        <h3 className="company">수원정보과학고등학교</h3>
                                        <p className="role">디지털 네트워크과</p>
                                        <ul className="details">
                                            <li>보안 동아리 활동, 웹 해킹 파트 및 해커톤 참여</li>
                                        </ul>
                                    </div>
                                </TimelineItem>
                            </Timeline>
                        </SectionContent>
                    </Section>

                    {/* Awards & Certs */}
                    <Section id="awards">
                        <SectionHeader
                            $clickable
                            role="button"
                            tabIndex={0}
                            onClick={() => toggleSection('awards')}
                            onKeyDown={(e) => handleSectionHeaderKeyDown(e, 'awards')}
                        >
                            <SectionTitle>Awards & Certifications</SectionTitle>
                            <SectionToggle
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    toggleSection('awards');
                                }}
                                aria-expanded={!collapsedSections.awards}
                                aria-controls="awards-content"
                            >
                                {collapsedSections.awards ? (
                                    <Plus size={14} />
                                ) : (
                                    <Minus size={14} />
                                )}
                            </SectionToggle>
                        </SectionHeader>
                        <SectionContent id="awards-content" $collapsed={collapsedSections.awards}>
                            <ListContainer>
                                <ListItem>
                                    <div className="icon-col">
                                        <Trophy size={18} className="icon gold" />
                                    </div>
                                    <div className="text-col">
                                        <div className="main-text">
                                            웨어밸리 사내 AI 활용 경진대회{' '}
                                            <span className="highlight">대상</span>
                                        </div>
                                        <div className="sub-text">
                                            Ollama 기반 사내 코드 리뷰 봇 구축 (2025.12)
                                        </div>
                                    </div>
                                </ListItem>
                                <ListItem>
                                    <div className="icon-col">
                                        <Trophy size={18} className="icon silver" />
                                    </div>
                                    <div className="text-col">
                                        <div className="main-text">
                                            동국대학교 미래융합대학 학술제{' '}
                                            <span className="highlight">최우수상</span>
                                        </div>
                                        <div className="sub-text">
                                            논문: 소규모 클라우드 인스턴스 보안/성능 분석 (2025.11)
                                        </div>
                                    </div>
                                </ListItem>
                                <ListItem>
                                    <div className="icon-col">
                                        <Trophy size={18} className="icon silver" />
                                    </div>
                                    <div className="text-col">
                                        <div className="main-text">
                                            동국대학교 미래융합대학{' '}
                                            <span className="highlight">최우등졸업상</span>
                                        </div>
                                        <div className="sub-text">
                                            GPA 4.2 이상 졸업생 대상 수여 (2026.02)
                                        </div>
                                    </div>
                                </ListItem>
                                <ListItem>
                                    <div className="icon-col">
                                        <Trophy size={18} className="icon silver" />
                                    </div>
                                    <div className="text-col">
                                        <div className="main-text">
                                            국토교통부 주관 경관심의 공모전{' '}
                                            <span className="highlight">우수상</span>
                                        </div>
                                        <div className="sub-text">
                                            언리얼 엔진 활용 경관심의 진행 프로그램 개발 (2020.11)
                                        </div>
                                    </div>
                                </ListItem>

                                <Divider />

                                <ListItem>
                                    <div className="icon-col">
                                        <Award size={18} className="icon blue" />
                                    </div>
                                    <div className="text-col">
                                        <div className="main-text">
                                            AWS Certified Solutions Architect – Associate (SAA)
                                        </div>
                                        <div className="sub-text">
                                            Amazon Web Services (2026.01)
                                        </div>
                                    </div>
                                </ListItem>
                                <ListItem>
                                    <div className="icon-col">
                                        <Award size={18} className="icon blue" />
                                    </div>
                                    <div className="text-col">
                                        <div className="main-text">
                                            정보처리기사 (Engineer Information Processing)
                                        </div>
                                        <div className="sub-text">한국산업인력공단 (2025.09)</div>
                                    </div>
                                </ListItem>
                                <ListItem>
                                    <div className="icon-col">
                                        <Award size={18} className="icon blue" />
                                    </div>
                                    <div className="text-col">
                                        <div className="main-text">
                                            AWS Certified Cloud Practitioner (CLF)
                                        </div>
                                        <div className="sub-text">
                                            Amazon Web Services (2024.09)
                                        </div>
                                    </div>
                                </ListItem>
                                <ListItem>
                                    <div className="icon-col">
                                        <Award size={18} className="icon gray" />
                                    </div>
                                    <div className="text-col">
                                        <div className="main-text">
                                            리눅스마스터 2급 (Linux Master Lv.2)
                                        </div>
                                        <div className="sub-text">KAIT (2025.07)</div>
                                    </div>
                                </ListItem>
                                <ListItem>
                                    <div className="icon-col">
                                        <Award size={18} className="icon gray" />
                                    </div>
                                    <div className="text-col">
                                        <div className="main-text">
                                            전자기능사 (Craftsman Electronics)
                                        </div>
                                        <div className="sub-text">한국산업인력공단 (2019.07)</div>
                                    </div>
                                </ListItem>
                                <ListItem>
                                    <div className="icon-col">
                                        <Award size={18} className="icon gray" />
                                    </div>
                                    <div className="text-col">
                                        <div className="main-text">프로그래밍기능사</div>
                                        <div className="sub-text">한국산업인력공단 (2019.04)</div>
                                    </div>
                                </ListItem>
                                <ListItem>
                                    <div className="icon-col">
                                        <FileText size={18} className="icon gray" />
                                    </div>
                                    <div className="text-col">
                                        <div className="main-text">
                                            Application Development using Microservices and
                                            Serverless (수료)
                                        </div>
                                        <div className="sub-text">IBM (2025.01)</div>
                                    </div>
                                </ListItem>
                            </ListContainer>
                        </SectionContent>
                    </Section>

                    {/* Others */}
                    <Section id="others">
                        <SectionHeader
                            $clickable
                            role="button"
                            tabIndex={0}
                            onClick={() => toggleSection('others')}
                            onKeyDown={(e) => handleSectionHeaderKeyDown(e, 'others')}
                        >
                            <SectionTitle>Professional Activities</SectionTitle>
                            <SectionToggle
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    toggleSection('others');
                                }}
                                aria-expanded={!collapsedSections.others}
                                aria-controls="others-content"
                            >
                                {collapsedSections.others ? (
                                    <Plus size={14} />
                                ) : (
                                    <Minus size={14} />
                                )}
                            </SectionToggle>
                        </SectionHeader>
                        <SectionContent id="others-content" $collapsed={collapsedSections.others}>
                            {activities.map(({ category, entries }) => (
                                <ActivityGroup key={category}>
                                    <h3>{category}</h3>
                                    <ActivityEntries>
                                        {entries.map(({ title, date, details }) => (
                                            <li key={title}>
                                                <ActivityLine>
                                                    <h4>{title}</h4>
                                                    {date && <ActivityDate>{date}</ActivityDate>}
                                                </ActivityLine>
                                                {details.length > 1 ? (
                                                    <ActivityDetails>
                                                        {details.map(
                                                            ({ text, date: detailDate }) => (
                                                                <li key={text}>
                                                                    <ActivityLine>
                                                                        <span>{text}</span>
                                                                        {detailDate && (
                                                                            <ActivityDate>
                                                                                {detailDate}
                                                                            </ActivityDate>
                                                                        )}
                                                                    </ActivityLine>
                                                                </li>
                                                            ),
                                                        )}
                                                    </ActivityDetails>
                                                ) : (
                                                    <p>{details[0].text}</p>
                                                )}
                                            </li>
                                        ))}
                                    </ActivityEntries>
                                </ActivityGroup>
                            ))}
                        </SectionContent>
                    </Section>
                    <Section id="contact" aria-labelledby="contact-title">
                        <SectionTitle id="contact-title">Contact</SectionTitle>
                        <ContactForm
                            onSubmit={(event) => {
                                event.preventDefault();
                                if (!isSending) void handleSendEmail();
                            }}
                        >
                            <InputGroup>
                                <label htmlFor="contact-name">Name</label>
                                <div className="input-wrapper">
                                    <User size={14} />
                                    <input
                                        type="text"
                                        id="contact-name"
                                        autoComplete="name"
                                        name="name"
                                        placeholder="성함 또는 소속을 입력해 주세요"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                            </InputGroup>

                            <InputGroup>
                                <label htmlFor="contact-email">Email</label>
                                <div className="input-wrapper">
                                    <Mail size={14} />
                                    <input
                                        type="email"
                                        id="contact-email"
                                        autoComplete="email"
                                        name="email"
                                        placeholder="email@example.com"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                            </InputGroup>

                            <InputGroup>
                                <label htmlFor="contact-message">Message</label>
                                <textarea
                                    rows={3}
                                    id="contact-message"
                                    name="message"
                                    placeholder="안녕하세요..."
                                    value={formData.message}
                                    onChange={handleInputChange}
                                    required
                                />
                            </InputGroup>

                            <SubmitBtn type="submit" disabled={isSending}>
                                {isSending ? (
                                    'Sending...'
                                ) : (
                                    <>
                                        Send <Send size={14} />
                                    </>
                                )}
                            </SubmitBtn>
                        </ContactForm>
                    </Section>
                </ResumeContent>

                {/* 우측 사이드뷰 */}
                <AsideWrapper>
                    <SidebarContent>
                        <TocBox>
                            <div className="toc-header">Contents</div>
                            {contents}
                        </TocBox>
                    </SidebarContent>
                </AsideWrapper>
            </ContentGrid>
        </PageContainer>
    );
}

// 스타일컴포넌트
const PageContainer = styled.main`
    padding-bottom: 5rem;
`;

const ProgressBar = styled.div`
    position: fixed;
    top: calc(4rem - 2px);
    left: 0;
    height: 2px;
    background: var(--editorial-accent);
    z-index: 51;
    pointer-events: none;
`;

const HeroSection = styled.header`
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: clamp(1.25rem, 5vw, 4rem);
    padding-block: clamp(2.75rem, 7vw, 5rem) clamp(2rem, 5vw, 3.5rem);

    @media (max-width: 560px) {
        grid-template-columns: minmax(0, 1fr);
        justify-items: start;
    }
`;

const HeroContent = styled.div`
    min-width: 0;

    .hero-desc {
        max-width: 31rem;
        margin-top: 0.85rem;
        color: var(--editorial-muted);
        line-height: 1.75;
        word-break: keep-all;
    }
`;

const HeroTitle = styled.h1`
    font-size: clamp(2.35rem, 6.5vw, 5rem);
    font-weight: 760;
    line-height: 1.06;
    letter-spacing: -0.065em;
`;

const Role = styled.p`
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    margin-bottom: 0.75rem;
    padding: 0.3rem 0.65rem;
    border: 1px solid var(--editorial-line);
    border-radius: 999px;
    background: var(--editorial-surface);
    color: var(--editorial-accent);
    font-size: 0.75rem;
    font-weight: 650;

    svg {
        flex: none;
    }

    .experience {
        padding-inline-start: 0.45rem;
        border-inline-start: 1px solid var(--editorial-line);
        white-space: nowrap;
    }
`;

const ProfilePhoto = styled.div`
    width: clamp(8rem, 21vw, 12.5rem);
    overflow: hidden;
    border: 1px solid var(--editorial-line);
    border-radius: 0.6rem;
    background: var(--editorial-tint);

    img {
        width: 100%;
        height: auto;
    }
`;

const ProfileLinks = styled.nav.attrs({ 'aria-label': '프로필 링크' })`
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 1rem;
    margin-top: 1rem;

    a {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        min-height: 42px;
        color: var(--editorial-accent);
        font-size: 0.85rem;
        font-weight: 650;

        &:hover {
            text-decoration: underline;
        }
    }

    .contact-link {
        padding-inline: 0.65rem;
        border-radius: 0.35rem;
        background: var(--editorial-tint);
    }
`;

const MobileContents = styled.details`
    width: var(--editorial-width);
    margin: 1rem auto 0;
    padding: 0.65rem 0.85rem;
    border: 1px solid var(--editorial-line);
    border-radius: 0.5rem;
    color: var(--editorial-accent);

    summary {
        cursor: pointer;
        font-weight: 650;
    }
    &[open] summary {
        margin-bottom: 0.75rem;
    }
    @media (min-width: 1024px) {
        display: none;
    }
`;
const ContentGrid = styled.div`
    width: var(--editorial-width);
    margin: 0 auto;
    padding-top: clamp(1.75rem, 4vw, 3rem);
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: clamp(2rem, 5vw, 4rem);
    position: relative;

    @media (min-width: 1024px) {
        grid-template-columns: minmax(0, 1fr) minmax(0, 13rem);
    }
`;

const ResumeContent = styled.div`
    display: flex;
    flex-direction: column;
    gap: clamp(1.75rem, 4vw, 2.75rem);
    min-width: 0;
`;

const AsideWrapper = styled.aside`
    display: none;
    @media (min-width: 1024px) {
        display: block;
    }
`;

const SidebarContent = styled.div`
    position: sticky;
    top: 6rem;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    max-height: calc(100dvh - 8rem);
    overflow: auto;
`;

const TocBox = styled.div`
    padding-left: 1.5rem;
    border-left: 2px solid var(--palette-e2e8f0);

    .toc-header {
        font-size: 0.75rem;
        font-weight: 700;
        text-transform: uppercase;
        color: var(--palette-94a3b8);
        margin-bottom: 1rem;
        letter-spacing: 0.05em;
    }
`;

const TocList = styled.ul`
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
`;

const TocItem = styled.li<{ $active: boolean }>`
    font-size: 0.9rem;
    position: relative;
    transition: all 0.2s;

    ${(props) =>
        props.$active &&
        css`
            &::before {
                content: '';
                position: absolute;
                left: -1.6rem;
                top: 0;
                bottom: 0;
                width: 3px;
                background-color: #2563eb;
                border-radius: 0 4px 4px 0;
            }
        `}

    a {
        display: block;
        color: ${(props) => (props.$active ? 'var(--palette-1e293b)' : 'var(--palette-94a3b8)')};
        font-weight: ${(props) => (props.$active ? '700' : '400')};
        text-decoration: none;
        line-height: 1.4;
        transition: color 0.2s;
        &:hover {
            color: var(--palette-3b82f6);
        }
    }
`;

const ContactForm = styled.form`
    width: 100%;
`;

const InputGroup = styled.div`
    margin-bottom: 0.8rem;

    label {
        display: block;
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--palette-64748b);
        margin-bottom: 0.4rem;
    }

    .input-wrapper {
        position: relative;
        svg {
            position: absolute;
            left: 0.75rem;
            top: 50%;
            transform: translateY(-50%);
            color: var(--palette-94a3b8);
        }
    }

    input,
    textarea {
        width: 100%;
        padding: 0.6rem 0.75rem;
        font-size: 0.875rem;
        border: 1px solid var(--palette-e2e8f0);
        border-radius: 0.5rem;
        outline: none;
        transition: all 0.2s;
        background: var(--palette-ffffff);

        &:focus {
            border-color: var(--palette-3b82f6);
            box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
        }
    }

    input {
        padding-left: 2.2rem;
    }
    textarea {
        resize: none;
    }
`;

const SubmitBtn = styled.button`
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.6rem;
    background-color: #1e293b;
    border-radius: 0.5rem;
    color: white;
    font-size: 0.875rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
        background-color: #334155;
        color: white;
    }
`;

const Section = styled.section`
    scroll-margin-top: 6rem;

    & + & {
        padding-top: clamp(1.15rem, 3vw, 1.75rem);
        border-top: 1px solid var(--editorial-line);
    }
`;

const SectionTitle = styled.h2`
    font-size: clamp(1.35rem, 3vw, 1.75rem);
    font-weight: 800;
    color: var(--editorial-ink);
    letter-spacing: -0.035em;
    margin-bottom: 1.5rem;
    padding-bottom: 0.5rem;
    margin-top: 0;
`;

const SectionHeader = styled.div<{ $clickable?: boolean }>`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 1.5rem;
    padding-bottom: 0.5rem;
    cursor: ${(props) => (props.$clickable ? 'pointer' : 'default')};

    ${SectionTitle} {
        margin-bottom: 0;
        padding-bottom: 0;
    }

    &:focus-visible {
        outline: ${(props) => (props.$clickable ? '2px solid var(--palette-bfdbfe)' : 'none')};
        outline-offset: 6px;
        border-radius: 0.25rem;
    }
`;

const SectionToggle = styled.button`
    border: 1px solid var(--palette-dbe3ee);
    background: var(--palette-ffffff);
    color: var(--palette-64748b);
    border-radius: 999px;
    width: 2rem;
    height: 2rem;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s ease;
    flex-shrink: 0;

    &:hover {
        color: var(--palette-1e293b);
        border-color: var(--palette-cbd5e1);
        background: var(--palette-f8fafc);
    }
`;

const SectionContent = styled.div.attrs<{ $collapsed: boolean }>(({ $collapsed }) => ({
    hidden: $collapsed,
}))``;
const IntroBox = styled.div`
    max-width: 43rem;
    color: var(--editorial-ink);
    line-height: 1.8;
    word-break: keep-all;

    p + p {
        margin-top: 0.85rem;
    }

    .hobby {
        color: var(--editorial-muted);
        font-size: 0.9rem;
    }

    .hobby a {
        color: var(--editorial-accent);
        text-decoration: underline;
        text-underline-offset: 0.2em;
    }
`;
const Highlight = styled.span`
    color: var(--editorial-ink);
    font-weight: 700;
`;

const Timeline = styled.div`
    display: flex;
    flex-direction: column;
    gap: 2rem;
`;

const TimelineItem = styled.div`
    display: flex;
    gap: 2rem;

    @media (max-width: 640px) {
        flex-direction: column;
        gap: 0.5rem;
    }

    .date-col {
        flex-shrink: 0;
        width: 140px;
        text-align: right;
        color: var(--palette-64748b);
        font-size: 0.9rem;
        font-weight: 500;
        .period {
            display: block;
        }
        .duration,
        .type {
            display: block;
            font-size: 0.75rem;
            margin-top: 0.2rem;
            opacity: 0.8;
        }

        @media (max-width: 640px) {
            text-align: left;
            width: 100%;
            display: flex;
            gap: 0.5rem;
            align-items: baseline;
        }
    }

    .content-col {
        flex: 1;
        border-left: 2px solid var(--palette-e2e8f0);
        padding-left: 1.5rem;
        padding-bottom: 2rem;

        @media (max-width: 640px) {
            border-left: 2px solid var(--palette-e2e8f0);
            margin-left: 0.5rem;
            padding-left: 1rem;
        }

        .company {
            font-size: 1.1rem;
            font-weight: 700;
            color: var(--palette-0f172a);
            margin-bottom: 0.2rem;
        }
        .role {
            font-size: 0.9rem;
            color: var(--palette-2563eb);
            font-weight: 600;
            margin-bottom: 0.8rem;
        }
        .desc {
            font-size: 0.9rem;
            color: var(--palette-334155);
            line-height: 1.6;
            margin-bottom: 0.5rem;
        }

        .details {
            list-style: disc;
            padding-left: 1rem;
            color: var(--palette-475569);
            font-size: 0.9rem;
            line-height: 1.6;
            li {
                margin-bottom: 0.4rem;
            }
            li::marker {
                color: #cbd5e1;
            }
        }
    }
`;

const ListContainer = styled.div`
    display: flex;
    flex-direction: column;
    gap: 1rem;
`;

const ActivityGroup = styled.div`
    display: grid;
    grid-template-columns: minmax(0, 8.75rem) minmax(0, 1fr);
    gap: 0.75rem 1.5rem;
    padding-block: 1.35rem;
    border-top: 1px solid var(--editorial-line);

    h3 {
        color: var(--editorial-muted);
        font-family: ui-monospace, Consolas, monospace;
        font-size: 0.75rem;
        font-weight: 650;
        letter-spacing: 0.045em;
        line-height: 1.55;
        text-transform: uppercase;
    }

    @media (max-width: 640px) {
        grid-template-columns: minmax(0, 1fr);
    }
`;

const ActivityEntries = styled.ul`
    display: grid;
    gap: 1.2rem;
    color: var(--editorial-muted);
    font-size: 0.9rem;
    line-height: 1.65;

    h4 {
        flex: 1;
        color: var(--editorial-ink);
        font-size: 0.95rem;
        font-weight: 700;
    }

    p {
        margin-top: 0.25rem;
    }
`;

const ActivityLine = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.15rem 0.8rem;

    > span:first-child {
        flex: 1 1 12rem;
    }
`;

const ActivityDate = styled.span`
    margin-inline-start: auto;
    color: var(--editorial-muted);
    font-family: ui-monospace, Consolas, monospace;
    font-size: 0.75rem;
    white-space: nowrap;
`;

const ActivityDetails = styled.ul`
    display: grid;
    gap: 0.35rem;
    margin-top: 0.35rem;
    padding-inline-start: 1.1rem;
    list-style: disc;

    li::marker {
        color: var(--editorial-muted);
    }
`;
const ListItem = styled.div`
    display: flex;
    gap: 1rem;
    align-items: flex-start;

    .icon-col {
        padding-top: 0.2rem;
        .icon {
            &.gold {
                color: var(--palette-eab308);
            }
            &.silver {
                color: var(--palette-94a3b8);
            }
            &.blue {
                color: var(--palette-3b82f6);
            }
            &.gray {
                color: var(--palette-9ca3af);
            }
        }
    }

    .text-col {
        .main-text {
            font-size: 0.95rem;
            font-weight: 600;
            color: var(--palette-1e293b);
            margin-bottom: 0.1rem;
        }
        .sub-text {
            font-size: 0.85rem;
            color: var(--palette-64748b);
        }
        .highlight {
            color: var(--palette-2563eb);
            font-weight: 700;
        }
    }
`;

const Divider = styled.div`
    height: 1px;
    background-color: var(--palette-e2e8f0);
    margin: 1rem 0;
`;

const ProjectEntry = styled.div`
    padding-block: 1.35rem;
    border-top: 1px solid var(--editorial-line);

    .entry-header {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: flex-start;
        gap: 0.45rem 1rem;
        margin-bottom: 0.8rem;

        h3 {
            font-size: 1.1rem;
            font-weight: 700;
            color: var(--palette-0f172a);
        }
        .sub {
            font-size: 0.8rem;
            color: var(--palette-64748b);
            margin-top: 0.2rem;
        }
    }

    .desc {
        font-size: 0.9rem;
        color: var(--palette-334155);
        line-height: 1.6;
        margin-bottom: 1rem;
    }

    .tech-stack-row {
        display: flex;
        gap: 0.5rem;
        margin-bottom: 1rem;
        flex-wrap: wrap;
    }

    .link {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        font-size: 0.8rem;
        font-weight: 600;
        color: var(--palette-2563eb);
        text-decoration: none;
        &:hover {
            text-decoration: underline;
        }
    }

    .role {
        font-size: 0.85rem;
        color: var(--palette-2563eb);
        font-weight: 600;
        margin-bottom: 1rem;
    }
`;

const ProjectGrid = styled.div`
    .details {
        list-style: none;
        font-size: 0.85rem;
        color: var(--palette-475569);
        li {
            position: relative;
            padding-left: 0.8rem;
            margin-bottom: 0.3rem;
        }
        li::before {
            content: '-';
            position: absolute;
            left: 0;
            color: #cbd5e1;
        }
    }
`;

const Badge = styled.span<{ $variant?: string }>`
    font-size: 0.7rem;
    padding: 0.2rem 0.5rem;
    border-radius: 999px;
    font-weight: 600;
    white-space: nowrap;
    ${(props) =>
        props.$variant === 'purple'
            ? css`
                  background: var(--palette-f3e8ff);
                  color: var(--palette-7e22ce);
              `
            : props.$variant === 'gray'
              ? css`
                    background: var(--palette-f1f5f9);
                    color: var(--palette-475569);
                `
              : css`
                    background: var(--palette-eff6ff);
                    color: var(--palette-1d4ed8);
                `}
`;

const SkillGrid = styled.div`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    column-gap: clamp(1.25rem, 4vw, 2.5rem);
    @media (min-width: 768px) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
`;

const SkillGroup = styled.div`
    padding-block: 1rem 1.2rem;
    border-top: 1px solid var(--editorial-line);

    h4 {
        font-size: 0.9rem;
        font-weight: 700;
        color: var(--editorial-ink);
        margin-bottom: 0.65rem;
        display: flex;
        align-items: center;
        gap: 0.4rem;
        text-transform: uppercase;
    }
    .tags {
        display: flex;
        flex-wrap: wrap;
        gap: 0.3rem;
    }
`;

const SkillTag = styled.span<{ $highlight?: boolean }>`
    font-size: 0.8rem;
    padding: 0.24rem 0.5rem;
    border-radius: 0.4rem;
    ${(props) =>
        props.$highlight
            ? css`
                  background: var(--palette-eff6ff);
                  color: var(--palette-1d4ed8);
                  font-weight: 600;
                  border: 1px solid var(--palette-dbeafe);
              `
            : css`
                  background: var(--palette-f8fafc);
                  color: var(--palette-475569);
                  border: 1px solid var(--palette-f1f5f9);
              `}
`;

const TechTag = styled.span`
    font-size: 0.75rem;
    background-color: var(--palette-f1f5f9);
    color: var(--palette-475569);
    padding: 0.2rem 0.5rem;
    border-radius: 0.3rem;
    font-weight: 500;
    border: 1px solid var(--palette-e2e8f0);
`;
