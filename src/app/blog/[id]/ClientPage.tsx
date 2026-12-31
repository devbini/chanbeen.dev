'use client';

import styled from 'styled-components';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import { getPostCategoryLabel, getPostThumbnail } from '@/lib/post-display';
import type { PostContentData } from '@/lib/posts';
import GiscusComments from '@/components/giscusComments';
import { useState, useEffect, useRef } from 'react';

const HEADING_OFFSET = 140;

interface ClientPageProps {
    postData: PostContentData;
    headings: { id: string; text: string; level: number }[];
}

export default function ClientPage({ postData, headings }: ClientPageProps) {
    const [scrollProgress, setScrollProgress] = useState(0);
    const [activeHeading, setActiveHeading] = useState<string | undefined>(headings[0]?.id);
    const pageRef = useRef<HTMLElement>(null);
    const markdownRef = useRef<HTMLDivElement>(null);

    const cover = getPostThumbnail(postData.thumbnail);

    useEffect(() => {
        const markdown = markdownRef.current;
        const headingIds = new Set(headings.map(({ id }) => id));
        let frame: number | undefined;

        const update = () => {
            frame = undefined;
            const { innerHeight, scrollY } = window;
            const { scrollHeight } = document.documentElement;
            const maxScroll = scrollHeight - innerHeight;
            setScrollProgress(maxScroll > 0 ? Math.min(100, (scrollY / maxScroll) * 100) : 0);

            let currentHeading = headings[0]?.id;
            for (const heading of markdown?.querySelectorAll('h2[id], h3[id]') ?? []) {
                if (
                    headingIds.has(heading.id) &&
                    heading.getBoundingClientRect().top <= HEADING_OFFSET
                ) {
                    currentHeading = heading.id;
                }
            }
            setActiveHeading(currentHeading);
        };

        const scheduleUpdate = () => {
            if (frame === undefined) frame = window.requestAnimationFrame(update);
        };
        const observer = new ResizeObserver(scheduleUpdate);
        if (pageRef.current) observer.observe(pageRef.current);
        const contentObserver = new MutationObserver(scheduleUpdate);
        if (markdown) {
            contentObserver.observe(markdown, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ['id'],
            });
        }

        update();
        window.addEventListener('scroll', scheduleUpdate, { passive: true });
        window.addEventListener('resize', scheduleUpdate);
        return () => {
            window.removeEventListener('scroll', scheduleUpdate);
            window.removeEventListener('resize', scheduleUpdate);
            observer.disconnect();
            contentObserver.disconnect();
            if (frame !== undefined) window.cancelAnimationFrame(frame);
        };
    }, [headings, postData.contentHtml]);

    const contents = (
        <TocList>
            {headings.map((heading) => (
                <TocItem key={heading.id} $level={heading.level}>
                    <a
                        href={`#${encodeURIComponent(heading.id)}`}
                        aria-current={activeHeading === heading.id ? 'location' : undefined}
                        onClick={(event) => {
                            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
                                return;
                            }
                            const mobileContents = event.currentTarget.closest('details');
                            if (mobileContents) mobileContents.open = false;
                        }}
                    >
                        {heading.text}
                    </a>
                </TocItem>
            ))}
        </TocList>
    );

    return (
        <PageContainer ref={pageRef} className="editorial-page blog-article">
            <ProgressBar aria-hidden="true" style={{ width: `${scrollProgress}%` }} />

            <HeroSection className="editorial-masthead">
                <HeroContent>
                    <Breadcrumb>
                        <Link href="/blog">
                            <ArrowLeft size={15} aria-hidden="true" /> Blog
                        </Link>
                        <span aria-hidden="true">/</span>
                        <Link
                            href={`/blog/category/${encodeURIComponent(postData.category.trim().toLowerCase())}`}
                        >
                            {getPostCategoryLabel(postData.category)}
                        </Link>
                    </Breadcrumb>
                    <HeroTitle>{postData.title}</HeroTitle>
                    {postData.excerpt && <HeroDescription>{postData.excerpt}</HeroDescription>}
                    <MetaInfo>
                        <time dateTime={postData.date}>{postData.date}</time>
                        {postData.tags?.map((tag) => (
                            <HeroBadge key={tag}>#{tag}</HeroBadge>
                        ))}
                    </MetaInfo>
                </HeroContent>
                {cover && (
                    <HeroBackdrop aria-hidden="true">
                        <Image src={cover} alt="" fill unoptimized />
                    </HeroBackdrop>
                )}
            </HeroSection>

            <ContentContainer $hasContents={headings.length > 0}>
                <ArticleWrapper>
                    {!!headings.length && (
                        <MobileContents>
                            <summary>Contents</summary>
                            {contents}
                        </MobileContents>
                    )}
                    <MarkdownBody
                        ref={markdownRef}
                        dangerouslySetInnerHTML={{ __html: postData.contentHtml }}
                    />

                    <Divider />

                    <NavArea>
                        <BackBtn href="/blog">
                            <ArrowLeft size={16} aria-hidden="true" /> 목록으로 돌아가기
                        </BackBtn>
                    </NavArea>

                    <CommentSection>
                        <GiscusComments />
                    </CommentSection>
                </ArticleWrapper>

                {!!headings.length && (
                    <AsideWrapper aria-label="글 목차">
                        <TocBox>
                            <div className="toc-header">Contents</div>
                            {contents}
                        </TocBox>
                    </AsideWrapper>
                )}
            </ContentContainer>
        </PageContainer>
    );
}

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
    padding-block: clamp(2.5rem, 7vw, 5rem) clamp(1.125rem, 3.25vw, 2rem);

    @media (max-width: 767px) {
        padding-block: 1.75rem 1.25rem;
    }
`;

const HeroContent = styled.div`
    min-width: 0;
`;

const Breadcrumb = styled.nav.attrs({ 'aria-label': '글 위치' })`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem;
    margin-bottom: 1rem;
    color: var(--editorial-accent);
    font-size: 0.85rem;
    font-weight: 650;

    a {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;

        &:hover {
            text-decoration: underline;
        }
    }

    span {
        color: var(--editorial-muted);
    }
`;

const HeroTitle = styled.h1`
    font-size: clamp(1.95rem, 4.6vw, 3.5rem);
    font-weight: 780;
    line-height: 1.17;
    letter-spacing: -0.05em;
    word-break: keep-all;
    overflow-wrap: anywhere;
`;

const HeroDescription = styled.p`
    max-width: 46rem;
    margin-top: 0.85rem;
    color: var(--editorial-muted);
    line-height: 1.7;
    word-break: keep-all;
    overflow-wrap: anywhere;
`;

const MetaInfo = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem;
    margin-top: 1.15rem;
    color: var(--editorial-muted);
    font-size: 0.85rem;
    font-variant-numeric: tabular-nums;

    time {
        margin-right: 0.35rem;
    }
`;

const HeroBadge = styled.span`
    padding: 0.2rem 0.5rem;
    border-radius: 0.3rem;
    background: var(--editorial-tint);
    color: var(--editorial-accent);
    overflow-wrap: anywhere;
`;

const HeroBackdrop = styled.div`
    position: absolute;
    z-index: -2;
    inset: 0;
    inset-inline-start: 24%;
    overflow: hidden;
    opacity: 0.28;
    --thumbnail-mask:
        radial-gradient(ellipse 68% 52% at 75% 50%, #000 38%, transparent 95%),
        linear-gradient(to left, transparent, #000 8%);
    -webkit-mask-image: var(--thumbnail-mask);
    mask-image: var(--thumbnail-mask);
    -webkit-mask-composite: source-in;
    mask-composite: intersect;
    pointer-events: none;

    .dark & {
        opacity: 0.32;
    }

    img {
        object-fit: cover;
        object-position: right center;
        filter: blur(1px);
    }
`;

const ContentContainer = styled.div<{ $hasContents: boolean }>`
    width: var(--editorial-width);
    margin-inline: auto;
    padding-block: clamp(1.125rem, 3.25vw, 2rem) clamp(1.75rem, 5vw, 3.5rem);
    display: grid;
    grid-template-columns: minmax(0, 48rem);
    justify-content: center;

    @media (max-width: 767px) {
        padding-top: 1rem;
    }

    @media (min-width: 1280px) {
        grid-template-columns: ${({ $hasContents }) =>
            $hasContents ? 'minmax(0, 48rem) minmax(0, 13rem)' : 'minmax(0, 48rem)'};
        gap: clamp(2rem, 5vw, 4rem);
    }
`;

const MobileContents = styled.details`
    margin-bottom: 1.5rem;
    padding: 0.7rem 1rem;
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

    @media (max-width: 767px) {
        margin-bottom: 1.125rem;
        padding-block: 0;

        summary {
            padding-block: 0.7rem;
        }

        &[open] {
            padding-bottom: 0.75rem;
        }

        &[open] summary {
            margin-bottom: 0.25rem;
        }
    }

    @media (min-width: 1280px) {
        display: none;
    }
`;
const ArticleWrapper = styled.article`
    min-width: 0;
`;

const AsideWrapper = styled.aside`
    display: none;
    min-width: 0;
    @media (min-width: 1280px) {
        display: block;
    }
`;

const TocBox = styled.div`
    position: sticky;
    top: 7rem;
    max-height: calc(100dvh - 9rem);
    overflow: auto;
    border-left: 1px solid var(--editorial-line);

    .toc-header {
        padding-inline-start: 1rem;
        font-size: 0.75rem;
        font-weight: 700;
        text-transform: uppercase;
        color: var(--editorial-muted);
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

const TocItem = styled.li<{ $level: number }>`
    font-size: 0.9rem;
    position: relative;

    a {
        display: block;
        padding-inline-start: ${({ $level }) => ($level === 3 ? '1.5rem' : '1rem')};
        color: var(--editorial-muted);
        font-weight: 400;
        text-decoration: none;
        line-height: 1.4;
        transition: color 0.2s;

        &[aria-current='location'] {
            color: var(--editorial-ink);
            font-weight: 700;
        }

        &:hover,
        &:focus-visible {
            color: var(--palette-3b82f6);
        }

        &[aria-current='location']::before {
            position: absolute;
            inset: 0 auto 0 0;
            width: 2px;
            background: var(--editorial-accent);
            content: '';
        }
    }
`;

const MarkdownBody = styled.div`
    --heading-ink: #0f172a;
    --inline-code-bg: #f1f5f9;
    --inline-code-ink: #1e293b;
    font-size: 1.05rem;
    line-height: 1.8;
    color: var(--editorial-ink);
    overflow-wrap: anywhere;

    .dark & {
        --heading-ink: #f1f5f9;
        --inline-code-bg: #1e293b;
        --inline-code-ink: #e2e8f0;
    }

    > :first-child {
        margin-top: 0;
    }

    h1,
    h2,
    h3,
    h4 {
        color: var(--heading-ink);
        font-weight: 800;
        margin-top: 3.5rem;
        margin-bottom: 1.25rem;
        line-height: 1.3;
        scroll-margin-top: 6.5rem;
    }

    h2 {
        font-size: 1.75rem;
        border-bottom: 1px solid var(--palette-e2e8f0);
        padding-bottom: 0.5rem;
    }
    h3 {
        font-size: 1.4rem;
    }
    h4 {
        font-size: 1.2rem;
    }

    p {
        margin-bottom: 1.5rem;
    }

    a {
        color: var(--palette-2563eb);
        text-decoration: none;
        font-weight: 600;
        border-bottom: 1px solid transparent;
        transition: border-bottom 0.2s;
        &:hover {
            border-bottom-color: #2563eb;
        }
    }

    :is(h1, h2, h3, h4) > a[href^='#'] {
        color: inherit;
        font-weight: inherit;
        border-bottom: 0;
    }

    ul,
    ol {
        margin-bottom: 1.5rem;
        padding-left: 1.5rem;
    }
    ul {
        list-style: disc;
    }
    ol {
        list-style: decimal;
    }
    li {
        margin-bottom: 0.5rem;
    }

    ul li::marker {
        color: #cbd5e1;
    }
    ol li::marker {
        color: var(--palette-2563eb);
        font-weight: 700;
    }

    blockquote {
        border-left: 4px solid var(--palette-3b82f6);
        background-color: var(--palette-f8fafc);
        padding: 1.25rem 1.5rem;
        border-radius: 0 0.5rem 0.5rem 0;
        margin: 2rem 0;
        font-style: italic;
        color: var(--palette-475569);
        p:last-child {
            margin-bottom: 0;
        }
    }

    pre {
        background-color: #1e293b;
        color: #f1f5f9;
        padding: 1.5rem;
        border-radius: 0.75rem;
        overflow-x: auto;
        margin: 2rem 0;
        line-height: 1.6;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);

        font-family:
            ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New',
            monospace;
        font-size: 0.9rem;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
        text-rendering: optimizeLegibility;

        code {
            background: transparent;
            color: inherit;
            padding: 0;
            font-size: inherit;
        }
    }

    :not(pre) > code {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 0.9em;
        background-color: var(--inline-code-bg);
        color: var(--inline-code-ink);
        padding: 0.125rem 0.375rem;
        border-radius: 0.375rem;
        -webkit-font-smoothing: antialiased;
    }

    img {
        border-radius: 0.75rem;
        max-width: 100%;
        max-height: min(36rem, 75svh);
        object-fit: contain;
        height: auto;
        margin: 2.5rem auto;
        display: block;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
    }

    .photo-strip {
        display: flex;
        gap: 0.75rem;
        overflow-x: auto;
        scroll-snap-type: x proximity;
        padding-bottom: 0.75rem;
        margin: 2rem 0;
    }

    .photo-strip img {
        flex: 0 0 auto;
        width: auto;
        height: clamp(13rem, 48vw, 22rem);
        max-width: 88%;
        margin: 0;
        box-shadow: none;
        scroll-snap-align: start;
    }

    hr {
        border: 0;
        height: 1px;
        background-color: var(--palette-cbd5e1);
        margin: 3rem 0;
    }

    table {
        width: 100%;
        display: block;
        overflow-x: auto;
        border-collapse: collapse;
        margin: 2rem 0;
        font-size: 0.95rem;

        th,
        td {
            border: 1px solid var(--palette-e2e8f0);
            padding: 0.75rem 1rem;
            text-align: left;
        }
        th {
            background-color: var(--palette-f8fafc);
            font-weight: 700;
            color: var(--palette-0f172a);
        }
    }
`;

const Divider = styled.hr`
    border: 0;
    height: 1px;
    background-color: var(--palette-cbd5e1);
    margin: 4rem 0;
`;

const NavArea = styled.div`
    display: flex;
    justify-content: center;
    margin-bottom: 2rem;
`;

const BackBtn = styled(Link)`
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.5rem;
    border-radius: 9999px;
    background-color: var(--palette-ffffff);
    color: var(--palette-64748b);
    font-weight: 600;
    font-size: 0.9rem;
    border: 1px solid var(--palette-e2e8f0);
    transition: all 0.2s;
    cursor: pointer;

    &:hover {
        border-color: var(--palette-cbd5e1);
        background-color: var(--palette-f8fafc);
        color: var(--palette-0f172a);
        transform: translateY(-2px);
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }
`;

const CommentSection = styled.div`
    padding-top: 2rem;
`;
