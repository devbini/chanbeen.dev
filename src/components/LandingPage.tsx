'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { profileImages } from '@/lib/profile-images';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, Mail, Terminal } from 'lucide-react';
import type { Post } from '@/lib/posts';
import { getPostCategoryLabel, getPostThumbnail, postCategories } from '@/lib/post-display';
import styles from './LandingPage.module.css';

const interests = ['Kubernetes', 'AWS', 'GitOps', 'Architecture'];
const contactEmail = 'contact@chanbeen.com';
const highlights = [
    { label: 'Research', title: 'KCI Paper' },
    { label: 'Open Source', title: 'OSS Contributor' },
    { label: 'Community', title: 'Speaker & Mentor' },
    { label: 'Greenfield', title: 'Zero to All' },
];

export default function LandingPage({ posts }: { posts: Post[] }) {
    const [category, setCategory] = useState<(typeof postCategories)[number]['value']>('all');
    const [copyFeedback, setCopyFeedback] = useState<number | 'error' | null>(null);
    const copyCount = useRef(0);
    const copyReset = useRef<number>();
    const recentPosts = posts
        .filter((post) => category === 'all' || post.category?.trim().toLowerCase() === category)
        .slice(0, 4);

    useEffect(() => () => window.clearTimeout(copyReset.current), []);

    async function copyContactEmail() {
        try {
            await navigator.clipboard.writeText(contactEmail);
            window.clearTimeout(copyReset.current);
            setCopyFeedback(++copyCount.current);
            copyReset.current = window.setTimeout(() => setCopyFeedback(null), 2500);
        } catch {
            window.clearTimeout(copyReset.current);
            setCopyFeedback('error');
        }
    }

    return (
        <main className={styles.home} lang="en">
            <div className={styles.container}>
                <section className={styles.hero} aria-labelledby="home-title">
                    <div className={styles.portrait}>
                        <Image
                            src={profileImages.home}
                            alt="Chanbeen Kim smiling"
                            fill
                            priority
                            unoptimized
                        />
                    </div>
                    <div className={styles.intro}>
                        <p className={styles.role}>
                            <Terminal size={13} aria-hidden="true" />
                            <span>DevOps &amp; Full-Stack Engineer</span>
                            <span className={styles.experience}>7 years</span>
                        </p>
                        <h1 id="home-title">Chanbeen Kim</h1>
                        <p className={styles.description} lang="ko">
                            <span>
                                웹과 인프라를 넘나들며, 늘 <strong>&quot;왜&quot;</strong>를
                                고민합니다.
                            </span>{' '}
                            <span>기술을 도구로 삼아 문제를 풀고 그 과정을 기록합니다.</span>
                        </p>
                        <ul className={styles.interests} aria-label="Technical interests">
                            {interests.map((interest) => (
                                <li key={interest}>{interest}</li>
                            ))}
                        </ul>
                        <div className={styles.actions}>
                            <Link className={styles.primary} href="/about">
                                About me <ArrowUpRight size={17} aria-hidden="true" />
                            </Link>
                            <button
                                type="button"
                                className={styles.contactButton}
                                onClick={copyContactEmail}
                            >
                                <Mail size={16} aria-hidden="true" />
                                Contact
                            </button>
                        </div>
                        {copyFeedback === 'error' && (
                            <p className={styles.copyFallback} role="status">
                                Couldn’t copy. Email me at{' '}
                                <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
                            </p>
                        )}
                    </div>
                    <ol className={styles.captions} aria-label="Career highlights">
                        {highlights.map(({ label, title }, index) => (
                            <li key={label}>
                                <div className={styles.captionMeta}>
                                    <span aria-hidden="true">
                                        {String(index + 1).padStart(2, '0')}
                                    </span>
                                    <span>{label}</span>
                                </div>
                                <p>{title}</p>
                            </li>
                        ))}
                    </ol>
                </section>

                <section
                    id="recent-posts"
                    className={styles.recent}
                    aria-labelledby="recent-title"
                    tabIndex={-1}
                >
                    <div className={styles.sectionHeading}>
                        <h2 id="recent-title">Recent posts</h2>
                        <Link className={styles.textLink} href="/blog">
                            All posts <ArrowRight size={16} aria-hidden="true" />
                        </Link>
                    </div>
                    <div className={styles.filters} role="group" aria-label="Post categories">
                        {postCategories.map(({ value, label }) => (
                            <button
                                key={value}
                                type="button"
                                aria-pressed={category === value}
                                aria-controls="recent-post-list"
                                onClick={() => setCategory(value)}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                    <div id="recent-post-list" aria-live="polite">
                        {recentPosts.length ? (
                            <ul className={styles.posts} key={category}>
                                {recentPosts.map((post) => (
                                    <li key={post.id}>
                                        <Link className={styles.post} href={`/blog/${post.id}`}>
                                            {post.thumbnail && (
                                                <div className={styles.thumbnail}>
                                                    <Image
                                                        src={
                                                            getPostThumbnail(post.thumbnail) ??
                                                            post.thumbnail
                                                        }
                                                        alt=""
                                                        fill
                                                        unoptimized
                                                    />
                                                </div>
                                            )}
                                            <div className={styles.postCopy}>
                                                <div className={styles.metadata}>
                                                    <span>
                                                        {getPostCategoryLabel(post.category)}
                                                    </span>
                                                    <time dateTime={post.date}>{post.date}</time>
                                                </div>
                                                <h3
                                                    lang={
                                                        /[가-힣]/.test(post.title)
                                                            ? 'ko'
                                                            : undefined
                                                    }
                                                >
                                                    {post.title}
                                                </h3>
                                                {post.excerpt && (
                                                    <p
                                                        lang={
                                                            /[가-힣]/.test(post.excerpt)
                                                                ? 'ko'
                                                                : undefined
                                                        }
                                                    >
                                                        {post.excerpt}
                                                    </p>
                                                )}
                                            </div>
                                            <ArrowRight
                                                className={styles.postArrow}
                                                size={20}
                                                aria-hidden="true"
                                            />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className={styles.empty}>No posts in this category yet.</p>
                        )}
                    </div>
                </section>

                <div className={styles.contact} id="contact">
                    <Link className={styles.textLink} href="/about#contact">
                        Get in touch <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                </div>
            </div>
            <div className={styles.toastRegion} role="status" aria-atomic="true">
                {typeof copyFeedback === 'number' && (
                    <p className={styles.copyToast} key={copyFeedback}>
                        <Check size={15} aria-hidden="true" />
                        <span>Copied · {contactEmail}</span>
                    </p>
                )}
            </div>
        </main>
    );
}
